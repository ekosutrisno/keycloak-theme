import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = Omit<React.ComponentProps<"section">, "title"> &
  PropsWithChildren<{
    title?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    /** A strip under the card: a hint on the left, actions on the right. */
    footer?: ReactNode;
    /** "destructive" gives the inner card a red hairline, for a danger zone. */
    tone?: "default" | "destructive";
    id?: string;
    className?: string;
    /** Heading level for the title; pages use <h2>, nested blocks <h3>. */
    level?: 2 | 3;
  }>;

/**
 * Every page is built from these: a soft outer shell carrying the heading and actions,
 * around a white inner card whose rows are split by borders (Archscape / Cloudflare style).
 */
export function Section({
  title,
  description,
  actions,
  footer,
  tone = "default",
  id,
  className,
  level = 2,
  children,
  ...props
}: SectionProps) {
  const Heading = level === 2 ? "h2" : "h3";
  const destructive = tone === "destructive";
  return (
    <section
      aria-labelledby={title && id ? `${id}-title` : undefined}
      data-slot="section"
      data-tone={tone}
      className={cn("rounded-2xl border bg-muted/70 p-1 text-card-foreground", className)}
      {...props}
    >
      {(title || actions) && (
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-1.5">
          <div className="flex min-w-0 flex-col">
            {title && (
              <Heading
                id={id ? `${id}-title` : undefined}
                className="text-sm font-medium text-foreground"
              >
                {title}
              </Heading>
            )}
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div
        data-slot="section-body"
        className={cn(
          "overflow-hidden rounded-xl border bg-card shadow-card",
          // Red only as a hairline: the shell stays neutral like every other section.
          destructive && "border-destructive/30 dark:border-destructive/40",
        )}
      >
        {children}
      </div>
      {footer && (
        <div
          data-slot="section-footer"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 pt-2 pb-1.5 text-xs text-muted-foreground"
        >
          {footer}
        </div>
      )}
    </section>
  );
}

/** Groups related Sections under one heading (Signing in's categories). */
export function SectionGroup({
  id,
  title,
  children,
}: PropsWithChildren<{ id: string; title: ReactNode }>) {
  return (
    <div className="flex flex-col gap-3" role="group" aria-labelledby={id}>
      <h2 id={id} className="text-base font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </div>
  );
}

/** One row inside a Section. */
export function SectionRow({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-3 last:border-b-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * The leading tile of a row: an icon, an image, a letter or its own children (a brand
 * logo), always the same size.
 */
export function RowIcon({
  icon: Icon,
  src,
  letter,
  className,
  children,
}: {
  icon?: LucideIcon;
  src?: string;
  letter?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="row-icon"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-sm font-semibold text-muted-foreground uppercase",
        className,
      )}
    >
      {children ? (
        children
      ) : src ? (
        <img src={src} alt="" className="size-6 object-contain" />
      ) : Icon ? (
        <Icon className="size-4" />
      ) : (
        letter?.slice(0, 1)
      )}
    </div>
  );
}

/**
 * The end of a row: its badges and buttons. Beside the text on wider screens; on a phone
 * on a line of their own, under the text, so the text keeps the row's full width
 * (Tailwind's max-sm, below 40rem). Anything after it in the row (a disclosure chevron)
 * stays on the first line.
 */
export function RowActions({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="row-actions"
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-2 max-sm:order-last max-sm:basis-full max-sm:ps-12",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** A row's title with an optional line of muted detail under it. */
export function RowText({
  title,
  meta,
  className,
  titleId,
}: {
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
  titleId?: string;
}) {
  return (
    // A 10rem basis: when the row is too narrow, what follows wraps instead of squeezing it.
    <div className={cn("flex min-w-0 flex-[1_1_10rem] flex-col", className)}>
      <span id={titleId} className="truncate text-sm font-medium">
        {title}
      </span>
      {meta && <span className="truncate text-sm text-muted-foreground">{meta}</span>}
    </div>
  );
}

/** The "nothing here" state of a Section: an optional icon, a message and a hint. */
export function EmptyRow({
  message,
  description,
  icon: Icon,
  className,
  ...props
}: {
  message: string;
  description?: ReactNode;
  icon?: LucideIcon;
} & React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn("flex flex-col items-center gap-1 px-4 py-8 text-center", className)}
      {...props}
    >
      {Icon && (
        <div className="mb-2 flex size-9 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </div>
      )}
      <p className={cn("text-sm", description ? "font-medium" : "text-muted-foreground")}>
        {message}
      </p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
