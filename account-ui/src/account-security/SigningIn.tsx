import {
  FingerprintPatternIcon,
  InfoIcon,
  KeyRoundIcon,
  LifeBuoyIcon,
  type LucideIcon,
  RectangleEllipsisIcon,
  ShieldCheckIcon,
  TriangleExclamationPointIcon,
} from "lucide-react";
import { Fragment } from "react";
import { Trans, useTranslation } from "react-i18next";
import { getCredentials } from "@/api/methods";
import type {
  CredentialContainer,
  CredentialMetadataRepresentation,
  CredentialMetadataRepresentationMessage,
} from "@/api/representations";
import { Page } from "@/components/page/Page";
import {
  EmptyRow,
  RowActions,
  RowIcon,
  Section,
  SectionGroup,
  SectionRow,
} from "@/components/page/Section";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { useTheme } from "@/root/theme";
import { formatDate } from "@/utils/formatDate";
import { joinPath } from "@/utils/joinPath";
import { usePromise } from "@/utils/usePromise";
import { SigningInLoading, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

const params = (message: CredentialMetadataRepresentationMessage) =>
  Object.fromEntries((message.parameters ?? []).map((value, index) => [index, value]));

/** The row icon for a credential type without its own artwork. */
export function credentialIcon(type: string): LucideIcon {
  if (type === "password") return KeyRoundIcon;
  // A one-time code typed from an authenticator app (not the phone itself: that's Device activity).
  if (type === "otp") return RectangleEllipsisIcon;
  if (type === "recovery-authn-codes") return LifeBuoyIcon;
  if (type.startsWith("webauthn")) return FingerprintPatternIcon;
  return ShieldCheckIcon;
}

function CredentialRow({
  meta,
  container,
  showIcon,
}: {
  meta: CredentialMetadataRepresentation;
  container: CredentialContainer;
  showIcon: boolean;
}) {
  const { t } = useTranslation();
  const { environment, keycloak } = useEnvironment();
  const { theme } = useTheme();
  const { credential } = meta;
  const provider = meta.infoProperties?.find((p) => p.key === "webauthn-authenticator-provider")
    ?.parameters?.[0];
  const iconName =
    theme === "dark" ? (meta.iconDark ?? meta.iconLight) : (meta.iconLight ?? meta.iconDark);
  const icon = iconName
    ? joinPath(environment.resourceUrl, "passkeys", iconName)
    : joinPath(environment.resourceUrl, "favicon.svg");
  const properties = meta.infoProperties?.filter(
    (p) => p.key !== "webauthn-authenticator-provider",
  );

  return (
    <SectionRow id={`cred-${credential.id}`} className="items-start">
      <RowIcon {...(showIcon ? { src: icon } : { icon: credentialIcon(credential.type) })} />
      <div className="flex min-w-0 flex-[1_1_10rem] flex-col gap-0.5" data-testrole="label">
        <span className="text-sm font-medium">{t(credential.userLabel) || t(credential.type)}</span>
        {provider && <span className="text-sm text-muted-foreground">{provider}</span>}
        {credential.createdDate && (
          <span className="text-sm text-muted-foreground" data-testrole="created-at">
            <Trans
              i18nKey="credentialCreatedAt"
              values={{ date: formatDate(new Date(credential.createdDate), environment.locale) }}
              components={{ 0: <strong className="me-1 font-medium text-foreground" /> }}
            />
          </span>
        )}
        {meta.infoMessage && (
          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t(meta.infoMessage.key, params(meta.infoMessage))}
          </p>
        )}
        {properties && properties.length > 0 && (
          <dl className="mt-1 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
            {properties.map((property) => (
              <Fragment key={property.key}>
                <dt className="text-muted-foreground">{t(property.key)}</dt>
                <dd className="break-all">{property.parameters?.[0] ?? ""}</dd>
              </Fragment>
            ))}
          </dl>
        )}
        {meta.warningMessageTitle && meta.warningMessageDescription && (
          <div className="mt-1 text-sm" data-testrole="warning-message">
            <p className="flex items-start gap-1.5 font-medium text-warning">
              <TriangleExclamationPointIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {t(meta.warningMessageTitle.key, params(meta.warningMessageTitle))}
            </p>
            <p className="text-muted-foreground">
              {t(meta.warningMessageDescription.key, params(meta.warningMessageDescription))}
            </p>
          </div>
        )}
      </div>
      <RowActions id={`action-${credential.id}`}>
        {container.updateAction && (
          <Button
            variant="outline"
            size="sm"
            data-testrole="update"
            onClick={() => void keycloak.login({ action: container.updateAction })}
          >
            {t("update")}
          </Button>
        )}
        {container.removeable && (
          <Button
            variant="outline"
            size="sm"
            data-testrole="remove"
            // Keycloak asks for confirmation on its own delete-credential page.
            onClick={() => void keycloak.login({ action: `delete_credential:${credential.id}` })}
          >
            {t("delete")}
          </Button>
        )}
      </RowActions>
    </SectionRow>
  );
}

export default function SigningIn() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const header = usePageHeader("signingIn");
  const [credentials, setCredentials] = useCachedState<CredentialContainer[]>("signingIn");
  usePromise((signal) => getCredentials({ signal, context }), setCredentials);

  if (!credentials) return <SigningInLoading />;

  const categories = [...new Set(credentials.map((c) => c.category))];

  return (
    <Page {...header}>
      {categories.map((category) => (
        <SectionGroup key={category} id={`${category}-categ-title`} title={t(category)}>
          {credentials
            .filter((container) => container.category === category)
            .map((container) => (
              <Section
                key={container.type}
                level={3}
                id={container.type}
                title={
                  <span data-testid={`${container.type}/title`}>{t(container.displayName)}</span>
                }
                description={
                  <span data-testid={`${container.type}/help-text`}>{t(container.helptext)}</span>
                }
                data-testid={`${container.type}/credential-list`}
                actions={
                  container.createAction && (
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid={`${container.type}/create`}
                      onClick={() =>
                        void context.keycloak.login({ action: container.createAction })
                      }
                    >
                      {t("setUpNew", { name: t(`${container.type}-display-name`) })}
                    </Button>
                  )
                }
              >
                {container.userCredentialMetadatas.length === 0 ? (
                  <EmptyRow
                    message={t("notSetUp", { name: t(container.displayName) })}
                    className="py-4"
                    data-testid={`${container.type}/not-set-up`}
                  />
                ) : (
                  container.userCredentialMetadatas.map((meta) => (
                    <CredentialRow
                      key={meta.credential.id}
                      meta={meta}
                      container={container}
                      showIcon={container.type.startsWith("webauthn")}
                    />
                  ))
                )}
              </Section>
            ))}
        </SectionGroup>
      ))}
    </Page>
  );
}
