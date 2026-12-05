import { LoaderCircleIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { GenericPageSkeleton } from "@/components/page/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { readSidebarCollapsed } from "./preferences";

export function Spinner({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" className={cn("flex justify-center py-10 text-muted-foreground", className)}>
      <LoaderCircleIcon className="size-6 animate-spin" aria-hidden="true" />
      <span className="sr-only">{t("archscapeLoading")}</span>
    </div>
  );
}

/**
 * Shown while the console signs in and loads its menu: the app shell's outline (sidebar,
 * top bar, a page), in the same places and sizes as the real one, so it doesn't jump in.
 */
export function LoadingScreen() {
  const collapsed = readSidebarCollapsed();
  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[76rem] bg-sidebar min-[76rem]:border-x min-[76rem]:border-sidebar-border"
      data-testid="loading-screen"
    >
      <aside
        aria-hidden="true"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-e border-sidebar-border bg-sidebar lg:flex",
          collapsed ? "w-14" : "w-56",
        )}
      >
        <div className={cn("flex h-12 items-center gap-2.5 px-3.5", collapsed && "justify-center")}>
          <Skeleton className="size-6 rounded-md" />
          {!collapsed && <Skeleton className="h-3.5 w-24 rounded" />}
        </div>
        <div className="px-2.5 pb-2">
          <Skeleton className="h-8 w-full" />
        </div>
        <div className="flex flex-col gap-0.5 px-2.5">
          {Array.from({ length: 9 }, (_, index) => (
            <div
              key={index}
              className={cn("flex h-8 items-center gap-2 px-2", index === 1 && "mt-6")}
            >
              <Skeleton className="size-4 shrink-0 rounded" />
              {!collapsed && <Skeleton className="h-3 w-28 rounded" />}
            </div>
          ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="flex h-12 shrink-0 items-center gap-2 border-b border-sidebar-border px-3 sm:px-4"
        >
          <Skeleton className="h-3.5 w-28 rounded" />
          <Skeleton className="ms-auto size-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full md:w-32" />
        </div>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <GenericPageSkeleton />
        </main>
        <div
          aria-hidden="true"
          className="flex justify-center border-t border-sidebar-border px-4 py-3.5"
        >
          <Skeleton className="h-4 w-32 rounded" />
        </div>
      </div>
    </div>
  );
}
