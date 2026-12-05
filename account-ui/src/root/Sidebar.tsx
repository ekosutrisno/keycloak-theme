import { PanelLeftCloseIcon, PanelLeftOpenIcon, SearchIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, matchPath, useLocation } from "react-router-dom";
import type { MenuItem } from "@/content/fetchContent";
import { cn } from "@/lib/utils";
import { joinPath } from "@/utils/joinPath";
import { useEnvironment } from "./KeycloakContext";
import { buildNavSections, navIcon } from "./navigation";
import { basePath, routePath } from "./paths";
import { shortcutModifier } from "./preferences";

type SidebarProps = {
  items: MenuItem[];
  /** Icons only (desktop). */
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onOpenSearch: () => void;
  /** Called after a link is followed (closes the mobile sheet). */
  onNavigate?: () => void;
  className?: string;
};

/** The realm's logo and name, linking to the console's home (or the theme's logoUrl). */
export function Brand({ collapsed }: { collapsed?: boolean }) {
  const { environment } = useEnvironment();
  const { t } = useTranslation();
  // Without a theme logo, the Archscape mark: drawn near-black, turned light in dark mode.
  const logo = joinPath(environment.resourceUrl, environment.logo || "mark.svg");
  const logoUrl = environment.logoUrl || "/";
  // As in Keycloak's console, a logoUrl starting with "/" stays inside the console.
  const internal = logoUrl.startsWith("/");
  const className =
    "flex min-w-0 items-center gap-2.5 rounded-md p-1 text-sm font-semibold text-sidebar-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
  const content = (
    <>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-md border bg-card">
        <img src={logo} alt="" className={cn("size-4", !environment.logo && "dark:invert")} />
      </span>
      {!collapsed && <span className="truncate">{environment.realmDisplayName}</span>}
    </>
  );
  return internal ? (
    <Link
      to={joinPath(basePath(environment), logoUrl)}
      className={className}
      aria-label={t("logo")}
    >
      {content}
    </Link>
  ) : (
    <a href={logoUrl} className={className} aria-label={t("logo")}>
      {content}
    </a>
  );
}

const linkClass =
  "group/link flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-sidebar-foreground/80 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

export function Sidebar({
  items,
  collapsed = false,
  onToggleCollapsed,
  onOpenSearch,
  onNavigate,
  className,
}: SidebarProps) {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  const { pathname } = useLocation();
  const sections = useMemo(
    () => buildNavSections(items, environment.features),
    [items, environment.features],
  );
  const modifier = shortcutModifier();

  return (
    <div className={cn("flex h-full flex-col", className)} data-collapsed={collapsed}>
      <div className={cn("flex h-12 shrink-0 items-center px-2.5", collapsed && "justify-center")}>
        <Brand collapsed={collapsed} />
      </div>

      <div className="px-2.5 pb-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-md border bg-card text-sm text-muted-foreground shadow-card transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
            collapsed ? "justify-center px-0" : "px-2.5",
          )}
          aria-label={t("archscapeQuickSearch")}
          aria-keyshortcuts="Meta+K Control+K"
          title={collapsed ? t("archscapeQuickSearch") : undefined}
          data-testid="quick-search"
        >
          <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
          {!collapsed && (
            <>
              <span className="truncate">{t("archscapeQuickSearchPlaceholder")}</span>
              <kbd className="ms-auto rounded border pointer-coarse:hidden bg-muted px-1.5 font-sans text-[0.6875rem] font-medium">
                {modifier}K
              </kbd>
            </>
          )}
        </button>
      </div>

      <nav aria-label={t("archscapeNavigation")} className="flex-1 overflow-y-auto px-2.5 pb-3">
        {sections.map((section, index) => (
          <div key={section.id} className={cn(index > 0 && "mt-3")}>
            {section.label &&
              (collapsed ? (
                // Exactly as tall as the label it replaces (a 16px line and mb-0.5), so the
                // icons stay put when the sidebar collapses or expands.
                <div className="mx-2 mb-0.5 flex h-4 items-center" aria-hidden="true">
                  <div className="h-px w-full bg-border" />
                </div>
              ) : (
                <h2
                  className="mb-0.5 truncate px-2 text-xs font-medium text-muted-foreground"
                  id={`nav-${section.id}`}
                >
                  {t(section.label)}
                </h2>
              ))}
            <ul
              className="flex flex-col gap-0.5"
              aria-labelledby={section.label && !collapsed ? `nav-${section.id}` : undefined}
            >
              {section.items.map((item) => {
                const to = routePath(environment, item.path);
                const active = !!matchPath({ path: to, end: true }, pathname);
                const Icon = navIcon(item);
                const label = t(item.label);
                return (
                  <li key={item.path}>
                    <Link
                      to={to}
                      data-testid={item.path || "personal-info"}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? label : undefined}
                      title={collapsed ? label : undefined}
                      onClick={onNavigate}
                      className={cn(
                        linkClass,
                        collapsed && "justify-center px-0",
                        active &&
                          "bg-sidebar-accent font-medium text-sidebar-foreground hover:bg-sidebar-accent",
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-4 shrink-0 text-muted-foreground group-hover/link:text-sidebar-foreground",
                          active && "text-primary group-hover/link:text-primary",
                        )}
                      />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {onToggleCollapsed && (
        <div
          className={cn(
            "flex shrink-0 border-t border-sidebar-border px-2.5 py-2",
            collapsed && "justify-center",
          )}
        >
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={collapsed ? t("archscapeExpandSidebar") : t("archscapeCollapseSidebar")}
            aria-expanded={!collapsed}
            title={collapsed ? t("archscapeExpandSidebar") : t("archscapeCollapseSidebar")}
            data-testid="sidebar-toggle"
          >
            {collapsed ? (
              <PanelLeftOpenIcon className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            ) : (
              <PanelLeftCloseIcon className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
