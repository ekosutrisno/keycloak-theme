import { CheckIcon, ChevronDownIcon, ExternalLinkIcon, InfoIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteApplicationSessions, deleteConsent, getApplications } from "@/api/methods";
import type { ClientRepresentation } from "@/api/representations";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Page } from "@/components/page/Page";
import { RowActions, RowIcon, RowText, Section, SectionRow } from "@/components/page/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useEnvironment } from "@/root/KeycloakContext";
import { formatDate } from "@/utils/formatDate";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { ApplicationsLoading, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] md:gap-8">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

function ApplicationRow({
  application,
  refresh,
}: {
  application: ClientRepresentation;
  refresh: () => void;
}) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { environment } = context;
  const { addAlert, addError } = useAccountAlerts();
  const name = label(t, application.clientName || application.clientId);
  const inUse = application.inUse || application.offlineAccess;

  const removeConsent = async () => {
    try {
      await deleteConsent(context, application.clientId);
      refresh();
      addAlert(t("removeConsentSuccess"));
    } catch (error) {
      addError("removeConsentError", error);
    }
  };

  const endSession = async () => {
    try {
      await deleteApplicationSessions(context, application.clientId);
      refresh();
      addAlert(t("endApplicationSessionSuccess", { name }));
    } catch (error) {
      addError("endApplicationSessionError", error);
    }
  };

  return (
    <Collapsible className="border-b last:border-b-0" data-testid="applications-list-item">
      <SectionRow className="border-b-0">
        <RowIcon src={application.logoUri} letter={name} />
        <RowText
          title={
            application.effectiveUrl ? (
              <a
                href={application.effectiveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:underline"
              >
                {name}
                <ExternalLinkIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </a>
            ) : (
              name
            )
          }
          meta={
            <>
              {application.userConsentRequired ? t("thirdPartyApp") : t("internalApp")}
              {application.offlineAccess ? `, ${t("offlineAccess")}` : ""}
            </>
          }
        />
        <RowActions>
          <Badge variant={inUse ? "success" : "secondary"} dot>
            {inUse ? t("inUse") : t("notInUse")}
          </Badge>
          {inUse && application.clientId !== environment.clientId && (
            <ConfirmDialog
              title={t("endApplicationSession")}
              onContinue={endSession}
              trigger={
                <Button variant="outline" size="sm">
                  {t("endApplicationSession")}
                </Button>
              }
            >
              {t("endApplicationSessionMessage", { name })}
            </ConfirmDialog>
          )}
        </RowActions>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            id={`toggle-${application.clientId}`}
            aria-controls={`content-${application.clientId}`}
            aria-label={t("applicationDetails", { clientId: application.clientId })}
            className="group -me-1.5"
          >
            <ChevronDownIcon
              aria-hidden="true"
              className="transition-transform group-data-[state=open]:rotate-180"
            />
          </Button>
        </CollapsibleTrigger>
      </SectionRow>
      <CollapsibleContent
        id={`content-${application.clientId}`}
        className="border-t bg-muted/40 px-4 py-4 text-sm"
      >
        <dl className="grid gap-3">
          <Detail term={t("client")}>{application.clientId}</Detail>
          {application.description && (
            <Detail term={t("description")}>{application.description}</Detail>
          )}
          {application.effectiveUrl && (
            <Detail term="URL">{application.effectiveUrl.split('"')}</Detail>
          )}
          {application.consent && (
            <>
              <Detail term={t("hasAccessTo")}>
                <ul className="grid gap-1">
                  {application.consent.grantedScopes.map((scope) => (
                    <li key={scope.id} className="flex items-center gap-1.5">
                      <CheckIcon className="size-4 text-success" aria-hidden="true" />
                      {t(scope.name, scope.displayText)}
                    </li>
                  ))}
                </ul>
              </Detail>
              {application.tosUri && (
                <Detail term={t("termsOfService")}>{application.tosUri}</Detail>
              )}
              {application.policyUri && (
                <Detail term={t("privacyPolicy")}>{application.policyUri}</Detail>
              )}
              {application.logoUri && (
                <Detail term={t("logo")}>
                  <img src={application.logoUri} alt="" className="max-h-12" />
                </Detail>
              )}
              <Detail term={t("accessGrantedOn")}>
                {formatDate(new Date(application.consent.createdDate), environment.locale)}
              </Detail>
            </>
          )}
        </dl>
        {(application.consent || application.offlineAccess) && (
          <div className="mt-4 flex flex-col gap-3 border-t pt-4">
            <ConfirmDialog
              title={t("removeAccess")}
              destructive
              onContinue={removeConsent}
              trigger={
                <Button variant="outline" size="sm" className="self-start">
                  {t("removeAccess")}
                </Button>
              }
            >
              {t("removeModalMessage", { name: application.clientId })}
            </ConfirmDialog>
            <p className="flex items-start gap-1.5 text-muted-foreground">
              <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {t("infoMessage")}
            </p>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function Applications() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const [applications, setApplications] = useCachedState<ClientRepresentation[]>("applications");
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);

  usePromise(
    (signal) => getApplications({ signal, context }),
    (clients) =>
      setApplications(
        [...clients].sort((a, b) =>
          (a.clientName || a.clientId).localeCompare(
            b.clientName || b.clientId,
            context.environment.locale,
          ),
        ),
      ),
    [key],
  );

  const header = usePageHeader("applications");
  if (!applications) return <ApplicationsLoading />;

  return (
    <Page {...header}>
      <Section id="applications-list" aria-label={t("applications")}>
        {/* Never empty: the account console itself is always listed. */}
        {applications.map((application) => (
          <ApplicationRow key={application.clientId} application={application} refresh={refresh} />
        ))}
      </Section>
    </Page>
  );
}
