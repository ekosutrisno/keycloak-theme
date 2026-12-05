import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createInstance } from "i18next";
import type Keycloak from "keycloak-js";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { AccountEnvironment } from "@/environment";
import { KeycloakProvider } from "@/root/KeycloakContext";
import { CREDENTIAL_COLUMNS } from "@/components/page/skeletons";
import VerifiableCredentials, {
  walletOfferAction,
} from "@/verifiable-credentials/VerifiableCredentials";

const toastError = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { error: toastError, success: vi.fn(), warning: vi.fn() } }));
vi.mock("@/api/methods", () => ({
  getVerifiableCredentials: () =>
    Promise.resolve([
      { credentialScopeName: "employee-id", credentialConfigurationId: "employee-cfg" },
    ]),
  deleteVerifiableCredential: vi.fn(),
}));

const i18n = createInstance({
  lng: "en",
  resources: {
    en: {
      translation: {
        issueToWallet: "Issue to wallet",
        credentialIssuanceError: "Failed to request credential issuance",
        archscapeLoading: "Loading",
        viewIssuedCredentials: "View issued credentials",
        doRevoke: "Revoke",
      },
    },
  },
  interpolation: { escapeValue: false },
});
void i18n.use(initReactI18next).init();

const environment = {
  realm: "demo",
  locale: "en",
  resourceUrl: "http://kc/resources",
  features: {},
} as unknown as AccountEnvironment;

function renderPage(login: Keycloak["login"], roles: string[] = []) {
  const keycloak = {
    login,
    tokenParsed: { resource_access: { account: { roles } } },
  } as unknown as Keycloak;
  return render(
    <I18nextProvider i18n={i18n}>
      <KeycloakProvider environment={environment} keycloak={keycloak}>
        <VerifiableCredentials />
      </KeycloakProvider>
    </I18nextProvider>,
  );
}

afterEach(() => {
  cleanup();
  toastError.mockReset();
});

describe("walletOfferAction", () => {
  it("encodes the credential configuration as Keycloak's console does", () => {
    const action = walletOfferAction({ credentialConfigurationId: "employee-cfg" });
    expect(action.startsWith("verifiable_credential_offer:")).toBe(true);
    const config = JSON.parse(atob(action.slice("verifiable_credential_offer:".length)));
    expect(config).toEqual({ credentialConfigurationId: "employee-cfg", preAuthorized: false });
  });
});

describe("Issue to wallet", () => {
  it("starts the wallet offer for the chosen credential", async () => {
    const login = vi.fn(() => Promise.resolve());
    renderPage(login);
    await userEvent.click(await screen.findByRole("button", { name: /Issue to wallet/ }));
    expect(login).toHaveBeenCalledWith({
      action: walletOfferAction({ credentialConfigurationId: "employee-cfg" }),
    });
    expect(toastError).not.toHaveBeenCalled();
  });

  it("shows Keycloak's error when the request fails", async () => {
    const login = vi.fn(() => Promise.reject(new Error("network down")));
    renderPage(login);
    await userEvent.click(await screen.findByRole("button", { name: /Issue to wallet/ }));
    await vi.waitFor(() => expect(toastError).toHaveBeenCalledOnce());
    expect(toastError.mock.calls[0][0]).toBe("Failed to request credential issuance");
  });
});

describe("credential row", () => {
  it("keeps one button on the row and the rest in its menu", async () => {
    renderPage(vi.fn(), ["manage-account"]);
    await screen.findByRole("button", { name: /Issue to wallet/ });
    expect(screen.queryByRole("button", { name: "Revoke" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "View issued credentials, Revoke" }));
    const items = screen.getAllByRole("menuitem").map((item) => item.textContent);
    expect(items).toEqual(["View issued credentials", "Revoke"]);
  });

  it("lays out its columns as the skeleton does", async () => {
    renderPage(vi.fn());
    await screen.findByRole("button", { name: /Issue to wallet/ });
    expect(screen.getByRole("table").className).toContain("table-fixed");
    const heads = screen.getAllByRole("columnheader", { hidden: true });
    CREDENTIAL_COLUMNS.forEach((width, index) => {
      if (width) expect(heads[index].className).toContain(width);
    });
  });
});
