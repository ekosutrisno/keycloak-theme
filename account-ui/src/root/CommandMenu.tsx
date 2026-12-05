import { ChevronRightIcon, CornerDownLeftIcon, HistoryIcon, SearchIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useEnvironment } from "./KeycloakContext";
import { findPage, navIcon, type NavPage, searchPages, visibleSection } from "./navigation";
import { routePath } from "./paths";

type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pages: NavPage[];
  /** Paths (content.json) visited recently, newest first. */
  recents: string[];
};

type Group = { id: string; heading: string; pages: NavPage[] };

/** Quick search (⌘K): jump to any page by name, recent pages first. */
export function CommandMenu({ open, onOpenChange, pages, recents }: CommandMenuProps) {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  // Start fresh every time it opens.
  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const groups = useMemo<Group[]>(() => {
    if (query.trim()) {
      const found = searchPages(pages, query, (key) => t(key));
      return found.length ? [{ id: "results", heading: t("archscapePages"), pages: found }] : [];
    }
    const recent = recents.flatMap((path) => findPage(pages, path) ?? []);
    const rest = pages.filter((page) => !recent.includes(page));
    return [
      ...(recent.length ? [{ id: "recent", heading: t("archscapeRecent"), pages: recent }] : []),
      ...(rest.length ? [{ id: "all", heading: t("archscapePages"), pages: rest }] : []),
    ];
  }, [pages, recents, query, t]);

  const flat = groups.flatMap((group) => group.pages);
  const activeIndex = Math.min(active, Math.max(flat.length - 1, 0));
  const optionId = (index: number) => `${listId}-option-${index}`;

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  const go = (page: NavPage | undefined) => {
    if (!page) return;
    onOpenChange(false);
    void navigate(routePath(environment, page.path));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!flat.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((activeIndex - 1 + flat.length) % flat.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(flat.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(flat[activeIndex]);
    }
  };

  let index = -1;
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed top-[12dvh] left-1/2 z-50 flex max-h-[min(32rem,76dvh)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          aria-describedby={undefined}
          data-testid="command-menu"
        >
          <DialogPrimitive.Title className="sr-only">
            {t("archscapeQuickSearch")}
          </DialogPrimitive.Title>
          <div className="flex items-center gap-2 border-b px-4">
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={t("archscapeQuickSearchPlaceholder")}
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={flat.length ? optionId(activeIndex) : undefined}
              aria-label={t("archscapeQuickSearch")}
              data-testid="command-input"
            />
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
              Esc
            </kbd>
          </div>

          <div ref={listRef} id={listId} role="listbox" className="flex-1 overflow-y-auto p-2">
            {flat.length === 0 && (
              <p className="px-3 py-10 text-center text-sm text-muted-foreground" role="status">
                {t("archscapeNoResults", { query })}
              </p>
            )}
            {groups.map((group) => (
              <div
                key={group.id}
                role="group"
                aria-label={group.heading}
                className="mb-1 last:mb-0"
              >
                <div
                  className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground"
                  aria-hidden="true"
                >
                  {group.heading}
                </div>
                {group.pages.map((page) => {
                  index += 1;
                  const current = index;
                  const selected = current === activeIndex;
                  const Icon = group.id === "recent" ? HistoryIcon : navIcon(page);
                  const section = visibleSection(page);
                  return (
                    <div
                      key={`${group.id}-${page.path}`}
                      id={optionId(current)}
                      role="option"
                      aria-selected={selected}
                      data-index={current}
                      onMouseMove={() => setActive(current)}
                      onClick={() => go(page)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm",
                        selected && "bg-accent text-accent-foreground",
                      )}
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-card text-muted-foreground">
                        <Icon className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-1 items-center gap-1.5">
                        {section && (
                          <>
                            <span className="truncate text-muted-foreground">{t(section)}</span>
                            <ChevronRightIcon
                              className="size-3.5 shrink-0 text-muted-foreground/70 rtl:rotate-180"
                              aria-hidden="true"
                            />
                          </>
                        )}
                        <span className="truncate font-medium">{t(page.label)}</span>
                      </span>
                      {selected && (
                        <CornerDownLeftIcon
                          className="size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
