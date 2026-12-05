import { XIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { updateRequest } from "@/api/methods";
import type { Permission, Resource } from "@/api/representations";
import { Badge } from "@/components/ui/badge";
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
import { ScopeSelect } from "./ScopeSelect";
import { SharedWith } from "./SharedWith";

type ShareTheResourceProps = {
  resource: Resource;
  permissions?: Permission[];
  open: boolean;
  onClose: () => void;
};

export function ShareTheResource({ resource, permissions, open, onClose }: ShareTheResourceProps) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  const [users, setUsers] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [scopes, setScopes] = useState<string[]>([]);
  const [error, setError] = useState<string>();

  const close = () => {
    setUsers([]);
    setCurrent("");
    setScopes([]);
    setError(undefined);
    onClose();
  };

  const all = [...users, current.trim()].filter(Boolean);
  const shared = permissions?.flatMap((p) => [p.username, p.email]).filter(Boolean) ?? [];

  const validate = () => {
    if (all.length === 0) setError(t("required"));
    else if (all.some((user) => shared.includes(user))) setError(t("resourceAlreadyShared"));
    else {
      setError(undefined);
      return true;
    }
    return false;
  };

  const share = async () => {
    if (!validate()) return;
    try {
      await Promise.all(
        all.map((username) => updateRequest(context, resource._id, username, scopes)),
      );
      addAlert(t("shareSuccess"));
      close();
    } catch (err) {
      addError("shareError", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("shareTheResource", { name: resource.name })}</DialogTitle>
        </DialogHeader>
        <form
          id="share-form"
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void share();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="users">
              {t("shareUser")}
              <span aria-hidden="true" className="text-destructive">
                *
              </span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="users"
                data-testid="users"
                value={current}
                placeholder={t("usernamePlaceholder")}
                aria-invalid={!!error}
                aria-describedby={error ? "users-error" : undefined}
                onChange={(event) => setCurrent(event.target.value)}
              />
              <Button
                variant="outline"
                data-testid="add"
                disabled={!current.trim()}
                onClick={() => {
                  setUsers([...users, current.trim()]);
                  setCurrent("");
                }}
              >
                {t("add")}
              </Button>
            </div>
            {users.length > 0 && (
              <div className="flex flex-wrap items-center gap-1" aria-label={t("shareWith")}>
                <span className="me-1 text-sm text-muted-foreground">{t("shareWith")}</span>
                {users.map((user, index) => (
                  <Badge key={`${user}-${index}`} variant="secondary" size="sm" className="pe-1">
                    {user}
                    <button
                      type="button"
                      aria-label={`${t("archscapeRemove")} ${user}`}
                      className="rounded-sm hover:text-foreground"
                      onClick={() => setUsers(users.filter((_, i) => i !== index))}
                    >
                      <XIcon className="size-3" aria-hidden="true" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            {error && (
              <p id="users-error" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <div className="grid gap-2" data-testid="permissions">
            <Label id="share-permissions-label" htmlFor="share-permissions">
              {t("permissions")}
            </Label>
            <ScopeSelect
              id="share-permissions"
              aria-labelledby="share-permissions-label"
              scopes={resource.scopes}
              value={scopes}
              onChange={setScopes}
            />
          </div>
          <SharedWith permissions={permissions} />
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            {t("cancel")}
          </Button>
          <Button type="submit" form="share-form" data-testid="done" disabled={all.length === 0}>
            {t("done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
