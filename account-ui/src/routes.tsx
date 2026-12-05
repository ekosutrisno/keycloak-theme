import {
  type ComponentType,
  type LazyExoticComponent,
  lazy,
  type ReactNode,
  Suspense,
} from "react";
import type { RouteObject } from "react-router-dom";
import {
  ApplicationsLoading,
  DeviceActivityLoading,
  GenericPageSkeleton,
  GroupsLoading,
  OrganizationsLoading,
  PersonalInfoLoading,
  SigningInLoading,
  VerifiableCredentialsLoading,
} from "./components/page/skeletons";

// The same pages and paths as Keycloak's own account console (js/apps/account-ui).
const pages = {
  PersonalInfo: () => import("./personal-info/PersonalInfo"),
  SigningIn: () => import("./account-security/SigningIn"),
  DeviceActivity: () => import("./account-security/DeviceActivity"),
  LinkedAccounts: () => import("./account-security/LinkedAccounts"),
  Applications: () => import("./applications/Applications"),
  VerifiableCredentials: () => import("./verifiable-credentials/VerifiableCredentials"),
  Groups: () => import("./groups/Groups"),
  Organizations: () => import("./organizations/Organizations"),
  Resources: () => import("./resources/Resources"),
};

/** Downloads every page's code in the background, so switching pages never waits for it. */
export function preloadPages() {
  for (const load of Object.values(pages)) void load();
}

/** A lazily loaded page that shows its own loading skeleton while its code downloads. */
function page(
  Page: LazyExoticComponent<ComponentType>,
  loading: ReactNode = <GenericPageSkeleton />,
) {
  return (
    <Suspense fallback={loading}>
      <Page />
    </Suspense>
  );
}

const ContentComponent = lazy(() => import("./content/ContentComponent"));

export type ContentComponentParams = { componentId: string };

/** Pages by their content.json path. */
export const routes: RouteObject[] = [
  { path: "", element: page(lazy(pages.PersonalInfo), <PersonalInfoLoading />) },
  {
    path: "account-security/signing-in",
    element: page(lazy(pages.SigningIn), <SigningInLoading />),
  },
  {
    path: "account-security/device-activity",
    element: page(lazy(pages.DeviceActivity), <DeviceActivityLoading />),
  },
  { path: "account-security/linked-accounts", element: page(lazy(pages.LinkedAccounts)) },
  { path: "applications", element: page(lazy(pages.Applications), <ApplicationsLoading />) },
  {
    path: "verifiable-credentials",
    element: page(lazy(pages.VerifiableCredentials), <VerifiableCredentialsLoading />),
  },
  { path: "groups", element: page(lazy(pages.Groups), <GroupsLoading />) },
  { path: "organizations", element: page(lazy(pages.Organizations), <OrganizationsLoading />) },
  { path: "resources", element: page(lazy(pages.Resources)) },
];

export const ContentRoute: RouteObject = {
  path: "content/:componentId",
  element: page(ContentComponent),
};
