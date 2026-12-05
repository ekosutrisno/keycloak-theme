import { TriangleExclamationPointIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RowActions, Section, SectionRow } from "@/components/page/Section";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";

/**
 * The danger zone under Personal info. It needs no loaded data, so the page's loading
 * skeleton shows it as it is.
 */
export function DeleteAccount() {
  const { t } = useTranslation();
  const { keycloak } = useEnvironment();
  return (
    <Section
      id="delete-account"
      data-testid="delete-account"
      aria-labelledby="delete-account-title"
      tone="destructive"
    >
      <SectionRow className="items-start sm:items-center">
        <div
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive dark:bg-destructive/20"
        >
          <TriangleExclamationPointIcon className="size-4" />
        </div>
        <div className="flex min-w-0 flex-[1_1_10rem] flex-col gap-0.5">
          <h2 id="delete-account-title" className="text-sm font-medium">
            {t("deleteAccount")}
          </h2>
          <p className="text-sm text-muted-foreground" id="delete-account-warning">
            {t("deleteAccountWarning")}
          </p>
        </div>
        {/* Keycloak asks for confirmation on its own delete-account page. */}
        <RowActions>
          <Button
            id="delete-account-btn"
            variant="destructive"
            aria-describedby="delete-account-warning"
            onClick={() => void keycloak.login({ action: "delete_account" })}
          >
            {t("delete")}
          </Button>
        </RowActions>
      </SectionRow>
    </Section>
  );
}
