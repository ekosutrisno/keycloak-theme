import { ChevronDownIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Scope } from "@/api/representations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ScopeSelectProps = {
  id: string;
  scopes: Scope[];
  value: string[];
  onChange: (value: string[]) => void;
  "aria-labelledby"?: string;
};

/** Pick several permission scopes (PatternFly's typeahead multi-select). */
export function ScopeSelect({ id, scopes, value, onChange, ...aria }: ScopeSelectProps) {
  const { t } = useTranslation();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className="h-auto min-h-9 w-full justify-between border-input font-normal"
          {...aria}
        >
          <span className="flex flex-wrap gap-1">
            {value.length === 0 && <span className="text-muted-foreground">{t("selectOne")}</span>}
            {value.map((name) => (
              <Badge key={name} variant="secondary" size="sm">
                {scopeLabel(scopes.find((s) => s.name === name) ?? name)}
              </Badge>
            ))}
          </span>
          <ChevronDownIcon className="opacity-50" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
        {scopes.map((scope) => (
          <DropdownMenuCheckboxItem
            key={scope.name}
            checked={value.includes(scope.name)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) =>
              onChange(checked ? [...value, scope.name] : value.filter((v) => v !== scope.name))
            }
          >
            {scopeLabel(scope)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const scopeNames = (scopes: Scope[] | string[]) =>
  scopes.map((scope) => (typeof scope === "string" ? scope : scope.name));

/**
 * How a scope is shown: the admin's display name as written, otherwise the raw name with
 * its first letter capitalised ("view" → "View"). Only the label changes, never the value.
 */
export function scopeLabel(scope: Pick<Scope, "name" | "displayName"> | string) {
  const { name, displayName } =
    typeof scope === "string" ? { name: scope, displayName: "" } : scope;
  if (displayName) return displayName;
  const [first = "", ...rest] = Array.from(name); // by code point, safe for any script
  return first.toLocaleUpperCase() + rest.join("");
}
