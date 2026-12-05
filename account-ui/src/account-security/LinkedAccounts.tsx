import { LinkIcon, UnlinkIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getLinkedAccounts, type LinkedAccountQueryParams, unLinkAccount } from "@/api/methods";
import type { LinkedAccountRepresentation } from "@/api/representations";
import { ListToolbar } from "@/components/ListToolbar";
import { Page } from "@/components/page/Page";
import { EmptyRow, Section, SectionRow } from "@/components/page/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";

const PAGE_SIZE = 5;

function AccountRow({
  account,
  isLinked,
  refresh,
}: {
  account: LinkedAccountRepresentation;
  isLinked: boolean;
  refresh: () => void;
}) {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { addAlert, addError } = useAccountAlerts();
  const name = label(t, account.displayName);

  const unLink = async () => {
    try {
      await unLinkAccount(context, account);
      addAlert(t("unLinkSuccess"));
      refresh();
    } catch (error) {
      addError("unLinkError", error);
    }
  };

  return (
    <SectionRow
      id={`${account.providerAlias}-idp`}
      data-testid={`linked-accounts/${account.providerName}`}
    >
      <div
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground uppercase"
      >
        {name.slice(0, 1)}
      </div>
      <span id={`${account.providerAlias}-idp-name`} className="min-w-32 font-medium">
        {name}
      </span>
      <Badge
        id={`${account.providerAlias}-idp-label`}
        variant={account.social ? "info" : "success"}
      >
        {t(account.social ? "socialLogin" : "systemDefined")}
      </Badge>
      <span
        id={`${account.providerAlias}-idp-username`}
        className="min-w-0 flex-1 truncate text-sm text-muted-foreground"
      >
        {account.linkedUsername}
      </span>
      {isLinked ? (
        <Button
          id={`${account.providerAlias}-idp-unlink`}
          variant="outline"
          size="sm"
          onClick={unLink}
          aria-describedby={`${account.providerAlias}-idp-name`}
        >
          <UnlinkIcon aria-hidden="true" />
          {t("unLink")}
        </Button>
      ) : (
        <Button
          id={`${account.providerAlias}-idp-link`}
          variant="outline"
          size="sm"
          aria-describedby={`${account.providerAlias}-idp-name`}
          onClick={() =>
            void context.keycloak.login({ action: `idp_link:${account.providerAlias}` })
          }
        >
          <LinkIcon aria-hidden="true" />
          {t("link")}
        </Button>
      )}
    </SectionRow>
  );
}

function AccountList({
  linked,
  refreshKey,
  refresh,
}: {
  linked: boolean;
  refreshKey: number;
  refresh: () => void;
}) {
  const { t } = useTranslation();
  const context = useEnvironment();
  // One extra item tells us whether there is a next page.
  const [params, setParams] = useState<LinkedAccountQueryParams>({
    first: 0,
    max: PAGE_SIZE + 1,
    linked,
  });
  const [accounts, setAccounts] = useState<LinkedAccountRepresentation[]>([]);
  usePromise((signal) => getLinkedAccounts({ signal, context }, params), setAccounts, [
    params,
    refreshKey,
  ]);

  const shown = accounts.slice(0, PAGE_SIZE);
  const id = linked ? "linked-idps" : "unlinked-idps";
  return (
    <Section id={id} title={t(linked ? "linkedLoginProviders" : "unlinkedLoginProviders")}>
      <ListToolbar
        first={params.first}
        count={shown.length}
        hasPrevious={params.first > 0}
        hasNext={accounts.length > PAGE_SIZE}
        onPrevious={() => setParams({ ...params, first: Math.max(0, params.first - PAGE_SIZE) })}
        onNext={() => setParams({ ...params, first: params.first + PAGE_SIZE })}
        onFilter={(search) => setParams({ ...params, first: 0, search })}
      />
      <div
        id={id}
        aria-label={t(linked ? "linkedLoginProviders" : "unlinkedLoginProviders")}
        role="list"
      >
        {shown.length > 0 ? (
          shown.map((account) => (
            <div role="listitem" key={account.providerName}>
              <AccountRow account={account} isLinked={linked} refresh={refresh} />
            </div>
          ))
        ) : (
          <EmptyRow message={t(linked ? "linkedEmpty" : "unlinkedEmpty")} />
        )}
      </div>
    </Section>
  );
}

export default function LinkedAccounts() {
  const { t } = useTranslation();
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);
  return (
    <Page title={t("linkedAccounts")} description={t("linkedAccountsIntroMessage")}>
      <AccountList linked refreshKey={key} refresh={refresh} />
      <AccountList linked={false} refreshKey={key} refresh={refresh} />
    </Page>
  );
}
