import { Suspense, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  type RouteObject,
  RouterProvider,
} from "react-router-dom";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { fetchContentJson, isVisible, type MenuItem } from "@/content/fetchContent";
import type { Feature } from "@/environment";
import { ContentRoute, routes } from "@/routes";
import { usePromise } from "@/utils/usePromise";
import { RouteErrorPage } from "./ErrorPage";
import { Header } from "./Header";
import { useEnvironment } from "./KeycloakContext";
import { LoadingScreen, Spinner } from "./LoadingScreen";
import { PageNav } from "./PageNav";
import { basePath } from "./paths";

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
  const [navOpen, setNavOpen] = useState(false);
  return (
    <div className="flex min-h-dvh flex-col">
      <Header onOpenNav={() => setNavOpen(true)} />
      <div className="flex flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-e bg-card px-3 py-4 lg:block">
          <PageNav items={items} />
        </aside>
        <Sheet open={navOpen} onOpenChange={setNavOpen}>
          <SheetContent className="px-3 pt-14 pb-4" aria-describedby={undefined}>
            <SheetTitle className="sr-only">{t("securaNavigation")}</SheetTitle>
            <PageNav items={items} onNavigate={() => setNavOpen(false)} />
          </SheetContent>
        </Sheet>
        <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <Toaster position="top-center" richColors closeButton />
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
