import { CheckIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getGroups } from "@/api/methods";
import type { Group } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { EmptyRow, Section } from "@/components/page/Section";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEnvironment } from "@/root/KeycloakContext";
import { usePromise } from "@/utils/usePromise";
import { GroupsLoading, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

/** Adds the parent groups of each group (inherited membership), as Keycloak's console does. */
export function withParents(groups: Group[]): Group[] {
  const result = [...groups];
  const paths = new Set(groups.map(({ path }) => path));
  const addParents = (group: Group) => {
    const parentPath = group.path.slice(0, group.path.lastIndexOf("/"));
    if (parentPath && !paths.has(parentPath)) {
      const parent = { name: parentPath.slice(parentPath.lastIndexOf("/") + 1), path: parentPath };
      result.push(parent);
      paths.add(parentPath);
      addParents(parent);
    }
  };
  groups.forEach(addParents);
  return result;
}

export default function Groups() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const [directMembership, setDirectMembership] = useState(false);
  const [groups, setGroups] = useCachedState<Group[]>(`groups:${directMembership}`);

  usePromise(
    (signal) => getGroups({ signal, context }),
    (result) => setGroups(directMembership ? result : withParents(result)),
    [directMembership],
  );

  const header = usePageHeader("groups");
  if (!groups) return <GroupsLoading />;

  return (
    <Page {...header}>
      <Section
        id="groups-list"
        aria-label={t("groups")}
        actions={
          <div className="flex items-center gap-2">
            <Checkbox
              id="directMembership-checkbox"
              data-testid="directMembership-checkbox"
              checked={directMembership}
              onCheckedChange={(checked) => setDirectMembership(checked === true)}
            />
            <Label htmlFor="directMembership-checkbox" className="font-normal">
              {t("directMembership")}
            </Label>
          </div>
        }
      >
        {groups.length === 0 ? (
          <EmptyRow icon={UsersIcon} message={t("noGroupsText")} />
        ) : (
          <Table aria-label={t("groups")}>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("path")}</TableHead>
                <TableHead>{t("directMembership")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((group, index) => (
                <TableRow key={group.path}>
                  <TableCell className="font-medium" data-testid={`group[${index}].name`}>
                    {group.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground" id={`${index}-group-path`}>
                    {group.path}
                  </TableCell>
                  <TableCell id={`${index}-group-directMembership`}>
                    {group.id != null ? (
                      <CheckIcon
                        className="size-4 text-success"
                        aria-label={t("directMembership")}
                      />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </Page>
  );
}
