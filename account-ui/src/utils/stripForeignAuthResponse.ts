const AUTH_RESPONSE_PARAMS = [
  "code",
  "state",
  "session_state",
  "iss",
  "error",
  "error_description",
  "error_uri",
  "kc_action",
  "kc_action_status",
];

/**
 * Removes an OAuth response that keycloak-js didn't start (no `state`), for example
 * after an application-initiated action that returns to the console. Without this,
 * keycloak-js would try to exchange a code it never asked for.
 */
export function stripForeignAuthResponse(url: string): string | undefined {
  const parsed = new URL(url);
  const params = parsed.searchParams;
  if (!params.has("code") && !params.has("error")) return undefined;
  if (params.has("state")) return undefined;
  for (const param of AUTH_RESPONSE_PARAMS) params.delete(param);
  return parsed.toString();
}
