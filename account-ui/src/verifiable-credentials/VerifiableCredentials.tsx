import { EllipsisIcon, ExternalLinkIcon, BadgeCheckIcon, ListIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteVerifiableCredential, getVerifiableCredentials } from "@/api/methods";
import type { UserVerifiableCredentialRepresentation } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { EmptyRow, Section } from "@/components/page/Section";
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
import { FORMAT_DATE_ONLY, formatDate } from "@/utils/formatDate";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { IssuedCredentialsDialog } from "./IssuedCredentialsDialog";
import {
  CREDENTIAL_COLUMNS,
  CREDENTIAL_STACK_BELOW,
  usePageHeader,
  VerifiableCredentialsLoading,
} from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

/**
 * The application-initiated action that asks Keycloak to offer this credential to a wallet:
 * `verifiable_credential_offer:` + base64 of its configuration (as Keycloak's console does).
 */
export function walletOfferAction(
  credential: Pick<UserVerifiableCredentialRepresentation, "credentialConfigurationId">,
) {
  const config = btoa(
    JSON.stringify({
      credentialConfigurationId: credential.credentialConfigurationId,
      preAuthorized: false,
    }),
  );
  return `verifiable_credential_offer:${config}`;
}

type TokenWithRoles = { resource_access?: Record<string, { roles?: string[] }> };

export default function VerifiableCredentials() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { environment, keycloak } = context;
  const { addAlert, addError } = useAccountAlerts();
  const [credentials, setCredentials] =
    useCachedState<UserVerifiableCredentialRepresentation[]>("verifiableCredentials");
  const [viewing, setViewing] = useState<string>();
  const [revoking, setRevoking] = useState<string>();
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);

  usePromise(
    (signal) => getVerifiableCredentials({ signal, context }).catch(() => []),
    setCredentials,
    [key],
  );

  const roles =
    (keycloak.tokenParsed as TokenWithRoles | undefined)?.resource_access?.account?.roles ?? [];
  const canManage =
    roles.includes("manage-account") || roles.includes("manage-verifiable-credentials");
  const date = (value?: number) =>
    value ? formatDate(new Date(value), environment.locale, FORMAT_DATE_ONLY) : "—";

  const remove = async (scope: string) => {
    try {
      await deleteVerifiableCredential(context, scope);
      addAlert(t("credentialDeletedSuccess"));
      refresh();
    } catch (error) {
      addError("credentialDeleteError", error);
    }
  };

  const issueToWallet = async (credential: UserVerifiableCredentialRepresentation) => {
    try {
      await keycloak.login({ action: walletOfferAction(credential) });
    } catch (error) {
      // Keycloak's message: "Failed to request credential issuance".
      addError("credentialIssuanceError", error);
    }
  };

  const header = usePageHeader("verifiableCredentials");
  if (!credentials) return <VerifiableCredentialsLoading />;

  return (
    <Page {...header}>
      <Section id="verifiable-credentials" title={t("myVerifiableCredentials")}>
        {credentials.length === 0 ? (
          <EmptyRow icon={BadgeCheckIcon} message={t("noVerifiableCredentials")} />
        ) : (
          <Table
            aria-label={t("verifiableCredentials")}
            className="table-fixed"
            stackBelow={CREDENTIAL_STACK_BELOW}
          >
            <TableHeader>
              <TableRow>
                <TableHead className={CREDENTIAL_COLUMNS[0]}>{t("credentialScopeName")}</TableHead>
                <TableHead className={CREDENTIAL_COLUMNS[1]}>
                  {t("credentialCreatedDate")}
                </TableHead>
                <TableHead className={CREDENTIAL_COLUMNS[2]}>
                  {t("credentialUpdatedDate")}
                </TableHead>
                <TableHead className={CREDENTIAL_COLUMNS[3]} aria-hidden="true" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {credentials.map((credential) => {
                const scope = credential.credentialScopeName ?? "";
                return (
                  <TableRow key={scope} id={`credential-${scope}`}>
                    <TableCell className="truncate font-medium" title={scope}>
                      {scope}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {date(credential.createdDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {date(credential.updatedDate)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          id={`credential-${scope}-issue`}
                          onClick={() => void issueToWallet(credential)}
                        >
                          {t("issueToWallet")}
                          <ExternalLinkIcon aria-hidden="true" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              id={`credential-${scope}-actions`}
                              aria-label={
                                canManage
                                  ? `${t("viewIssuedCredentials")}, ${t("doRevoke")}`
                                  : t("viewIssuedCredentials")
                              }
                            >
                              <EllipsisIcon aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              id={`credential-${scope}-view-issued`}
                              onSelect={() => setViewing(scope)}
                            >
                              <ListIcon aria-hidden="true" />
                              {t("viewIssuedCredentials")}
                            </DropdownMenuItem>
                            {canManage && (
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => setRevoking(scope)}
                              >
                                <Trash2Icon aria-hidden="true" />
                                {t("doRevoke")}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Section>
      <AlertDialog
        open={revoking !== undefined}
        onOpenChange={(isOpen) => !isOpen && setRevoking(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle destructive>{t("revokeVerifiableCredentialTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteCredentialConfirm", { credentialName: revoking })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("doCancel")}</AlertDialogCancel>
            <AlertDialogAction destructive onClick={() => revoking && void remove(revoking)}>
              {t("doRevoke")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {viewing && (
        <IssuedCredentialsDialog
          credentialScopeName={viewing}
          canManage={canManage}
          onClose={() => setViewing(undefined)}
        />
      )}
    </Page>
  );
}
