import { ExternalLinkIcon, TriangleAlertIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getPersonalInfo, getSupportedLocales, savePersonalInfo } from "@/api/methods";
import type { UserProfileMetadata } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { SaveBar } from "@/components/page/SaveBar";
import { Section, SectionRow } from "@/components/page/Section";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { UserProfileFields } from "@/user-profile/UserProfileFields";
import {
  beerify,
  debeerify,
  setUserProfileServerError,
  type UserFormFields,
} from "@/user-profile/utils";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { useUnsavedChanges } from "@/utils/useUnsavedChanges";

export default function PersonalInfo() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { environment, keycloak } = context;
  const { addAlert } = useAccountAlerts();
  const [metadata, setMetadata] = useState<UserProfileMetadata>();
  const [supportedLocales, setSupportedLocales] = useState<string[]>([]);
  const form = useForm<UserFormFields>({ mode: "onChange" });
  const { handleSubmit, reset, setError, formState } = form;

  usePromise(
    (signal) =>
      Promise.all([getPersonalInfo({ signal, context }), getSupportedLocales({ signal, context })]),
    ([personalInfo, locales]) => {
      setMetadata(personalInfo.userProfileMetadata);
      setSupportedLocales(locales);
      const { userProfileMetadata: _, attributes, ...user } = personalInfo;
      reset({
        ...user,
        attributes: Object.fromEntries(
          Object.entries(attributes ?? {}).map(([key, value]) => [beerify(key), value]),
        ),
      });
    },
  );

  const onSubmit = async (user: UserFormFields) => {
    const attributes = Object.fromEntries(
      Object.entries(user.attributes ?? {}).map(([key, value]) => [debeerify(key), value]),
    );
    try {
      await savePersonalInfo(context, { ...user, attributes });
      const locale = attributes.locale?.toString();
      if (locale) {
        window.dispatchEvent(new CustomEvent("languageChanged", { detail: { language: locale } }));
      }
      await keycloak.updateToken();
      reset(user);
      addAlert(t("accountUpdatedMessage"));
    } catch (error) {
      addAlert(t("accountUpdatedError"), "danger");
      setUserProfileServerError(error, (name, err) => setError(name, err), t);
    }
  };

  useUnsavedChanges(formState.isDirty);

  if (!metadata) {
    return <Page title={t("personalInfo")} description={t("personalInfoDescription")} loading />;
  }

  const allReadOnly = metadata.attributes.every((attribute) => attribute.readOnly);
  const {
    updateEmailFeatureEnabled,
    updateEmailActionEnabled,
    isRegistrationEmailAsUsername,
    isEditUserNameAllowed,
    deleteAccountAllowed,
  } = environment.features;

  return (
    <Page title={t("personalInfo")} description={t("personalInfoDescription")}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <UserProfileFields
          t={t}
          form={form}
          userProfileMetadata={metadata}
          supportedLocales={supportedLocales}
          currentLocale={environment.locale}
          renderer={(attribute) =>
            attribute.name === "email" &&
            updateEmailFeatureEnabled &&
            updateEmailActionEnabled &&
            attribute.annotations?.["kc.required.action.supported"] &&
            (!isRegistrationEmailAsUsername || isEditUserNameAllowed) ? (
              <Button
                id="update-email-btn"
                variant="outline"
                onClick={() => void keycloak.login({ action: "UPDATE_EMAIL" })}
              >
                {t("updateEmail")}
                <ExternalLinkIcon aria-hidden="true" />
              </Button>
            ) : undefined
          }
        />
        {!allReadOnly && (
          <SaveBar
            dirty={formState.isDirty}
            submitting={formState.isSubmitting}
            onReset={() => reset()}
          />
        )}
      </form>

      {deleteAccountAllowed && (
        <Section
          id="delete-account"
          data-testid="delete-account"
          title={t("deleteAccount")}
          tone="destructive"
        >
          <SectionRow className="justify-between">
            <p className="flex max-w-prose items-start gap-2 text-sm text-muted-foreground">
              <TriangleAlertIcon
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              {t("deleteAccountWarning")}
            </p>
            {/* Keycloak asks for confirmation on its own delete-account page. */}
            <Button
              id="delete-account-btn"
              variant="destructive"
              onClick={() => void keycloak.login({ action: "delete_account" })}
            >
              {t("delete")}
            </Button>
          </SectionRow>
        </Section>
      )}
    </Page>
  );
}
