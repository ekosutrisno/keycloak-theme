import { ExternalLinkIcon, LogOutIcon, MenuIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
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
import { joinPath } from "@/utils/joinPath";
import { label } from "@/utils/label";
import { useEnvironment } from "./KeycloakContext";
import { basePath } from "./paths";
import { useTheme } from "./theme";

function ReferrerLink() {
  const { environment } = useEnvironment();
  const { t } = useTranslation();
  if (!environment.referrerUrl) return null;
  return (
    <Button variant="link" asChild className="hidden sm:inline-flex" data-testid="referrer-link">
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
      size="icon"
      aria-label={t("securaDarkMode")}
      aria-pressed={dark}
      title={t("securaDarkMode")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      data-testid="theme-toggle"
    >
      {dark ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
    </Button>
  );
}

type TokenProfile = {
  given_name?: string;
  family_name?: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  picture?: string;
};

function UserMenu() {
  const { keycloak, environment } = useEnvironment();
  const { t } = useTranslation();
  const profile = (keycloak.idTokenParsed ?? keycloak.tokenParsed ?? {}) as TokenProfile;
  const fullName =
    [profile.given_name, profile.family_name].filter(Boolean).join(" ") ||
    profile.name ||
    profile.preferred_username ||
    "";
  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 gap-2 px-2" data-testid="options-toggle">
          <Avatar className="size-7">
            {profile.picture && <AvatarImage src={profile.picture} alt="" />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-40 truncate md:inline">{fullName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate">{fullName}</span>
          {profile.email && (
            <span className="truncate text-xs font-normal text-muted-foreground">
              {profile.email}
            </span>
          )}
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

type HeaderProps = { onOpenNav: () => void };

export function Header({ onOpenNav }: HeaderProps) {
  const { environment } = useEnvironment();
  const { t } = useTranslation();
  const logo = joinPath(environment.resourceUrl, environment.logo || "favicon.svg");
  const logoUrl = environment.logoUrl || "/";
  // As in Keycloak's console, a logoUrl starting with "/" stays inside the console.
  const internal = logoUrl.startsWith("/");
  const brand = (
    <>
      <img src={logo} alt="" className="size-6 shrink-0" />
      <span className="truncate font-semibold">{environment.realmDisplayName}</span>
    </>
  );

  return (
    <header
      data-testid="page-header"
      className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-card/80 sm:px-4"
    >
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={t("securaOpenNavigation")}
        onClick={onOpenNav}
      >
        <MenuIcon aria-hidden="true" />
      </Button>
      {internal ? (
        <Link
          to={joinPath(basePath(environment), logoUrl)}
          className="flex min-w-0 items-center gap-2 rounded-md"
          aria-label={t("logo")}
        >
          {brand}
        </Link>
      ) : (
        <a
          href={logoUrl}
          className="flex min-w-0 items-center gap-2 rounded-md"
          aria-label={t("logo")}
        >
          {brand}
        </a>
      )}
      <div className="ms-auto flex items-center gap-1">
        <ReferrerLink />
        {environment.darkMode && <ThemeToggle />}
        <UserMenu />
      </div>
    </header>
  );
}
