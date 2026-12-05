import type { PropsWithChildren, ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldRowProps = PropsWithChildren<{
  /** The label text (and a required marker, if any). */
  label: ReactNode;
  /** id of the control the label points at; leave out with asFieldset. */
  htmlFor?: string;
  /** Help shown under the label, in the left column. */
  hint?: ReactNode;
  /** Set when the control is a group of options: renders a fieldset and a legend. */
  asFieldset?: boolean;
  className?: string;
  "data-testid"?: string;
}>;

const row =
  "grid gap-x-8 gap-y-2 border-b px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]";

/**
 * One settings row inside a Section: the label (and hint) on the left, the control on the
 * right; stacked on narrow screens.
 */
export function FieldRow({
  label,
  htmlFor,
  hint,
  asFieldset,
  className,
  children,
  "data-testid": testId,
}: FieldRowProps) {
  const control = <div className="grid max-w-md min-w-0 content-start gap-2">{children}</div>;
  if (asFieldset) {
    return (
      <fieldset className={cn(row, className)} data-testid={testId}>
        {/* A floated legend is a normal grid item, so it lines up like a label. */}
        <legend className="float-start flex flex-col gap-1 pt-2 text-sm font-medium">
          <span className="flex items-center gap-1">{label}</span>
          {hint}
        </legend>
        {control}
      </fieldset>
    );
  }
  return (
    <div className={cn(row, className)} data-testid={testId}>
      <div className="flex flex-col gap-1 md:pt-2">
        <Label htmlFor={htmlFor} className="gap-1">
          {label}
        </Label>
        {hint}
      </div>
      {control}
    </div>
  );
}
