import type { PropsWithChildren, ReactNode } from "react";
import { useTranslation } from "react-i18next";

type PageProps = PropsWithChildren<{
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** While true the heading stays and `skeleton` stands in for the content, so nothing jumps. */
  loading?: boolean;
  /** The page's own loading placeholder (see skeletons.tsx); a generic one by default. */
  skeleton?: ReactNode;
}>;

/** A page's heading (the only <h1>), its description, then its content. */
export function Page({ title, description, actions, loading, skeleton, children }: PageProps) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-slot="page">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1
            className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
            data-testid="page-heading"
          >
            {title}
          </h1>
          {description && (
            <p className="max-w-prose text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </header>
      {loading ? (
        // Same gap as the page, so the placeholders sit where the sections will.
        <div
          role="status"
          aria-busy="true"
          data-testid="page-skeleton"
          className="flex flex-col gap-6"
        >
          <span className="sr-only">{t("archscapeLoading")}</span>
          {skeleton ?? <PageSkeleton />}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

/** A card-shaped placeholder with a few rows, matching Section. */
export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="rounded-2xl border bg-muted/70 p-1">
      <div className="px-3.5 py-2.5">
        <div className="h-3 w-28 animate-pulse rounded bg-foreground/10" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-card">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0">
            <div className="size-9 shrink-0 animate-pulse rounded-lg bg-muted" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
