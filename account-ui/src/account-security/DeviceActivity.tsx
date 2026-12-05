import { LaptopIcon, LogOutIcon, RefreshCwIcon, SmartphoneIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteSession, getDevices } from "@/api/methods";
import type {
  ClientRepresentation,
  DeviceRepresentation,
  SessionRepresentation,
} from "@/api/representations";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Page } from "@/components/page/Page";
import { RowActions, RowIcon, Section, SectionRow } from "@/components/page/Section";
import { BrowserLogoIcon, browserLogo } from "./browserIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { FORMAT_DATE_AND_TIME_SHORT, formatDate } from "@/utils/formatDate";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";
import { DeviceActivityLoading, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

/** The current device first, and its current session first. */
function currentFirst(devices: DeviceRepresentation[]) {
  const list = [...devices];
  const index = list.findIndex((d) => d.current);
  if (index > 0) list.unshift(...list.splice(index, 1));
  if (list[0]) {
    const sessions = [...list[0].sessions];
    const s = sessions.findIndex((session) => session.current);
    if (s > 0) sessions.unshift(...sessions.splice(s, 1));
    list[0] = { ...list[0], sessions };
  }
  return list;
}

export default function DeviceActivity() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const { environment, keycloak } = context;
  const { addAlert, addError } = useAccountAlerts();
  const header = usePageHeader("deviceActivity");
  const [devices, setDevices] = useCachedState<DeviceRepresentation[]>("deviceActivity");
  const [key, setKey] = useState(0);
  const refresh = () => setKey((k) => k + 1);

  usePromise(
    (signal) => getDevices({ signal, context }),
    (d) => setDevices(currentFirst(d)),
    [key],
  );

  const signOutAll = async () => {
    await deleteSession(context);
    await keycloak.logout();
  };

  const signOutSession = async (session: SessionRepresentation, device: DeviceRepresentation) => {
    try {
      await deleteSession(context, session.id);
      addAlert(t("signedOutSession", { browser: session.browser, os: device.os }));
      refresh();
    } catch (error) {
      addError("errorSignOutMessage", error);
    }
  };

  const clientNames = (clients: ClientRepresentation[]) =>
    clients.map((c) => (c.clientName ? label(t, c.clientName) : c.clientId)).join(", ");

  if (!devices) return <DeviceActivityLoading />;

  const date = (seconds: number) =>
    formatDate(new Date(seconds * 1000), environment.locale, FORMAT_DATE_AND_TIME_SHORT);
  const several = devices.length > 1 || (devices[0]?.sessions.length ?? 0) > 1;

  return (
    <Page {...header}>
      <Section
        id="signed-in-devices"
        title={t("signedInDevices")}
        actions={
          <>
            <Button id="refresh-page" variant="outline" size="sm" onClick={refresh}>
              <RefreshCwIcon aria-hidden="true" />
              {t("refreshPage")}
            </Button>
            {several && (
              <ConfirmDialog
                title={t("signOutAllDevices")}
                destructive
                onContinue={signOutAll}
                trigger={
                  <Button variant="outline" size="sm">
                    {t("signOutAllDevices")}
                  </Button>
                }
              >
                {t("signOutAllDevicesWarning")}
              </ConfirmDialog>
            )}
          </>
        }
      >
        {devices.flatMap((device) =>
          device.sessions.map((session, index) => {
            const Icon = device.mobile ? SmartphoneIcon : LaptopIcon;
            const logo = browserLogo(session.browser);
            const os = device.os.toLowerCase().includes("unknown")
              ? t("unknownOperatingSystem")
              : device.os;
            const version = device.osVersion.toLowerCase().includes("unknown")
              ? ""
              : ` ${device.osVersion}`;
            return (
              <SectionRow key={session.id} data-testid={`row-${index}`} className="items-start">
                <RowIcon>
                  {logo ? (
                    <BrowserLogoIcon logo={logo} className="size-5" />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </RowIcon>
                <div className="flex min-h-9 min-w-0 flex-[1_1_10rem] flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {os}
                    {version} / {session.browser}
                  </span>
                  {session.current && (
                    <Badge variant="success" live>
                      {t("currentSession")}
                    </Badge>
                  )}
                </div>
                {!session.current && (
                  // On a phone it follows the details (RowActions puts it last): at the end,
                  // like a table card's actions. Wider: on the first line, at the end.
                  <RowActions className="max-sm:justify-end max-sm:ps-0 sm:min-h-9">
                    <ConfirmDialog
                      title={t("signOut")}
                      destructive
                      onContinue={() => signOutSession(session, device)}
                      trigger={
                        <Button variant="outline" size="xs">
                          <LogOutIcon aria-hidden="true" />
                          {t("signOut")}
                        </Button>
                      }
                    >
                      {t("signOutWarning")}
                    </ConfirmDialog>
                  </RowActions>
                )}
                {/*
                  The details take the row's full width. On a phone: one "label … value"
                  line each, like a table card; wider: label over value, in columns under
                  the device name.
                */}
                <dl className="grid basis-full gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 sm:ps-12 lg:grid-cols-3">
                  {[
                    [t("ipAddress"), session.ipAddress],
                    [t("lastAccessedOn"), date(session.lastAccess)],
                    [t("clients"), clientNames(session.clients)],
                    [t("started"), date(session.started)],
                    [t("expires"), date(session.expires)],
                  ].map(([term, value]) => (
                    <div
                      key={term}
                      className="flex min-w-0 items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-0.5"
                    >
                      <dt className="shrink-0 text-muted-foreground">{term}</dt>
                      <dd className="min-w-0 wrap-break-word max-sm:text-end">{value}</dd>
                    </div>
                  ))}
                </dl>
              </SectionRow>
            );
          }),
        )}
      </Section>
    </Page>
  );
}
