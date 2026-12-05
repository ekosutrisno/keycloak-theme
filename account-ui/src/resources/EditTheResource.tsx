import { useState } from "react";
import { useTranslation } from "react-i18next";
import { updatePermissions } from "@/api/methods";
import type { Permission, Resource } from "@/api/representations";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEnvironment } from "@/root/KeycloakContext";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { scopeNames, ScopeSelect } from "./ScopeSelect";

type EditTheResourceProps = {
  resource: Resource;
  permissions?: Permission[];
  onClose: () => void;
};

export function EditTheResource({ resource, permissions = [], onClose }: EditTheResourceProps) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  const [rows, setRows] = useState(() =>
    permissions.map((p) => ({ username: p.username, scopes: scopeNames(p.scopes) })),
  );

  const save = async () => {
    try {
      await Promise.all(rows.map((row) => updatePermissions(context, resource._id, [row])));
      addAlert(t("updateSuccess"));
      onClose();
    } catch (error) {
      addError("updateError", error);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("editTheResource", { name: resource.name })}</DialogTitle>
        </DialogHeader>
        <form
          id="edit-form"
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          {rows.map((row, index) => (
            <div key={row.username} className="grid gap-3 rounded-lg border p-3">
              <div className="grid gap-2">
                <Label htmlFor={`permissions-${index}-user`}>{t("user")}</Label>
                <Input id={`permissions-${index}-user`} value={row.username} disabled />
              </div>
              <div className="grid gap-2">
                <Label id={`permissions-${index}-label`}>{t("permissions")}</Label>
                <ScopeSelect
                  id={`permissions-${index}`}
                  aria-labelledby={`permissions-${index}-label`}
                  scopes={resource.scopes}
                  value={row.scopes}
                  onChange={(scopes) =>
                    setRows(rows.map((r, i) => (i === index ? { ...r, scopes } : r)))
                  }
                />
              </div>
            </div>
          ))}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button type="submit" form="edit-form" id="done">
            {t("done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
