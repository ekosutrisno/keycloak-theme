import {
  ChevronRightIcon,
  ExternalLinkIcon,
  EllipsisIcon,
  PencilIcon,
  Share2Icon,
  UserMinusIcon,
} from "lucide-react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchPermission,
  fetchResources,
  getPermissionRequests,
  updatePermissions,
} from "@/api/methods";
import type { Links } from "@/api/parse-links";
import type { Permission, Resource } from "@/api/representations";
import { ListToolbar } from "@/components/ListToolbar";
import { EmptyRow } from "@/components/page/Section";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEnvironment } from "@/root/KeycloakContext";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { EditTheResource } from "./EditTheResource";
import { PermissionRequest } from "./PermissionRequest";
import { ShareTheResource } from "./ShareTheResource";
import { SharedWith } from "./SharedWith";
import { scopeLabel } from "./ScopeSelect";
import { ResourcesTabSkeleton } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

const PAGE_SIZE = 5;

type Dialog = { id: string; kind: "share" | "edit" | "unshare" } | undefined;

type Params = Record<string, string>;

export function ResourcesTab({ isShared = false }: { isShared?: boolean }) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  // The last loaded page (and the query that loaded it) shows at once on a return visit.
  const [loaded, setLoaded] = useCachedState<{ params: Params; data: Resource[]; links: Links }>(
    `resources:${isShared}`,
  );
  const [params, setParams] = useState<Params>(
    () => loaded?.params ?? { first: "0", max: `${PAGE_SIZE}` },
  );
  const resources = loaded?.data;
  const links = loaded?.links;
  const [permissions, setPermissions] = useState<Record<string, Permission[]>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [dialog, setDialog] = useState<Dialog>();
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);

  usePromise(
    async (signal) => {
      const result = await fetchResources({ signal, context }, params, isShared);
      if (!isShared) {
        await Promise.all(
          result.data.map(async (resource) => {
            resource.shareRequests = await getPermissionRequests(resource._id, { signal, context });
          }),
        );
      }
      return result;
    },
    ({ data, links }) => {
      setLoaded({ params, data, links });
      setPermissions({});
    },
    [params, key],
  );

  if (!resources) return <ResourcesTabSkeleton isShared={isShared} />;

  const loadPermissions = async (id: string) => {
    const list = permissions[id] ?? (await fetchPermission({ context }, id));
    setPermissions((current) => ({ ...current, [id]: list }));
    return list;
  };

  const open = async (id: string, kind: "share" | "edit" | "unshare") => {
    await loadPermissions(id);
    setDialog({ id, kind });
  };

  const toggle = async (id: string) => {
    if (!expanded[id]) await loadPermissions(id);
    setExpanded((current) => ({ ...current, [id]: !current[id] }));
  };

  const removeShare = async (resource: Resource) => {
    try {
      const list = (await loadPermissions(resource._id)).map(({ username }) => ({
        username,
        scopes: [],
      }));
      await updatePermissions(context, resource._id, list);
      setPermissions({});
      addAlert(t("unShareSuccess"));
    } catch (error) {
      addError("unShareError", error);
    }
  };

  const first = Number(params.first ?? 0);
  const current = resources.find((r) => r._id === dialog?.id);

  return (
    <>
      <ListToolbar
        first={first}
        count={resources.length}
        hasPrevious={!!links?.prev}
        hasNext={!!links?.next}
        onPrevious={() => links?.prev && setParams(links.prev)}
        onNext={() => links?.next && setParams(links.next)}
        onFilter={(name) =>
          setParams({ first: "0", max: `${PAGE_SIZE}`, ...(name ? { name } : {}) })
        }
      />
      {resources.length === 0 ? (
        <EmptyRow message={t("archscapeNoResources")} />
      ) : (
        <Table aria-label={t("resources")}>
          <TableHeader>
            <TableRow>
              {!isShared && <TableHead className="w-10" aria-hidden="true" />}
              <TableHead>{t("resourceName")}</TableHead>
              <TableHead>{t("application")}</TableHead>
              <TableHead>{isShared ? t("permissions") : t("permissionRequests")}</TableHead>
              {!isShared && <TableHead aria-hidden="true" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {resources.map((resource, index) => (
              <Fragment key={resource._id}>
                <TableRow>
                  {!isShared && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        data-testid={`expand-${resource.name}`}
                        aria-expanded={!!expanded[resource._id]}
                        aria-controls={`shared-${resource._id}`}
                        aria-label={resource.name}
                        onClick={() => void toggle(resource._id)}
                      >
                        <ChevronRightIcon
                          aria-hidden="true"
                          className={expanded[resource._id] ? "rotate-90" : "rtl:rotate-180"}
                        />
                      </Button>
                    </TableCell>
                  )}
                  <TableCell className="font-medium" data-testid={`row[${index}].name`}>
                    {resource.name}
                  </TableCell>
                  <TableCell>
                    <a
                      href={resource.client.baseUrl}
                      className="inline-flex items-center gap-1 text-link hover:underline"
                    >
                      {resource.client.name || resource.client.clientId}
                      <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                    </a>
                  </TableCell>
                  <TableCell>
                    {isShared ? (
                      <div className="flex flex-wrap gap-1">
                        {resource.scopes.map((scope) => (
                          <Badge key={scope.name} variant="secondary">
                            {scopeLabel(scope)}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      resource.shareRequests &&
                      resource.shareRequests.length > 0 && (
                        <PermissionRequest resource={resource} refresh={refresh} />
                      )
                    )}
                  </TableCell>
                  {!isShared && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`share-${resource.name}`}
                          onClick={() => void open(resource._id, "share")}
                        >
                          <Share2Icon aria-hidden="true" />
                          {t("share")}
                        </Button>
                        <DropdownMenu
                          onOpenChange={(isOpen) => isOpen && void loadPermissions(resource._id)}
                        >
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`${t("edit")}, ${t("unShare")}`}
                            >
                              <EllipsisIcon aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              disabled={permissions[resource._id]?.length === 0}
                              onSelect={() => void open(resource._id, "edit")}
                            >
                              <PencilIcon aria-hidden="true" />
                              {t("edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              disabled={permissions[resource._id]?.length === 0}
                              onSelect={() => void open(resource._id, "unshare")}
                            >
                              <UserMinusIcon aria-hidden="true" />
                              {t("unShare")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
                {!isShared && expanded[resource._id] && (
                  <TableRow id={`shared-${resource._id}`} className="bg-muted/40">
                    <TableCell />
                    <TableCell colSpan={4}>
                      <SharedWith permissions={permissions[resource._id]} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      )}

      {current && dialog?.kind === "share" && (
        <ShareTheResource
          resource={current}
          permissions={permissions[current._id]}
          open
          onClose={() => {
            setDialog(undefined);
            setPermissions({});
          }}
        />
      )}
      {current && dialog?.kind === "edit" && (
        <EditTheResource
          resource={current}
          permissions={permissions[current._id]}
          onClose={() => {
            setDialog(undefined);
            setPermissions({});
          }}
        />
      )}
      <AlertDialog
        open={dialog?.kind === "unshare"}
        onOpenChange={(isOpen) => !isOpen && setDialog(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle destructive>{t("unShare")}</AlertDialogTitle>
            <AlertDialogDescription>{t("unShareAllConfirm")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction destructive onClick={() => current && void removeShare(current)}>
              {t("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
