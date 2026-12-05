/** Feature switches Keycloak passes to the console (see archscape/account/index.ftl). */
export type Feature = {
  isRegistrationEmailAsUsername: boolean;
  isEditUserNameAllowed: boolean;
  isInternationalizationEnabled: boolean;
  isLinkedAccountsEnabled: boolean;
  isMyResourcesEnabled: boolean;
  isViewOrganizationsEnabled: boolean;
  deleteAccountAllowed: boolean;
  updateEmailFeatureEnabled: boolean;
  updateEmailActionEnabled: boolean;
  isViewApplicationsEnabled: boolean;
  isViewGroupsEnabled: boolean;
  isOid4VciEnabled: boolean;
};

/** The JSON that index.ftl writes into <script id="environment">, as in Keycloak's own console. */
export type AccountEnvironment = {
  serverBaseUrl: string;
  authUrl: string;
  authServerUrl: string;
  realm: string;
  realmDisplayName?: string;
  clientId: string;
  resourceUrl: string;
  logo: string;
  logoUrl: string;
  darkMode: boolean;
  baseUrl: string;
  locale: string;
  referrerName: string;
  referrerUrl: string;
  scope?: string;
  features: Feature;
};

const DEFAULT_FEATURES: Feature = {
  isRegistrationEmailAsUsername: false,
  isEditUserNameAllowed: true,
  isInternationalizationEnabled: false,
  isLinkedAccountsEnabled: false,
  isMyResourcesEnabled: false,
  isViewOrganizationsEnabled: false,
  deleteAccountAllowed: false,
  updateEmailFeatureEnabled: false,
  updateEmailActionEnabled: false,
  isViewApplicationsEnabled: true,
  isViewGroupsEnabled: false,
  isOid4VciEnabled: false,
};

export function readEnvironment(doc: Document = document): AccountEnvironment {
  const element = doc.getElementById("environment");
  if (!element?.textContent) {
    throw new Error('The account console needs <script id="environment"> from index.ftl.');
  }
  const parsed = JSON.parse(element.textContent) as Partial<AccountEnvironment>;
  return {
    darkMode: true,
    logo: "",
    logoUrl: "",
    referrerName: "",
    referrerUrl: "",
    locale: "en",
    ...parsed,
    // The realm display name is an attribute so FreeMarker's HTML escaping stays valid.
    realmDisplayName:
      doc.querySelector<HTMLMetaElement>('meta[name="archscape-realm"]')?.content || parsed.realm,
    features: { ...DEFAULT_FEATURES, ...parsed.features },
  } as AccountEnvironment;
}
