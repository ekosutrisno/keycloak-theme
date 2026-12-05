import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Archscape's Input: a light outline, 10px corners and a faint shadow; a grey focus border with
 * a 3px soft ring; invalid fields keep a red ring. Read-only fields keep a muted fill.
 */
const inputClasses =
  "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted read-only:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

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
