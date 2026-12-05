import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** shadcn/ui's Skeleton: a pulsing block standing in for content that is still loading. */
function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-foreground/[0.07] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A skeleton for one line of text: a box as tall as the line, holding a bar the height of
 * the letters, so the placeholder takes exactly the room the text will.
 */
function SkeletonText({
  className,
  line = "h-5",
  bar = "h-3",
}: {
  className?: string;
  /** The line's height (the text's line-height), e.g. h-5 for text-sm. */
  line?: string;
  /** The bar's height, about the letters' x-height. */
  bar?: string;
}) {
  return (
    // Spans, so it can stand in for text inside a heading, a label or a table cell.
    <span aria-hidden="true" className={cn("flex items-center", line)}>
      <span
        data-slot="skeleton"
        className={cn(
          "block w-full animate-pulse rounded bg-foreground/[0.07] motion-reduce:animate-none",
          bar,
          className,
        )}
      />
    </span>
  );
}

export { Skeleton, SkeletonText };
