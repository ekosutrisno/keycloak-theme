import { ExternalLinkIcon, TriangleExclamationPointIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getIssuedVerifiableCredentials, revokeIssuedVerifiableCredential } from "@/api/methods";
import type { IssuedUserVerifiableCredentialRepresentation } from "@/api/representations";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { Spinner } from "@/root/LoadingScreen";
import { formatDate, FORMAT_DATE_AND_TIME_SHORT } from "@/utils/formatDate";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";

type Props = {
  credentialScopeName: string;
  canManage: boolean;
  onClose: () => void;
};

export function IssuedCredentialsDialog({ credentialScopeName, canManage, onClose }: Props) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  const [issued, setIssued] = useState<IssuedUserVerifiableCredentialRepresentation[]>();
  const [key, setKey] = useState(0);

  usePromise(
    (signal) => getIssuedVerifiableCredentials({ signal, context }),
    (data) =>
      setIssued(data.filter((credential) => credential.credentialType === credentialScopeName)),
    [key],
  );

  const revoke = async (id: string) => {
    try {
      await revokeIssuedVerifiableCredential(context, id);
      addAlert(t("issuedCredentialRevokeSuccess"));
      setKey((k) => k + 1);
    } catch (error) {
      addError("issuedCredentialRevokeError", error);
    }
  };

  const date = (value?: number) =>
    value
      ? formatDate(new Date(value), context.environment.locale, FORMAT_DATE_AND_TIME_SHORT)
      : "—";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{t("issuedCredentials")}</DialogTitle>
          <DialogDescription className="break-all">{credentialScopeName}</DialogDescription>
        </DialogHeader>
        {!issued ? (
          <Spinner />
        ) : issued.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("noIssuedCredentials")}
          </p>
        ) : (
          <Table
            aria-label={t("issuedCredentials")}
            stackBelow={560}
            // As a card, the wallet names each row and the dates become its lines.
            titleColumn={2}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("issuedCredentialsIssuedAt")}</TableHead>
                <TableHead>{t("issuedCredentialsExpiresAt")}</TableHead>
                <TableHead>{t("issuedCredentialsWalletClient")}</TableHead>
                {canManage && <TableHead aria-hidden="true" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {issued.map((credential) => {
                const expired =
                  !!credential.expiresAt && new Date(credential.expiresAt) < new Date();
                const client = credential.clientName || credential.clientId;
                return (
                  <TableRow key={credential.id}>
                    <TableCell>{date(credential.issuedAt)}</TableCell>
                    <TableCell className={expired ? "text-destructive" : undefined}>
                      <span className="inline-flex items-center gap-1">
                        {expired && (
                          <TriangleExclamationPointIcon className="size-4" aria-hidden="true" />
                        )}
                        {date(credential.expiresAt)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {!client ? (
                        "—"
                      ) : credential.clientBaseUrl ? (
                        <a
                          href={credential.clientBaseUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-link hover:underline"
                        >
                          {label(t, client)}
                          <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        label(t, client)
                      )}
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-end">
                        <ConfirmDialog
                          title={t("revokeIssuedCredentialTitle")}
                          destructive
                          continueLabel={t("doRevoke")}
                          cancelLabel={t("doCancel")}
                          onContinue={() => revoke(credential.id!)}
                          trigger={
                            <Button variant="outline" size="sm">
                              {t("doRevoke")}
                            </Button>
                          }
                        >
                          {t("deleteIssuedCredentialConfirm")}
                        </ConfirmDialog>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
