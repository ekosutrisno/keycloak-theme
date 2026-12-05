import type { AccountEnvironment } from "@/environment";

/** The console's path, e.g. "/realms/demo/account/" (from baseUrl). */
export const basePath = (environment: AccountEnvironment) =>
  decodeURIComponent(new URL(environment.baseUrl).pathname);

/** The full path of a content.json route. */
export const routePath = (environment: AccountEnvironment, path: string) =>
  `${basePath(environment).replace(/\/$/, "")}/${path}`;
