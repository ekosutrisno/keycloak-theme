import type * as React from "react";
import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = Omit<React.ComponentProps<"section">, "title"> &
  PropsWithChildren<{
    title?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    id?: string;
    className?: string;
    /** Heading level for the title; pages use <h2>, nested blocks <h3>. */
    level?: 2 | 3;
  }>;

/** A bordered card that groups related rows, in place of PatternFly's DataList. */
export function Section({
  title,
  description,
  actions,
  id,
  className,
  level = 2,
  children,
  ...props
}: SectionProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section
      aria-labelledby={title && id ? `${id}-title` : undefined}
      className={cn("rounded-xl border bg-card text-card-foreground shadow-xs", className)}
      {...props}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
          <div className="flex min-w-0 flex-col gap-1">
            {title && (
              <Heading
                id={id ? `${id}-title` : undefined}
                className={cn("font-semibold", level === 2 ? "text-base" : "text-sm")}
              >
                {title}
              </Heading>
            )}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** One row inside a Section. */
export function SectionRow({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-5 py-4 last:border-b-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** The "nothing here" row. */
export function EmptyRow({ message, ...props }: { message: string } & React.ComponentProps<"div">) {
  return (
    <div className="px-5 py-8 text-center text-sm text-muted-foreground" {...props}>
      {message}
    </div>
  );
}
