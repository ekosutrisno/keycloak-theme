import Keycloak from "keycloak-js";
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { KeycloakContext } from "@/api/request";
import type { AccountEnvironment } from "@/environment";
import { stripForeignAuthResponse } from "@/utils/stripForeignAuthResponse";
import { ErrorPage } from "./ErrorPage";
import { LoadingScreen } from "./LoadingScreen";

const Context = createContext<KeycloakContext | undefined>(undefined);

export function useEnvironment() {
  const context = useContext(Context);
  if (!context) throw new Error("useEnvironment needs a <KeycloakProvider> above it.");
  return context;
}

type KeycloakProviderProps = PropsWithChildren<{
  environment: AccountEnvironment;
  /** For tests: an already signed-in client. */
  keycloak?: Keycloak;
}>;

/** Signs the user in (authorization code + PKCE) before rendering the console. */
export function KeycloakProvider({
  environment,
  keycloak: external,
  children,
}: KeycloakProviderProps) {
  const calledOnce = useRef(false);
  const [ready, setReady] = useState(!!external);
  const [error, setError] = useState<unknown>();

  const keycloak = useMemo(() => {
    if (external) return external;
    const client = new Keycloak({
      url: environment.serverBaseUrl,
      realm: environment.realm,
      clientId: environment.clientId,
    });
    client.onAuthLogout = () => void client.login();
    return client;
  }, [environment, external]);

  useEffect(() => {
    if (external || calledOnce.current) return;
    calledOnce.current = true;

    const cleanedUrl = stripForeignAuthResponse(window.location.href);
    if (cleanedUrl) window.history.replaceState(window.history.state, "", cleanedUrl);

    keycloak
      .init({
        onLoad: "login-required",
        pkceMethod: "S256",
        responseMode: "query",
        scope: environment.scope || undefined,
      })
      .then(() => setReady(true))
      .catch((reason: unknown) => setError(reason));
  }, [keycloak, external, environment.scope]);

  const value = useMemo(() => ({ environment, keycloak }), [environment, keycloak]);

  if (error) return <ErrorPage error={error} />;
  if (!ready) return <LoadingScreen />;
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
