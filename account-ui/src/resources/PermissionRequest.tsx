import { UserCheckIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchPermission, updateRequest } from "@/api/methods";
import type { Permission, Resource } from "@/api/representations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { scopeLabel, scopeNames } from "./ScopeSelect";

export function PermissionRequest({
  resource,
  refresh,
}: {
  resource: Resource;
  refresh: () => void;
}) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  const [open, setOpen] = useState(false);
  const requests = resource.shareRequests ?? [];

  const approveDeny = async (request: Permission, approve = false) => {
    try {
      const permissions = await fetchPermission({ context }, resource._id);
      const existing = permissions.find((p) => p.username === request.username);
      const granted = existing ? scopeNames(existing.scopes) : [];
      await updateRequest(
        context,
        resource._id,
        request.username,
        approve ? [...granted, ...scopeNames(request.scopes)] : granted,
      );
      addAlert(t("shareSuccess"));
      setOpen(false);
      refresh();
    } catch (error) {
      addError("shareError", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t("permissionRequest", { name: resource.name })}
        >
          <UserCheckIcon aria-hidden="true" />
          <Badge size="sm">{requests.length}</Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("permissionRequest", { name: resource.name })}</DialogTitle>
        </DialogHeader>
        <Table aria-label={t("permissionRequests")}>
          <TableHeader>
            <TableRow>
              <TableHead>{t("requestor")}</TableHead>
              <TableHead>{t("permissionRequests")}</TableHead>
              <TableHead aria-hidden="true" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.username}>
                <TableCell>
                  <div className="font-medium">
                    {[request.firstName, request.lastName].filter(Boolean).join(" ") ||
                      request.username}
                  </div>
                  <div className="text-xs text-muted-foreground">{request.email}</div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {scopeNames(request.scopes).map((scope) => (
                      <Badge key={scope} variant="secondary">
                        {scopeLabel(scope)}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button size="sm" onClick={() => void approveDeny(request, true)}>
                      {t("accept")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void approveDeny(request)}>
                      {t("deny")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
