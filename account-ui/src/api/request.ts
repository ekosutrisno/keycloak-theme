import type Keycloak from "keycloak-js";
import type { AccountEnvironment } from "@/environment";
import { joinPath } from "@/utils/joinPath";

export type KeycloakContext = {
  environment: AccountEnvironment;
  keycloak: Keycloak;
};

export type CallOptions = {
  context: KeycloakContext;
  signal?: AbortSignal;
};

export type RequestOptions = {
  signal?: AbortSignal;
  method?: "POST" | "PUT" | "DELETE";
  searchParams?: Record<string, string>;
  body?: unknown;
};

/** `{serverBaseUrl}/realms/{realm}/account{path}`: the Account REST API. */
export const url = (environment: AccountEnvironment, path: string) =>
  new URL(joinPath(environment.serverBaseUrl, "realms", environment.realm, "account", path));

/** Refreshes the token if it expires within 5 seconds; signs in again if it can't. */
async function accessToken(keycloak: Keycloak) {
  try {
    await keycloak.updateToken(5);
  } catch {
    await keycloak.login();
  }
  return keycloak.token;
}

export async function request(
  path: string,
  { environment, keycloak }: KeycloakContext,
  { signal, method, searchParams, body }: RequestOptions = {},
) {
  const target = url(environment, path);
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    target.searchParams.set(key, value);
  }
  return fetch(target, {
    signal,
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${await accessToken(keycloak)}`,
    },
  });
}
