import { lazy } from "react";
import type { RouteObject } from "react-router-dom";

// The same pages and paths as Keycloak's own account console (js/apps/account-ui).
const PersonalInfo = lazy(() => import("./personal-info/PersonalInfo"));
const SigningIn = lazy(() => import("./account-security/SigningIn"));
const DeviceActivity = lazy(() => import("./account-security/DeviceActivity"));
const LinkedAccounts = lazy(() => import("./account-security/LinkedAccounts"));
const Applications = lazy(() => import("./applications/Applications"));
const VerifiableCredentials = lazy(() => import("./verifiable-credentials/VerifiableCredentials"));
const Groups = lazy(() => import("./groups/Groups"));
const Organizations = lazy(() => import("./organizations/Organizations"));
const Resources = lazy(() => import("./resources/Resources"));
const ContentComponent = lazy(() => import("./content/ContentComponent"));

export type ContentComponentParams = { componentId: string };

/** Pages by their content.json path. */
export const routes: RouteObject[] = [
  { path: "", element: <PersonalInfo /> },
  { path: "account-security/signing-in", element: <SigningIn /> },
  { path: "account-security/device-activity", element: <DeviceActivity /> },
  { path: "account-security/linked-accounts", element: <LinkedAccounts /> },
  { path: "applications", element: <Applications /> },
  { path: "verifiable-credentials", element: <VerifiableCredentials /> },
  { path: "groups", element: <Groups /> },
  { path: "organizations", element: <Organizations /> },
  { path: "resources", element: <Resources /> },
];

export const ContentRoute: RouteObject = {
  path: "content/:componentId",
  element: <ContentComponent />,
};
