import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Archscape's badge: the `kc-badge` classes shared with the login pages
 * (archscape/common/resources/css/badge.css), one Tailwind colour per meaning, tuned for light
 * and dark. shadcn's variant names still work: default is brand, secondary and outline are
 * neutral, destructive is danger.
 */
const badgeVariants = cva("kc-badge w-fit [&>svg]:pointer-events-none", {
  variants: {
    variant: {
      neutral: "",
      secondary: "",
      outline: "",
      brand: "kc-badge-brand",
      default: "kc-badge-brand",
      info: "kc-badge-info",
      success: "kc-badge-success",
      warning: "kc-badge-warning",
      danger: "kc-badge-danger",
      destructive: "kc-badge-danger",
      violet: "kc-badge-violet",
    },
    size: {
      default: "",
      sm: "kc-badge-sm",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Badge({
  className,
  variant,
  size,
  dot,
  live,
  children,
  ...props
}: ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** A status, not a tag: the node (a dot with a halo) in front of the text. */
    dot?: boolean;
    /** The node pulses, for something happening now. */
    live?: boolean;
  }) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), live && "kc-badge-live", className)}
      {...props}
    >
      {(dot || live) && <span className="kc-badge-node" aria-hidden="true" />}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
