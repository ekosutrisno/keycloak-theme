import {
  LayoutGridIcon,
  BadgeCheckIcon,
  BuildingComplexIcon,
  FileIcon,
  FolderLockIcon,
  KeyRoundIcon,
  LinkIcon,
  type LucideIcon,
  MonitorSmartphoneIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import { isVisible, type MenuItem, type RootMenuItem } from "@/content/fetchContent";
import type { Feature } from "@/environment";

/**
 * The sidebar's model, after Cloudflare's dashboard: flat links with icons, grouped
 * under small section headings. content.json stays the source (as in Keycloak's own
 * console); this file only reshapes it.
 */

/** Heading for leaf items that follow a group (they no longer belong to it visually). */
export const TRAILING_SECTION_LABEL = "archscapeManage";

export type NavSection = {
  /** Stable key for React. */
  id: string;
  /** Message key of the heading; the first block has none. */
  label?: string;
  items: RootMenuItem[];
};

/** A page as the quick search lists it: its label and the section it sits in. */
export type NavPage = RootMenuItem & { section?: string };

const ICONS: Record<string, LucideIcon> = {
  "": UserRoundIcon,
  "account-security/signing-in": KeyRoundIcon,
  "account-security/device-activity": MonitorSmartphoneIcon,
  "account-security/linked-accounts": LinkIcon,
  applications: LayoutGridIcon,
  "verifiable-credentials": BadgeCheckIcon,
  groups: UsersIcon,
  organizations: BuildingComplexIcon,
  resources: FolderLockIcon,
};

/** The icon for a page (custom content.json pages get a generic one). */
export function navIcon(item: Pick<RootMenuItem, "path" | "id">): LucideIcon {
  return ICONS[item.id ?? item.path] ?? ICONS[item.path] ?? FileIcon;
}

/**
 * Splits content.json into sidebar sections:
 * - leading top-level links form an unlabelled block,
 * - every group becomes a labelled section of its (visible) children,
 * - top-level links after a group are collected under TRAILING_SECTION_LABEL.
 * Hidden items and empty sections are left out. Nested groups are flattened.
 */
export function buildNavSections(items: MenuItem[], features: Feature): NavSection[] {
  const sections: NavSection[] = [];
  let run: NavSection | undefined;
  let seenGroup = false;

  for (const item of items) {
    if (!isVisible(item, features)) continue;
    if ("children" in item) {
      run = undefined;
      seenGroup = true;
      const children = flattenLeaves(item.children, features);
      if (children.length) sections.push({ id: item.label, label: item.label, items: children });
      continue;
    }
    if (!run) {
      run = seenGroup
        ? {
            id: `${TRAILING_SECTION_LABEL}-${sections.length}`,
            label: TRAILING_SECTION_LABEL,
            items: [],
          }
        : { id: "root", items: [] };
      sections.push(run);
    }
    run.items.push(item);
  }
  return sections;
}

function flattenLeaves(items: MenuItem[], features: Feature): RootMenuItem[] {
  return items.flatMap((item) => {
    if (!isVisible(item, features)) return [];
    return "children" in item ? flattenLeaves(item.children, features) : [item];
  });
}

/** Every visible page, with the heading of its section, for the quick search. */
export function listPages(items: MenuItem[], features: Feature): NavPage[] {
  return buildNavSections(items, features).flatMap((section) =>
    section.items.map((item) => ({ ...item, section: section.label })),
  );
}

/** The page whose path is `path` (content.json path, without the console's base path). */
export function findPage(pages: NavPage[], path: string): NavPage | undefined {
  const clean = trimSlashes(path);
  return pages.find((page) => trimSlashes(page.path) === clean);
}

/** Strips the console's base path, e.g. "/realms/r/account/groups" -> "groups". */
export function relativePath(basePath: string, pathname: string): string {
  const base = trimSlashes(basePath);
  const path = trimSlashes(pathname);
  if (path === base) return "";
  return path.startsWith(`${base}/`) ? path.slice(base.length + 1) : path;
}

/**
 * The heading worth showing next to a page (breadcrumb, quick search): its group's label,
 * but not the generic TRAILING_SECTION_LABEL, which says nothing about the page.
 */
export function visibleSection(page: NavPage): string | undefined {
  return page.section && page.section !== TRAILING_SECTION_LABEL ? page.section : undefined;
}

/** Breadcrumb labels (message keys) for a page: its section heading, then its own label. */
export function breadcrumb(page: NavPage | undefined): string[] {
  if (!page) return [];
  const section = visibleSection(page);
  return section ? [section, page.label] : [page.label];
}

/** Lower-cased, accent-free text for matching ("Café" -> "cafe"). */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * Pages matching a query, best first: label starts with it, then a word in the label
 * starts with it, then label or section contains it. An empty query returns every page.
 * `translate` turns message keys into the labels the user sees.
 */
export function searchPages(
  pages: NavPage[],
  query: string,
  translate: (key: string) => string,
): NavPage[] {
  const q = normalize(query);
  if (!q) return pages;
  const scored = pages.flatMap((page, index) => {
    const label = normalize(translate(page.label));
    const section = page.section ? normalize(translate(page.section)) : "";
    let score = -1;
    if (label.startsWith(q)) score = 0;
    else if (label.split(/\s+/).some((word) => word.startsWith(q))) score = 1;
    else if (label.includes(q)) score = 2;
    else if (section.includes(q)) score = 3;
    return score < 0 ? [] : [{ page, score, index }];
  });
  return scored.sort((a, b) => a.score - b.score || a.index - b.index).map(({ page }) => page);
}

function trimSlashes(path: string) {
  return path.replace(/^\/+|\/+$/g, "");
}
