import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createInstance } from "i18next";
import type Keycloak from "keycloak-js";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { AccountEnvironment } from "@/environment";
import { KeycloakProvider } from "@/root/KeycloakContext";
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

function renderPage(login: Keycloak["login"]) {
  const keycloak = { login, tokenParsed: {} } as unknown as Keycloak;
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
