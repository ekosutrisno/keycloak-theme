import {
  ChevronRightIcon,
  ExternalLinkIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { label } from "@/utils/label";
import { displayName, initials, type TokenProfile } from "@/utils/profile";
import { useEnvironment } from "./KeycloakContext";
import { useTheme } from "./theme";

function ReferrerLink() {
  const { environment } = useEnvironment();
  const { t } = useTranslation();
  if (!environment.referrerUrl) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      asChild
      className="hidden text-muted-foreground sm:inline-flex"
      data-testid="referrer-link"
    >
      <a href={environment.referrerUrl.replace("_hash_", "#")}>
        {t("backTo", {
          app: label(t, environment.referrerName, environment.referrerUrl),
        })}
        <ExternalLinkIcon aria-hidden="true" />
      </a>
    </Button>
  );
}

function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground"
      aria-label={t("archscapeDarkMode")}
      aria-pressed={dark}
      title={t("archscapeDarkMode")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      data-testid="theme-toggle"
    >
      {dark ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
    </Button>
  );
}

function UserMenu() {
  const { keycloak, environment } = useEnvironment();
  const { t } = useTranslation();
  const profile = (keycloak.idTokenParsed ?? keycloak.tokenParsed ?? {}) as TokenProfile;
  const fullName = displayName(profile);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 gap-2 rounded-full ps-1 pe-1 md:pe-2.5"
          aria-label={t("archscapeAccountMenu")}
          data-testid="options-toggle"
        >
          <Avatar className="size-6">
            {profile.picture && <AvatarImage src={profile.picture} alt="" />}
            <AvatarFallback className="border bg-muted text-[0.625rem] font-semibold text-foreground">
              {initials(fullName)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate text-sm md:inline">{fullName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
          <Avatar className="size-8">
            {profile.picture && <AvatarImage src={profile.picture} alt="" />}
            <AvatarFallback className="border bg-muted text-xs font-semibold text-foreground">
              {initials(fullName)}
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate">{fullName}</span>
            {profile.email && (
              <span className="truncate text-xs font-normal text-muted-foreground">
                {profile.email}
              </span>
            )}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void keycloak.logout({ redirectUri: environment.baseUrl })}
          data-testid="sign-out"
        >
          <LogOutIcon aria-hidden="true" />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type HeaderProps = {
  onOpenNav: () => void;
  onOpenSearch: () => void;
  /** Message keys of the current page's trail, e.g. ["accountSecurity", "signingIn"]. */
  trail: string[];
};

/** The top bar: page trail on the start side, account actions on the end side. */
export function Header({ onOpenNav, onOpenSearch, trail }: HeaderProps) {
  const { environment } = useEnvironment();
  const { t } = useTranslation();

  return (
    <header
      data-testid="page-header"
      className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar/85 px-3 backdrop-blur supports-[backdrop-filter]:bg-sidebar/70 sm:px-4"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        aria-label={t("archscapeOpenNavigation")}
        onClick={onOpenNav}
      >
        <MenuIcon aria-hidden="true" />
      </Button>

      {trail.length > 0 && (
        <nav aria-label={t("archscapeBreadcrumb")} className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-sm">
            {trail.map((key, index) => {
              const last = index === trail.length - 1;
              return (
                <li
                  key={key}
                  className={
                    last
                      ? "flex min-w-0 items-center gap-1.5 font-medium text-foreground"
                      : "hidden min-w-0 items-center gap-1.5 text-muted-foreground sm:flex"
                  }
                  aria-current={last ? "page" : undefined}
                >
                  {index > 0 && (
                    <ChevronRightIcon
                      className="hidden size-3.5 shrink-0 text-muted-foreground/70 sm:block rtl:rotate-180"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{t(key)}</span>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="ms-auto flex items-center gap-1">
        <ReferrerLink />
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground lg:hidden"
          aria-label={t("archscapeQuickSearch")}
          onClick={onOpenSearch}
        >
          <SearchIcon aria-hidden="true" />
        </Button>
        {environment.darkMode && <ThemeToggle />}
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
        <UserMenu />
      </div>
    </header>
  );
}
