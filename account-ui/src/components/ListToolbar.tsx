import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ListToolbarProps = {
  onFilter: (search: string) => void;
  /** Index of the first item on this page (0-based). */
  first: number;
  /** Items shown on this page. */
  count: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

/** Search box and previous/next paging, in place of PatternFly's Toolbar + Pagination. */
export function ListToolbar({
  onFilter,
  first,
  count,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
}: ListToolbarProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5">
      <form
        role="search"
        className="relative w-full sm:w-72"
        onSubmit={(event) => {
          event.preventDefault();
          onFilter(search);
        }}
      >
        <SearchIcon
          className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          placeholder={t("filterByName")}
          aria-label={t("filterByName")}
          className="ps-8 pe-8 [&::-webkit-search-cancel-button]:hidden"
          onChange={(event) => setSearch(event.target.value)}
        />
        {search && (
          <button
            type="button"
            aria-label={t("archscapeClearSearch")}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground hover:text-foreground"
            onClick={() => {
              setSearch("");
              onFilter("");
            }}
          >
            <XIcon className="size-4" aria-hidden="true" />
          </button>
        )}
      </form>
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <span aria-live="polite" className="me-1 tabular-nums">
          {count > 0 ? `${first + 1} – ${first + count}` : "0"}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("archscapePreviousPage")}
          disabled={!hasPrevious}
          onClick={onPrevious}
        >
          <ChevronLeftIcon className="rtl:rotate-180" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("archscapeNextPage")}
          disabled={!hasNext}
          onClick={onNext}
        >
          <ChevronRightIcon className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
