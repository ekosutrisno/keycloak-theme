import { ExternalLinkIcon, IdCardIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteVerifiableCredential, getVerifiableCredentials } from "@/api/methods";
import type { UserVerifiableCredentialRepresentation } from "@/api/representations";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Page } from "@/components/page/Page";
import { EmptyRow, Section } from "@/components/page/Section";
import { Button } from "@/components/ui/button";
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
import { usePageHeader, VerifiableCredentialsLoading } from "@/components/page/skeletons";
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
          <EmptyRow icon={IdCardIcon} message={t("noVerifiableCredentials")} />
        ) : (
          <Table aria-label={t("verifiableCredentials")}>
            <TableHeader>
              <TableRow>
                <TableHead>{t("credentialScopeName")}</TableHead>
                <TableHead>{t("credentialCreatedDate")}</TableHead>
                <TableHead>{t("credentialUpdatedDate")}</TableHead>
                <TableHead aria-hidden="true" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {credentials.map((credential) => {
                const scope = credential.credentialScopeName ?? "";
                return (
                  <TableRow key={scope} id={`credential-${scope}`}>
                    <TableCell className="font-medium">{scope}</TableCell>
                    <TableCell>{date(credential.createdDate)}</TableCell>
                    <TableCell>{date(credential.updatedDate)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          id={`credential-${scope}-view-issued`}
                          onClick={() => setViewing(scope)}
                        >
                          {t("viewIssuedCredentials")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          id={`credential-${scope}-issue`}
                          onClick={() => void issueToWallet(credential)}
                        >
                          {t("issueToWallet")}
                          <ExternalLinkIcon aria-hidden="true" />
                        </Button>
                        {canManage && (
                          <ConfirmDialog
                            title={t("revokeVerifiableCredentialTitle")}
                            destructive
                            continueLabel={t("doRevoke")}
                            cancelLabel={t("doCancel")}
                            onContinue={() => remove(scope)}
                            trigger={
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                              >
                                {t("doRevoke")}
                              </Button>
                            }
                          >
                            {t("deleteCredentialConfirm", { credentialName: scope })}
                          </ConfirmDialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Section>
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
