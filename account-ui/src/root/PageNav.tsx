import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, matchPath, useLocation } from "react-router-dom";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { AccountEnvironment } from "@/environment";
import { cn } from "@/lib/utils";
import { isVisible, type MenuItem } from "@/content/fetchContent";
import { useEnvironment } from "./KeycloakContext";
import { routePath } from "./paths";

function isActive(pathname: string, item: MenuItem, environment: AccountEnvironment): boolean {
  if ("path" in item) {
    return !!matchPath({ path: routePath(environment, item.path), end: true }, pathname);
  }
  return item.children.some((child) => isActive(pathname, child, environment));
}

const itemClass =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40";

type NavItemProps = { item: MenuItem; onNavigate?: () => void };

function NavItem({ item, onNavigate }: NavItemProps) {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  const { pathname } = useLocation();
  const active = isActive(pathname, item, environment);
  const [open, setOpen] = useState(active);

  if ("path" in item) {
    return (
      <li>
        <Link
          to={routePath(environment, item.path)}
          data-testid={item.path || "personal-info"}
          aria-current={active ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            itemClass,
            active &&
              "bg-[color-mix(in_oklab,var(--primary)_10%,transparent)] text-foreground hover:bg-[color-mix(in_oklab,var(--primary)_14%,transparent)] hover:text-foreground",
          )}
        >
          {active && (
            <span aria-hidden="true" className="-ms-1 h-4 w-0.5 rounded-full bg-primary" />
          )}
          {t(item.label)}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <Collapsible open={open || active} onOpenChange={setOpen}>
        <CollapsibleTrigger
          className={cn(itemClass, "group justify-between", active && "text-foreground")}
          data-testid={item.label}
        >
          {t(item.label)}
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 transition-transform group-data-[state=closed]:-rotate-90 rtl:group-data-[state=closed]:rotate-90"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="ms-3 mt-1 flex flex-col gap-0.5 border-s ps-2">
            {item.children
              .filter((child) => isVisible(child, environment.features))
              .map((child) => (
                <NavItem key={child.label} item={child} onNavigate={onNavigate} />
              ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

type PageNavProps = { items: MenuItem[]; onNavigate?: () => void };

export function PageNav({ items, onNavigate }: PageNavProps) {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  return (
    <nav aria-label={t("securaNavigation")}>
      <ul className="flex flex-col gap-0.5">
        {items
          .filter((item) => isVisible(item, environment.features))
          .map((item) => (
            <NavItem key={item.label} item={item} onNavigate={onNavigate} />
          ))}
      </ul>
    </nav>
  );
}
