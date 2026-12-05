import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createInstance } from "i18next";
import type Keycloak from "keycloak-js";
import { useState } from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { MenuItem } from "@/content/fetchContent";
import type { AccountEnvironment, Feature } from "@/environment";
import { CommandMenu } from "@/root/CommandMenu";
import { Header } from "@/root/Header";
import { KeycloakProvider } from "@/root/KeycloakContext";
import { listPages } from "@/root/navigation";
import { Sidebar } from "@/root/Sidebar";
import content from "../../public/content.json";

const i18n = createInstance({
  lng: "en",
  resources: {
    en: {
      translation: {
        personalInfo: "Personal info",
        accountSecurity: "Account security",
        signingIn: "Signing in",
        deviceActivity: "Device activity",
        linkedAccounts: "Linked accounts",
        applications: "Applications",
        groups: "Groups",
        organizations: "Organizations",
        resources: "Resources",
        verifiableCredentials: "Verifiable credentials",
        archscapeManage: "Manage",
        archscapeNavigation: "Navigation",
        archscapeQuickSearch: "Quick search",
        archscapeQuickSearchPlaceholder: "Quick search...",
        archscapePages: "Pages",
        archscapeRecent: "Recent",
        archscapeNoResults: "No pages found",
        archscapeCollapseSidebar: "Collapse sidebar",
        archscapeExpandSidebar: "Expand sidebar",
        archscapeBreadcrumb: "Breadcrumb",
        archscapeAccountMenu: "Account menu",
        archscapeOpenNavigation: "Open navigation",
        archscapeDarkMode: "Dark mode",
      },
    },
  },
  interpolation: { escapeValue: false },
});
void i18n.use(initReactI18next).init();

const features = {
  isLinkedAccountsEnabled: true,
  isViewApplicationsEnabled: true,
  isViewGroupsEnabled: true,
  isViewOrganizationsEnabled: false,
  isMyResourcesEnabled: false,
  isOid4VciEnabled: false,
} as Feature;

const environment = {
  serverBaseUrl: "http://kc",
  authUrl: "http://kc",
  authServerUrl: "http://kc",
  realm: "demo",
  realmDisplayName: "Demo Realm",
  clientId: "account-console",
  resourceUrl: "http://kc/resources/x/account/archscape",
  logo: "",
  logoUrl: "",
  darkMode: true,
  baseUrl: "http://kc/realms/demo/account/",
  locale: "en",
  referrerName: "",
  referrerUrl: "",
  features,
} as AccountEnvironment;

const keycloak = {
  idTokenParsed: { given_name: "Ada", family_name: "Lovelace", email: "ada@example.com" },
  logout: () => Promise.resolve(),
} as unknown as Keycloak;

const BASE = "/realms/demo/account";
const menu = content as MenuItem[];

function Where() {
  return <output data-testid="location">{useLocation().pathname}</output>;
}

function renderWith(ui: React.ReactNode, path = `${BASE}/`) {
  return render(
    <I18nextProvider i18n={i18n}>
      <KeycloakProvider environment={environment} keycloak={keycloak}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              path="*"
              element={
                <>
                  {ui}
                  <Where />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </KeycloakProvider>
    </I18nextProvider>,
  );
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("Sidebar", () => {
  it("shows grouped, feature-filtered links and marks the current page", () => {
    renderWith(<Sidebar items={menu} onOpenSearch={() => {}} />, `${BASE}/groups`);
    const nav = screen.getByRole("navigation", { name: "Navigation" });
    expect(within(nav).getByRole("heading", { name: "Account security" })).toBeTruthy();
    expect(within(nav).getByRole("heading", { name: "Manage" })).toBeTruthy();
    expect(within(nav).queryByText("Organizations")).toBeNull();
    expect(within(nav).queryByText("Resources")).toBeNull();
    expect(screen.getByRole("link", { name: "Groups" }).getAttribute("aria-current")).toBe("page");
    expect(
      screen.getByRole("link", { name: "Signing in" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(screen.getByText("Demo Realm")).toBeTruthy();
  });

  it("collapses to labelled icons and reports the toggle", async () => {
    let toggled = 0;
    renderWith(
      <Sidebar
        items={menu}
        collapsed
        onToggleCollapsed={() => toggled++}
        onOpenSearch={() => {}}
      />,
    );
    // Labels move to aria-label/title, headings to separators.
    expect(screen.getByRole("link", { name: "Signing in" }).getAttribute("title")).toBe(
      "Signing in",
    );
    expect(screen.queryByRole("heading", { name: "Account security" })).toBeNull();
    const toggle = screen.getByTestId("sidebar-toggle");
    expect(toggle.getAttribute("aria-label")).toBe("Expand sidebar");
    await userEvent.click(toggle);
    expect(toggled).toBe(1);
  });

  it("navigates and calls onNavigate", async () => {
    let navigated = 0;
    renderWith(<Sidebar items={menu} onOpenSearch={() => {}} onNavigate={() => navigated++} />);
    await userEvent.click(screen.getByRole("link", { name: "Device activity" }));
    expect(screen.getByTestId("location").textContent).toBe(
      `${BASE}/account-security/device-activity`,
    );
    expect(navigated).toBe(1);
  });

  it("opens the quick search from its button", async () => {
    let opened = 0;
    renderWith(<Sidebar items={menu} onOpenSearch={() => opened++} />);
    await userEvent.click(screen.getByTestId("quick-search"));
    expect(opened).toBe(1);
  });
});

function Palette({ recents = [] as string[] }) {
  const [open, setOpen] = useState(true);
  return (
    <CommandMenu
      open={open}
      onOpenChange={setOpen}
      pages={listPages(menu, features)}
      recents={recents}
    />
  );
}

describe("CommandMenu", () => {
  it("lists recent pages first, then the rest", () => {
    renderWith(<Palette recents={["groups", "missing-page"]} />);
    const groups = screen.getAllByRole("group");
    expect(groups.map((g) => g.getAttribute("aria-label"))).toEqual(["Recent", "Pages"]);
    expect(within(groups[0]).getAllByRole("option")).toHaveLength(1);
    expect(within(groups[1]).queryByText("Groups")).toBeNull();
  });

  it("drops the empty 'Pages' group once every page is recent", () => {
    const all = listPages(menu, features).map((page) => page.path);
    renderWith(<Palette recents={all} />);
    expect(screen.getAllByRole("group").map((g) => g.getAttribute("aria-label"))).toEqual([
      "Recent",
    ]);
    expect(screen.getAllByRole("option")).toHaveLength(all.length);
  });

  it("filters as you type and opens the highlighted page with Enter", async () => {
    renderWith(<Palette />);
    const input = screen.getByTestId("command-input");
    await userEvent.type(input, "device");
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0].getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0].id);
    await userEvent.keyboard("{Enter}");
    expect(screen.getByTestId("location").textContent).toBe(
      `${BASE}/account-security/device-activity`,
    );
    expect(screen.queryByTestId("command-menu")).toBeNull();
  });

  it("moves the highlight with the arrow keys, wrapping around", async () => {
    renderWith(<Palette />);
    const input = screen.getByTestId("command-input");
    await userEvent.type(input, "s"); // Signing in, Device activity (section), Linked accounts...
    const count = screen.getAllByRole("option").length;
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getAllByRole("option")[count - 1].getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getAllByRole("option")[0].getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{End}");
    expect(screen.getAllByRole("option")[count - 1].getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{Home}");
    expect(screen.getAllByRole("option")[0].getAttribute("aria-selected")).toBe("true");
  });

  it("says so when nothing matches", async () => {
    renderWith(<Palette />);
    await userEvent.type(screen.getByTestId("command-input"), "zzz");
    expect(screen.getByRole("status").textContent).toBe("No pages found");
    await userEvent.keyboard("{Enter}"); // nothing to open, no crash
    expect(screen.getByTestId("command-menu")).toBeTruthy();
  });

  it("shows a page's group, but not the generic 'Manage' heading", async () => {
    renderWith(<Palette />);
    await userEvent.type(screen.getByTestId("command-input"), "applications");
    const option = screen.getByRole("option", { name: /Applications/ });
    expect(option.textContent).not.toContain("Manage");
    await userEvent.clear(screen.getByTestId("command-input"));
    await userEvent.type(screen.getByTestId("command-input"), "signing");
    expect(screen.getByRole("option", { name: /Signing in/ }).textContent).toContain(
      "Account security",
    );
  });

  it("opens a page on click", async () => {
    renderWith(<Palette />);
    await userEvent.click(screen.getByRole("option", { name: /Applications/ }));
    expect(screen.getByTestId("location").textContent).toBe(`${BASE}/applications`);
  });
});

describe("Header", () => {
  it("shows the page trail and the signed-in user's initials", async () => {
    let searches = 0;
    renderWith(
      <Header
        onOpenNav={() => {}}
        onOpenSearch={() => searches++}
        trail={["accountSecurity", "signingIn"]}
      />,
    );
    const crumbs = within(screen.getByRole("navigation", { name: "Breadcrumb" })).getAllByRole(
      "listitem",
    );
    expect(crumbs.map((li) => li.textContent)).toEqual(["Account security", "Signing in"]);
    expect(crumbs[1].getAttribute("aria-current")).toBe("page");
    expect(screen.getByTestId("options-toggle").textContent).toContain("AL");
    await act(async () => {
      await userEvent.click(screen.getByRole("button", { name: "Quick search" }));
    });
    expect(searches).toBe(1);
  });

  it("renders no trail for unknown pages", () => {
    renderWith(<Header onOpenNav={() => {}} onOpenSearch={() => {}} trail={[]} />);
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).toBeNull();
  });
});
