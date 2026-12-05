import { type ComponentProps, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Names each body cell after its column heading (data-label), and marks the row's title
 * cell (the first named column, data-primary) and its action cells (unnamed ones after the
 * title, data-trailing). The stacked layout shows them as a card.
 */
function labelCells(table: HTMLTableElement, titleColumn?: number) {
  const headings = [...(table.tHead?.rows[0]?.cells ?? [])].map(
    (th) => th.textContent?.trim() ?? "",
  );
  const primary = titleColumn ?? headings.findIndex(Boolean);
  for (const body of table.tBodies) {
    for (const row of body.rows) {
      for (const cell of row.cells) {
        const label = cell.colSpan === 1 ? headings[cell.cellIndex] : "";
        const isPrimary = cell.colSpan === 1 && cell.cellIndex === primary;
        if (label && !isPrimary) cell.dataset.label = label;
        else delete cell.dataset.label;
        if (isPrimary) cell.dataset.primary = "";
        else delete cell.dataset.primary;
        // An unnamed cell after the title holds the row's actions: the card's last line.
        const trailing = !label && !isPrimary && cell.colSpan === 1 && cell.cellIndex > primary;
        if (trailing) cell.dataset.trailing = "";
        else delete cell.dataset.trailing;
      }
    }
  }
}

/**
 * shadcn/ui's Table. When its container is narrower than `stackBelow` (px), each row is
 * drawn as a card instead (see index.css): the title (with an expand toggle before it) on
 * the first line, one "heading  value" line per column, then the actions. So a table never
 * scrolls sideways on a phone.
 */
function Table({
  className,
  stackBelow = 512,
  titleColumn,
  ...props
}: ComponentProps<"table"> & {
  stackBelow?: number;
  /** The column that titles each card (default: the first one with a heading). */
  titleColumn?: number;
}) {
  const ref = useRef<HTMLTableElement>(null);

  useLayoutEffect(() => {
    const table = ref.current;
    const container = table?.parentElement;
    if (!table || !container) return;
    labelCells(table, titleColumn);
    const stack = () => {
      table.toggleAttribute("data-stacked", container.clientWidth < stackBelow);
    };
    stack();
    // Rows come and go (loading, paging, expanding), and the container changes width.
    const rows = new MutationObserver(() => labelCells(table, titleColumn));
    rows.observe(table, { childList: true, subtree: true });
    const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(stack);
    size?.observe(container);
    return () => {
      rows.disconnect();
      size?.disconnect();
    };
  }, [stackBelow, titleColumn]);

  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-muted/40 [&_tr]:border-b", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("border-b transition-colors data-[state=selected]:bg-muted", className)}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-3 text-start first:ps-4 last:pe-4 align-middle font-medium whitespace-nowrap text-muted-foreground [&:has([role=checkbox])]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-3 align-middle first:ps-4 last:pe-4 [&:has([role=checkbox])]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
