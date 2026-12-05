import { type Links, parseLinks } from "./parse-links";
import { ApiError, parseResponse } from "./parse-response";
import type {
  ClientRepresentation,
  CredentialContainer,
  DeviceRepresentation,
  Group,
  IssuedUserVerifiableCredentialRepresentation,
  LinkedAccountRepresentation,
  OrganizationRepresentation,
  Permission,
  Resource,
  Scope,
  UserRepresentation,
  UserVerifiableCredentialRepresentation,
} from "./representations";
import { type CallOptions, type KeycloakContext, request } from "./request";

export type { CallOptions, KeycloakContext };

async function ensureOk(response: Response) {
  if (!response.ok) throw await parseResponse(response);
  return response;
}

export async function getPersonalInfo({ signal, context }: CallOptions) {
  const response = await request("/?userProfileMetadata=true", context, { signal });
  return parseResponse<UserRepresentation>(response);
}

export async function getSupportedLocales({ signal, context }: CallOptions) {
  const response = await request("/supportedLocales", context, { signal });
  return parseResponse<string[]>(response);
}

/** Saves the profile. On a validation error it throws the server's `errors` array. */
export async function savePersonalInfo(context: KeycloakContext, info: UserRepresentation) {
  const response = await request("/", context, { body: info, method: "POST" });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { errors?: unknown };
    throw data.errors ?? data;
  }
}

export async function getDevices({ signal, context }: CallOptions) {
  const response = await request("/sessions/devices", context, { signal });
  return parseResponse<DeviceRepresentation[]>(response);
}

export async function deleteSession(context: KeycloakContext, id?: string) {
  return ensureOk(await request(`/sessions${id ? `/${id}` : ""}`, context, { method: "DELETE" }));
}

export async function getApplications({ signal, context }: CallOptions) {
  const response = await request("/applications", context, { signal });
  return parseResponse<ClientRepresentation[]>(response);
}

export async function deleteConsent(context: KeycloakContext, clientId: string) {
  return ensureOk(
    await request(`/applications/${encodeURIComponent(clientId)}/consent`, context, {
      method: "DELETE",
    }),
  );
}

export async function deleteApplicationSessions(context: KeycloakContext, clientId: string) {
  return ensureOk(
    await request(`/applications/${encodeURIComponent(clientId)}/sessions`, context, {
      method: "DELETE",
    }),
  );
}

export async function getCredentials({ signal, context }: CallOptions) {
  const response = await request("/credentials", context, { signal });
  return parseResponse<CredentialContainer[]>(response);
}

export type LinkedAccountQueryParams = {
  first: number;
  max: number;
  search?: string;
  linked?: boolean;
};

export async function getLinkedAccounts(
  { signal, context }: CallOptions,
  query: LinkedAccountQueryParams,
) {
  const searchParams = Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [key, String(value)]),
  );
  const response = await request("/linked-accounts", context, { searchParams, signal });
  return parseResponse<LinkedAccountRepresentation[]>(response);
}

export async function unLinkAccount(
  context: KeycloakContext,
  account: LinkedAccountRepresentation,
) {
  await ensureOk(
    await request(`/linked-accounts/${encodeURIComponent(account.providerName)}`, context, {
      method: "DELETE",
    }),
  );
}

export async function getGroups({ signal, context }: CallOptions) {
  const response = await request("/groups", context, { signal });
  return parseResponse<Group[]>(response);
}

export async function getUserOrganizations({ signal, context }: CallOptions) {
  const response = await request("/organizations", context, { signal });
  return parseResponse<OrganizationRepresentation[]>(response);
}

export async function fetchResources(
  { signal, context }: CallOptions,
  params: Record<string, string>,
  shared = false,
): Promise<{ data: Resource[]; links: Links }> {
  const response = await request(shared ? "/resources/shared-with-me" : "/resources", context, {
    searchParams: params,
    signal,
  });
  const links = parseLinks(response);
  return { data: await parseResponse<Resource[]>(response), links };
}

export async function getPermissionRequests(resourceId: string, { signal, context }: CallOptions) {
  const response = await request(
    `/resources/${encodeURIComponent(resourceId)}/permissions/requests`,
    context,
    { signal },
  );
  return parseResponse<Permission[]>(response);
}

export async function fetchPermission({ signal, context }: CallOptions, resourceId: string) {
  const response = await request(
    `/resources/${encodeURIComponent(resourceId)}/permissions`,
    context,
    {
      signal,
    },
  );
  return parseResponse<Permission[]>(response);
}

export async function updatePermissions(
  context: KeycloakContext,
  resourceId: string,
  permissions: Permission[],
) {
  return ensureOk(
    await request(`/resources/${encodeURIComponent(resourceId)}/permissions`, context, {
      method: "PUT",
      body: permissions,
    }),
  );
}

export const updateRequest = (
  context: KeycloakContext,
  resourceId: string,
  username: string,
  scopes: Scope[] | string[],
) => updatePermissions(context, resourceId, [{ username, scopes }]);

export async function getVerifiableCredentials({ signal, context }: CallOptions) {
  const response = await request("/verifiable-credentials", context, { signal });
  return parseResponse<UserVerifiableCredentialRepresentation[]>(response);
}

export async function deleteVerifiableCredential(context: KeycloakContext, scopeName: string) {
  await ensureOk(
    await request(`/verifiable-credentials/${encodeURIComponent(scopeName)}`, context, {
      method: "DELETE",
    }),
  );
}

export async function getIssuedVerifiableCredentials({ signal, context }: CallOptions) {
  const response = await request("/issued-verifiable-credentials", context, { signal });
  return parseResponse<IssuedUserVerifiableCredentialRepresentation[]>(response);
}

export async function revokeIssuedVerifiableCredential(context: KeycloakContext, id: string) {
  await ensureOk(
    await request(`/issued-verifiable-credentials/${encodeURIComponent(id)}`, context, {
      method: "DELETE",
    }),
  );
}

export { ApiError };
