// Shapes of the Account REST API, as in Keycloak's account-ui (js/apps/account-ui/src/api).

export interface ClientRepresentation {
  clientId: string;
  clientName: string;
  description: string;
  userConsentRequired: boolean;
  inUse: boolean;
  offlineAccess: boolean;
  rootUrl: string;
  baseUrl: string;
  effectiveUrl: string;
  consent?: ConsentRepresentation;
  logoUri: string;
  policyUri: string;
  tosUri: string;
}

export interface ConsentRepresentation {
  grantedScopes: ConsentScopeRepresentation[];
  createdDate: number;
  lastUpdatedDate: number;
}

export interface ConsentScopeRepresentation {
  id: string;
  name: string;
  displayText: string;
}

export interface CredentialMetadataRepresentationMessage {
  key: string;
  parameters?: string[];
}

export interface CredentialMetadataRepresentation {
  infoMessage?: CredentialMetadataRepresentationMessage;
  infoProperties?: CredentialMetadataRepresentationMessage[];
  warningMessageTitle?: CredentialMetadataRepresentationMessage;
  warningMessageDescription?: CredentialMetadataRepresentationMessage;
  credential: CredentialRepresentation;
  iconLight?: string;
  iconDark?: string;
}

export interface CredentialRepresentation {
  id: string;
  type: string;
  userLabel: string;
  createdDate: number;
}

export interface CredentialContainer {
  type: string;
  category: string;
  displayName: string;
  helptext: string;
  iconCssClass: string;
  createAction: string;
  updateAction: string;
  removeable: boolean;
  userCredentialMetadatas: CredentialMetadataRepresentation[];
}

export interface DeviceRepresentation {
  id: string;
  ipAddress: string;
  os: string;
  osVersion: string;
  browser: string;
  device: string;
  lastAccess: number;
  current: boolean;
  sessions: SessionRepresentation[];
  mobile: boolean;
}

export interface SessionRepresentation {
  id: string;
  ipAddress: string;
  started: number;
  lastAccess: number;
  expires: number;
  clients: ClientRepresentation[];
  browser: string;
  current: boolean;
}

export interface LinkedAccountRepresentation {
  connected: boolean;
  providerAlias: string;
  providerName: string;
  displayName: string;
  linkedUsername: string;
  social: boolean;
}

export interface UserProfileAttributeMetadata {
  name: string;
  displayName: string;
  required: boolean;
  readOnly: boolean;
  group?: string;
  annotations?: Record<string, unknown>;
  validators: Record<string, Record<string, unknown>>;
  multivalued: boolean;
  defaultValue: string;
}

export interface UserProfileAttributeGroupMetadata {
  name?: string;
  displayHeader?: string;
  displayDescription?: string;
  annotations?: Record<string, unknown>;
}

export interface UserProfileMetadata {
  attributes: UserProfileAttributeMetadata[];
  groups?: UserProfileAttributeGroupMetadata[];
}

export interface UserRepresentation {
  id?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  emailVerified?: boolean;
  attributes?: Record<string, string | string[]>;
  userProfileMetadata?: UserProfileMetadata;
}

export interface Client {
  baseUrl: string;
  clientId: string;
  name?: string;
}

export interface Scope {
  name: string;
  displayName?: string;
}

export interface Resource {
  _id: string;
  name: string;
  client: Client;
  scopes: Scope[];
  uris: string[];
  shareRequests?: Permission[];
}

export interface Permission {
  email?: string;
  firstName?: string;
  lastName?: string;
  /** The API returns scope names here, although the type says Scope. */
  scopes: Scope[] | string[];
  username: string;
}

export interface Group {
  id?: string;
  name: string;
  path: string;
}

export interface OrganizationDomain {
  name: string;
  verified?: boolean;
}

export interface OrganizationRepresentation {
  id?: string;
  name?: string;
  alias?: string;
  description?: string;
  enabled?: boolean;
  domains?: (OrganizationDomain | string)[];
}

/** OID4VCI credential offered to the user (Keycloak 26.6+). */
export interface UserVerifiableCredentialRepresentation {
  credentialScopeName?: string;
  credentialConfigurationId?: string;
  revision?: string;
  createdDate?: number;
  updatedDate?: number;
  userAttributes?: Record<string, string[]>;
}

/** A verifiable credential already issued to a wallet. */
export interface IssuedUserVerifiableCredentialRepresentation {
  id?: string;
  credentialType?: string;
  revision?: string;
  clientId?: string;
  clientName?: string;
  clientBaseUrl?: string;
  issuedAt?: number;
  expiresAt?: number;
}
