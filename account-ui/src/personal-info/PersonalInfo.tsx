import { ExternalLinkIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getPersonalInfo, getSupportedLocales, savePersonalInfo } from "@/api/methods";
import type { UserProfileMetadata } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { SaveBar } from "@/components/page/SaveBar";
import { PersonalInfoLoading, usePageHeader } from "@/components/page/skeletons";
import { Button } from "@/components/ui/button";
import { DeleteAccount } from "@/personal-info/DeleteAccount";
import { useEnvironment } from "@/root/KeycloakContext";
import { UserProfileFields } from "@/user-profile/UserProfileFields";
import {
  beerify,
  debeerify,
  setUserProfileServerError,
  type UserFormFields,
} from "@/user-profile/utils";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { useCachedState } from "@/utils/useCachedState";
import { usePromise } from "@/utils/usePromise";
import { useUnsavedChanges } from "@/utils/useUnsavedChanges";

type Loaded = { metadata?: UserProfileMetadata; locales: string[]; values: UserFormFields };

export default function PersonalInfo() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { environment, keycloak } = context;
  const { addAlert } = useAccountAlerts();
  const header = usePageHeader("personalInfo");
  // The last loaded profile shows at once on a return visit, then the fresh one replaces it.
  const [loaded, setLoaded] = useCachedState<Loaded>("personalInfo");
  const form = useForm<UserFormFields>({ mode: "onChange", defaultValues: loaded?.values });
  const { handleSubmit, reset, setError, formState } = form;

  usePromise(
    (signal) =>
      Promise.all([getPersonalInfo({ signal, context }), getSupportedLocales({ signal, context })]),
    ([personalInfo, locales]) => {
      const { userProfileMetadata, attributes, ...user } = personalInfo;
      const values = {
        ...user,
        attributes: Object.fromEntries(
          Object.entries(attributes ?? {}).map(([key, value]) => [beerify(key), value]),
        ),
      };
      setLoaded({ metadata: userProfileMetadata, locales, values });
      // Don't throw away what the user started typing over the cached values.
      if (!form.formState.isDirty) reset(values);
    },
  );

  const onSubmit = async (user: UserFormFields) => {
    const attributes = Object.fromEntries(
      Object.entries(user.attributes ?? {}).map(([key, value]) => [debeerify(key), value]),
    );
    try {
      await savePersonalInfo(context, { ...user, attributes });
      if (loaded) setLoaded({ ...loaded, values: user });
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

  const metadata = loaded?.metadata;
  if (!metadata) return <PersonalInfoLoading />;
  const supportedLocales = loaded.locales;

  const allReadOnly = metadata.attributes.every((attribute) => attribute.readOnly);
  const {
    updateEmailFeatureEnabled,
    updateEmailActionEnabled,
    isRegistrationEmailAsUsername,
    isEditUserNameAllowed,
    deleteAccountAllowed,
  } = environment.features;

  return (
    <Page {...header}>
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

      {deleteAccountAllowed && <DeleteAccount />}
    </Page>
  );
}
