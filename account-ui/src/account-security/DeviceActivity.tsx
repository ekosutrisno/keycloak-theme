import { LaptopIcon, RefreshCwIcon, SmartphoneIcon } from "lucide-react";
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
import { Section, SectionRow } from "@/components/page/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEnvironment } from "@/root/KeycloakContext";
import { Spinner } from "@/root/LoadingScreen";
import { formatDate } from "@/utils/formatDate";
import { label } from "@/utils/label";
import { useAccountAlerts } from "@/utils/useAccountAlerts";
import { usePromise } from "@/utils/usePromise";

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
  const [devices, setDevices] = useState<DeviceRepresentation[]>();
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

  if (!devices) return <Spinner />;

  const date = (seconds: number) => formatDate(new Date(seconds * 1000), environment.locale);
  const several = devices.length > 1 || (devices[0]?.sessions.length ?? 0) > 1;

  return (
    <Page title={t("deviceActivity")} description={t("signedInDevicesExplanation")}>
      <Section
        id="signed-in-devices"
        title={t("signedInDevices")}
        actions={
          <>
            <Button id="refresh-page" variant="ghost" size="sm" onClick={refresh}>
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
            const os = device.os.toLowerCase().includes("unknown")
              ? t("unknownOperatingSystem")
              : device.os;
            const version = device.osVersion.toLowerCase().includes("unknown")
              ? ""
              : ` ${device.osVersion}`;
            return (
              <SectionRow key={session.id} data-testid={`row-${index}`} className="items-start">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {os}
                      {version} / {session.browser}
                    </span>
                    {session.current && <Badge variant="success">{t("currentSession")}</Badge>}
                  </div>
                  <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      [t("ipAddress"), session.ipAddress],
                      [t("lastAccessedOn"), date(session.lastAccess)],
                      [t("clients"), clientNames(session.clients)],
                      [t("started"), date(session.started)],
                      [t("expires"), date(session.expires)],
                    ].map(([term, value]) => (
                      <div key={term} className="flex min-w-0 flex-col gap-0.5">
                        <dt className="text-muted-foreground">{term}</dt>
                        <dd className="break-words">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                {!session.current && (
                  <ConfirmDialog
                    title={t("signOut")}
                    destructive
                    onContinue={() => signOutSession(session, device)}
                    trigger={
                      <Button variant="outline" size="sm">
                        {t("signOut")}
                      </Button>
                    }
                  >
                    {t("signOutWarning")}
                  </ConfirmDialog>
                )}
              </SectionRow>
            );
          }),
        )}
      </Section>
    </Page>
  );
}
