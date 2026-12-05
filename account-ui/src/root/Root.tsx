import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  type RouteObject,
  RouterProvider,
  useLocation,
} from "react-router-dom";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { fetchContentJson, isVisible, type MenuItem } from "@/content/fetchContent";
import type { Feature } from "@/environment";
import { ContentRoute, preloadPages, routes } from "@/routes";
import { usePromise } from "@/utils/usePromise";
import { RouteErrorPage } from "./ErrorPage";
import { Header } from "./Header";
import { useEnvironment } from "./KeycloakContext";
import { cn } from "@/lib/utils";
import { CommandMenu } from "./CommandMenu";
import { GenericPageSkeleton } from "@/components/page/skeletons";
import { LoadingScreen } from "./LoadingScreen";
import { breadcrumb, findPage, listPages, relativePath } from "./navigation";
import { basePath } from "./paths";
import {
  isQuickSearchShortcut,
  readRecents,
  readSidebarCollapsed,
  recordRecent,
  writeSidebarCollapsed,
} from "./preferences";
import { Sidebar } from "./Sidebar";

/** content.json items become routes; hidden features and custom modules are left out. */
function mapRoutes(items: MenuItem[], features: Feature): RouteObject[] {
  return items.flatMap((item): RouteObject[] => {
    if (!isVisible(item, features)) return [];
    if ("children" in item) return mapRoutes(item.children, features);
    if (item.modulePath) return [];
    const route = routes.find((r) => r.path === (item.id ?? item.path));
    return route ? [{ path: item.path, element: route.element }] : [];
  });
}

function CatchAllRedirect() {
  const { t } = useTranslation();
  useEffect(() => {
    toast.warning(t("pageNotFound"));
  }, [t]);
  return <Navigate to=".." replace />;
}

function Layout({ items }: { items: MenuItem[] }) {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => readSidebarCollapsed());
  const [recents, setRecents] = useState(() => readRecents());

  const pages = useMemo(
    () => listPages(items, environment.features),
    [items, environment.features],
  );
  const current = findPage(pages, relativePath(basePath(environment), pathname));

  // Fetch every page's code once the console is idle, so later page switches don't wait.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    idle(() => preloadPages());
  }, []);

  // Remember visited pages for the quick search's "Recent" group.
  useEffect(() => {
    if (current) setRecents(recordRecent(current.path));
  }, [current]);

  // ⌘K / Ctrl+K (or "/") opens the quick search from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isQuickSearchShortcut(event)) return;
      event.preventDefault();
      setNavOpen(false);
      setSearchOpen((open) => !open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      writeSidebarCollapsed(!value);
      return !value;
    });
  }, []);

  const openSearch = useCallback(() => {
    setNavOpen(false);
    setSearchOpen(true);
  }, []);

  return (
    // A centred, framed shell (not full width): sidebar and content share one 76rem column.
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[76rem] bg-sidebar min-[76rem]:border-x min-[76rem]:border-sidebar-border"
      data-testid="app-shell"
    >
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-e border-sidebar-border bg-sidebar transition-[width] duration-200 lg:block",
          collapsed ? "w-14" : "w-56",
        )}
        data-testid="sidebar"
      >
        <Sidebar
          items={items}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          onOpenSearch={openSearch}
        />
      </aside>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent className="w-64 bg-sidebar p-0" aria-describedby={undefined}>
          <SheetTitle className="sr-only">{t("archscapeNavigation")}</SheetTitle>
          <Sidebar items={items} onOpenSearch={openSearch} onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>
      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} pages={pages} recents={recents} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenNav={() => setNavOpen(true)}
          onOpenSearch={openSearch}
          trail={breadcrumb(current)}
        />
        <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense fallback={<GenericPageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="border-t border-sidebar-border px-4 py-3.5 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {environment.realmDisplayName}
        </footer>
      </div>
      <Toaster position="top-center" closeButton />
    </div>
  );
}

export function Root() {
  const context = useEnvironment();
  const [items, setItems] = useState<MenuItem[]>();
  usePromise((signal) => fetchContentJson({ signal, context }), setItems);

  const router = useMemo(() => {
    if (!items) return undefined;
    return createBrowserRouter([
      {
        path: basePath(context.environment),
        element: <Layout items={items} />,
        errorElement: <RouteErrorPage />,
        children: [
          ...mapRoutes(items, context.environment.features),
          ContentRoute,
          { path: "*", element: <CatchAllRedirect /> },
        ],
      },
    ]);
  }, [items, context.environment]);

  if (!router) return <LoadingScreen />;
  return <RouterProvider router={router} />;
}
