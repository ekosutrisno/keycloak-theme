import { LinkIcon, UnlinkIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getLinkedAccounts, type LinkedAccountQueryParams, unLinkAccount } from "@/api/methods";
import type { LinkedAccountRepresentation } from "@/api/representations";
import { ListToolbar } from "@/components/ListToolbar";
import { Page } from "@/components/page/Page";
import {
  EmptyRow,
  RowActions,
  RowIcon,
  RowText,
  Section,
  SectionRow,
} from "@/components/page/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { LinkedAccountRowsSkeleton, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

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
      <RowIcon letter={name} />
      <RowText
        titleId={`${account.providerAlias}-idp-name`}
        title={name}
        meta={
          account.linkedUsername && (
            <span id={`${account.providerAlias}-idp-username`}>{account.linkedUsername}</span>
          )
        }
      />
      <RowActions>
        <Badge
          id={`${account.providerAlias}-idp-label`}
          variant={account.social ? "info" : "success"}
        >
          {t(account.social ? "socialLogin" : "systemDefined")}
        </Badge>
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
      </RowActions>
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
  // The last loaded list (and the query that loaded it) shows at once on a return visit.
  const [loaded, setLoaded] = useCachedState<{
    params: LinkedAccountQueryParams;
    accounts: LinkedAccountRepresentation[];
  }>(`linkedAccounts:${linked}`);
  // One extra item tells us whether there is a next page.
  const [params, setParams] = useState<LinkedAccountQueryParams>(
    () => loaded?.params ?? { first: 0, max: PAGE_SIZE + 1, linked },
  );
  const accounts = loaded?.accounts;
  usePromise(
    (signal) => getLinkedAccounts({ signal, context }, params),
    (result) => setLoaded({ params, accounts: result }),
    [params, refreshKey],
  );

  const shown = accounts?.slice(0, PAGE_SIZE) ?? [];
  const id = linked ? "linked-idps" : "unlinked-idps";
  return (
    <Section id={id} title={t(linked ? "linkedLoginProviders" : "unlinkedLoginProviders")}>
      <ListToolbar
        first={params.first}
        count={shown.length}
        hasPrevious={params.first > 0}
        hasNext={(accounts?.length ?? 0) > PAGE_SIZE}
        onPrevious={() => setParams({ ...params, first: Math.max(0, params.first - PAGE_SIZE) })}
        onNext={() => setParams({ ...params, first: params.first + PAGE_SIZE })}
        onFilter={(search) => setParams({ ...params, first: 0, search })}
      />
      <div
        id={id}
        aria-label={t(linked ? "linkedLoginProviders" : "unlinkedLoginProviders")}
        role="list"
      >
        {!accounts ? (
          <LinkedAccountRowsSkeleton />
        ) : shown.length > 0 ? (
          shown.map((account) => (
            <div role="listitem" key={account.providerName}>
              <AccountRow account={account} isLinked={linked} refresh={refresh} />
            </div>
          ))
        ) : (
          <EmptyRow
            icon={linked ? LinkIcon : UnlinkIcon}
            message={t(linked ? "linkedEmpty" : "unlinkedEmpty")}
          />
        )}
      </div>
    </Section>
  );
}

export default function LinkedAccounts() {
  const header = usePageHeader("linkedAccounts");
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);
  return (
    <Page {...header}>
      <AccountList linked refreshKey={key} refresh={refresh} />
      <AccountList linked={false} refreshKey={key} refresh={refresh} />
    </Page>
  );
}
