import {
  BuildingComplexIcon,
  FileIcon,
  BadgeCheckIcon,
  KeyRoundIcon,
  LinkIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import { describe, expect, it } from "vite-plus/test";
import type { MenuItem } from "@/content/fetchContent";
import type { Feature } from "@/environment";
import {
  breadcrumb,
  buildNavSections,
  findPage,
  listPages,
  navIcon,
  normalize,
  relativePath,
  searchPages,
  TRAILING_SECTION_LABEL,
  visibleSection,
} from "@/root/navigation";
import content from "../../public/content.json";

// Every feature on, unless overridden.
const features = (overrides: Partial<Feature> = {}) =>
  new Proxy(overrides, {
    get: (target, key) => (key in target ? target[key as keyof Feature] : true),
  }) as Feature;
const menu = content as MenuItem[];

const labels: Record<string, string> = {
  personalInfo: "Personal info",
  accountSecurity: "Account security",
  signingIn: "Signing in",
  deviceActivity: "Device activity",
  linkedAccounts: "Linked accounts",
  applications: "Applications",
  verifiableCredentials: "Verifiable credentials",
  groups: "Groups",
  organizations: "Organizations",
  resources: "Resources",
  archscapeManage: "Manage",
  café: "Café",
};
const translate = (key: string) => labels[key] ?? key;

describe("buildNavSections", () => {
  it("turns content.json into a leading block, the security group and a 'Manage' block", () => {
    const sections = buildNavSections(menu, features());
    expect(sections.map((s) => [s.label, s.items.map((i) => i.label)])).toEqual([
      [undefined, ["personalInfo"]],
      ["accountSecurity", ["signingIn", "deviceActivity", "linkedAccounts"]],
      [
        TRAILING_SECTION_LABEL,
        ["applications", "verifiableCredentials", "groups", "organizations", "resources"],
      ],
    ]);
  });

  it("leaves out hidden pages and sections that end up empty", () => {
    const items: MenuItem[] = [
      { label: "a", path: "a" },
      {
        label: "group",
        isVisible: "isMyResourcesEnabled",
        children: [{ label: "b", path: "b" }],
      },
      { label: "only", children: [{ label: "c", path: "c", isVisible: "isOid4VciEnabled" }] },
      { label: "d", path: "d", isVisible: "isViewGroupsEnabled" },
    ];
    const sections = buildNavSections(
      items,
      features({
        isMyResourcesEnabled: false,
        isOid4VciEnabled: false,
        isViewGroupsEnabled: false,
      }),
    );
    expect(sections).toEqual([{ id: "root", items: [{ label: "a", path: "a" }] }]);
  });

  it("flattens nested groups and gives each trailing block its own key", () => {
    const items: MenuItem[] = [
      { label: "g1", children: [{ label: "inner", children: [{ label: "x", path: "x" }] }] },
      { label: "y", path: "y" },
      { label: "g2", children: [{ label: "z", path: "z" }] },
      { label: "w", path: "w" },
    ];
    const sections = buildNavSections(items, features());
    expect(sections.map((s) => s.items.map((i) => i.path))).toEqual([["x"], ["y"], ["z"], ["w"]]);
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("pages, lookup and breadcrumb", () => {
  const pages = listPages(menu, features());

  it("lists every visible page with its section", () => {
    expect(pages).toHaveLength(9);
    expect(findPage(pages, "account-security/signing-in")?.section).toBe("accountSecurity");
    expect(findPage(pages, "")?.section).toBeUndefined();
  });

  it("finds pages regardless of surrounding slashes", () => {
    expect(findPage(pages, "/groups/")?.label).toBe("groups");
    expect(findPage(pages, "nope")).toBeUndefined();
  });

  it("strips the console's base path", () => {
    expect(relativePath("/realms/r/account/", "/realms/r/account/groups")).toBe("groups");
    expect(relativePath("/realms/r/account/", "/realms/r/account")).toBe("");
    expect(relativePath("/realms/r/account/", "/realms/r/account/")).toBe("");
    expect(
      relativePath("/realms/r/account", "/realms/r/account/account-security/signing-in/"),
    ).toBe("account-security/signing-in");
    // A path outside the console comes back as it is (without slashes).
    expect(relativePath("/realms/r/account", "/elsewhere/x")).toBe("elsewhere/x");
    // Not fooled by a shared prefix.
    expect(relativePath("/realms/r/account", "/realms/r/accounts")).toBe("realms/r/accounts");
  });

  it("builds a trail from the section and the page, skipping the generic 'Manage'", () => {
    expect(breadcrumb(findPage(pages, "account-security/device-activity"))).toEqual([
      "accountSecurity",
      "deviceActivity",
    ]);
    expect(breadcrumb(findPage(pages, "groups"))).toEqual(["groups"]);
    expect(breadcrumb(findPage(pages, ""))).toEqual(["personalInfo"]);
    expect(breadcrumb(undefined)).toEqual([]);
  });
});

describe("visibleSection", () => {
  it("keeps real group headings and hides the generic 'Manage'", () => {
    expect(visibleSection({ label: "x", path: "x", section: "accountSecurity" })).toBe(
      "accountSecurity",
    );
    expect(
      visibleSection({ label: "x", path: "x", section: TRAILING_SECTION_LABEL }),
    ).toBeUndefined();
    expect(visibleSection({ label: "x", path: "x" })).toBeUndefined();
  });
});

describe("navIcon", () => {
  it("maps known pages and falls back for custom ones", () => {
    expect(navIcon({ path: "" })).toBe(UserRoundIcon);
    expect(navIcon({ path: "custom", id: "account-security/signing-in" })).toBe(KeyRoundIcon);
    expect(navIcon({ path: "my-custom-page" })).toBe(FileIcon);
  });

  it("uses the same icon as the page it opens", () => {
    // Linked accounts' Link/Unlink buttons and the credentials empty state use these too.
    expect(navIcon({ path: "account-security/linked-accounts" })).toBe(LinkIcon);
    expect(navIcon({ path: "verifiable-credentials" })).toBe(BadgeCheckIcon);
    expect(navIcon({ path: "organizations" })).toBe(BuildingComplexIcon);
    expect(navIcon({ path: "groups" })).toBe(UsersIcon);
  });
});

describe("searchPages", () => {
  const pages = listPages(menu, features());

  it("returns every page for an empty query", () => {
    expect(searchPages(pages, "  ", translate)).toBe(pages);
  });

  it("ranks prefix matches before word and substring matches", () => {
    const result = searchPages(pages, "in", translate).map((p) => p.label);
    // "Signing in" has a word starting with "in"; "Linked accounts" only contains it.
    expect(result.indexOf("signingIn")).toBeLessThan(result.indexOf("linkedAccounts"));
    expect(result).not.toContain("groups");
  });

  it("matches the section heading too", () => {
    const result = searchPages(pages, "security", translate).map((p) => p.label);
    expect(result).toEqual(["signingIn", "deviceActivity", "linkedAccounts"]);
  });

  it("ignores case and accents", () => {
    expect(normalize("  CAFÉ ")).toBe("cafe");
    const custom = [{ label: "café", path: "c" }];
    expect(searchPages(custom, "cafe", translate)).toHaveLength(1);
    expect(searchPages(pages, "GROUPS", translate).map((p) => p.label)).toEqual(["groups"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(searchPages(pages, "zzz", translate)).toEqual([]);
  });
});
