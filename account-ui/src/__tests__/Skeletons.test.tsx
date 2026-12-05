import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { createInstance } from "i18next";
import type { ReactNode } from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Page } from "@/components/page/Page";
import {
  GroupsLoading,
  PAGE_HEADERS,
  ResourcesTabSkeleton,
  VerifiableCredentialsLoading,
} from "@/components/page/skeletons";
import { clearCachedState, useCachedState } from "@/utils/useCachedState";

const i18n = createInstance({
  lng: "en",
  resources: {
    en: {
      translation: {
        archscapeLoading: "Loading",
        groups: "Groups",
        groupDescriptionLabel: "View groups that you are associated with",
        name: "Name",
        path: "Path",
        directMembership: "Direct membership",
        verifiableCredentials: "Verifiable credentials",
        myVerifiableCredentials: "My verifiable credentials",
        credentialScopeName: "Credential",
        resourceName: "Resource name",
        application: "Application",
        permissions: "Permissions",
        permissionRequests: "Permission requests",
      },
    },
  },
  interpolation: { escapeValue: false },
});
void i18n.use(initReactI18next).init();

const wrap = (ui: ReactNode) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>);

afterEach(() => {
  cleanup();
  clearCachedState();
});

describe("page skeletons", () => {
  it("shows the page's own skeleton under its real heading", () => {
    wrap(<Page title="Groups" loading skeleton={<p>groups skeleton</p>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Groups" })).toBeTruthy();
    const status = screen.getByTestId("page-skeleton");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toContain("groups skeleton");
    expect(status.textContent).toContain("Loading");
  });

  it("uses the same heading as the page, and the table's real column names", () => {
    wrap(<GroupsLoading />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Groups");
    expect(screen.getByText("View groups that you are associated with")).toBeTruthy();
    const columns = screen.getAllByRole("columnheader").map((th) => th.textContent);
    expect(columns).toEqual(["Name", "Path", "Direct membership"]);
    // Placeholder rows, like the table the page draws.
    expect(screen.getAllByRole("row")).toHaveLength(4);
  });

  it("shows section titles that are known before the data", () => {
    wrap(<VerifiableCredentialsLoading />);
    expect(screen.getByText("My verifiable credentials")).toBeTruthy();
    expect(screen.getAllByRole("columnheader")[0].textContent).toBe("Credential");
  });

  it("mirrors each Resources tab's columns", () => {
    wrap(<ResourcesTabSkeleton />);
    expect(screen.getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
      "",
      "Resource name",
      "Application",
      "Permission requests",
      "",
    ]);
    cleanup();
    wrap(<ResourcesTabSkeleton isShared />);
    expect(screen.getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
      "Resource name",
      "Application",
      "Permissions",
    ]);
  });

  it("names a heading and a description for every page", () => {
    for (const [title, description] of Object.values(PAGE_HEADERS)) {
      expect(title).toBeTruthy();
      expect(description).toBeTruthy();
    }
  });
});

describe("useCachedState", () => {
  it("keeps a page's data when it unmounts, so a return visit shows it at once", () => {
    const first = renderHook(() => useCachedState<string[]>("groups:false"));
    expect(first.result.current[0]).toBeUndefined();
    act(() => first.result.current[1](["admins"]));
    expect(first.result.current[0]).toEqual(["admins"]);
    first.unmount();

    const again = renderHook(() => useCachedState<string[]>("groups:false"));
    expect(again.result.current[0]).toEqual(["admins"]);
  });

  it("keeps data under different keys apart", () => {
    const direct = renderHook(() => useCachedState<string[]>("groups:true"));
    act(() => direct.result.current[1](["direct"]));
    const all = renderHook(() => useCachedState<string[]>("groups:false"));
    expect(all.result.current[0]).toBeUndefined();
  });
});
