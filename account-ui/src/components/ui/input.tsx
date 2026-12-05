import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** shadcn Input, with Secura's darker outline (3:1 against the card, WCAG 1.4.11). */
const inputClasses =
  "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground read-only:bg-muted md:text-sm dark:bg-input/15 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40";

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputClasses,
        type === "range" && "h-9 border-0 px-0 shadow-none accent-primary dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

export { Input, inputClasses };
