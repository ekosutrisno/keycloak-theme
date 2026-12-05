/**
 * Loading states that mirror each page. They are built from the same pieces as the pages
 * (Section, SectionRow, FieldRow, Table) with the same classes, and show the text that is
 * known before the data arrives (headings, column names), so the content drops into place
 * when it loads instead of making the page jump.
 *
 * Each page renders `<XLoading />` while its data loads, and routes.tsx shows the same
 * element while the page's code loads, so both phases look identical.
 */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Page } from "@/components/page/Page";
import { SaveBar } from "@/components/page/SaveBar";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DeleteAccount } from "@/personal-info/DeleteAccount";
import { useEnvironment } from "@/root/KeycloakContext";

/** Each page's heading and description, shared by the page and its loading state. */
export const PAGE_HEADERS = {
  personalInfo: ["personalInfo", "personalInfoDescription"],
  signingIn: ["signingIn", "signingInDescription"],
  deviceActivity: ["deviceActivity", "signedInDevicesExplanation"],
  linkedAccounts: ["linkedAccounts", "linkedAccountsIntroMessage"],
  applications: ["applications", "applicationsIntroMessage"],
  verifiableCredentials: ["verifiableCredentials", "verifiableCredentialsDescription"],
  groups: ["groups", "groupDescriptionLabel"],
  organizations: ["organizations", "organizationDescription"],
  resources: ["resources", "resourceIntroMessage"],
} as const;

export type PageName = keyof typeof PAGE_HEADERS;

export function usePageHeader(page: PageName) {
  const { t } = useTranslation();
  const [title, description] = PAGE_HEADERS[page];
  return { title: t(title), description: t(description) };
}

/* Building blocks ------------------------------------------------------------------- */

/** On the section's grey shell the default bar colour would vanish. */
const ON_SHELL = "bg-foreground/10";

/**
 * Section's markup (shell, header strip, white card) with placeholders in the header.
 * `title` is a known string, or true for a bar.
 */
export function SectionSkeleton({
  title,
  description,
  actions,
  className,
  children,
}: {
  title?: ReactNode | true;
  description?: boolean;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="section"
      className={cn("rounded-2xl border bg-muted/70 p-1 text-card-foreground", className)}
    >
      {(title || actions) && (
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-1.5">
          <div className="flex min-w-0 flex-col">
            {title === true ? (
              <SkeletonText className={cn("w-32", ON_SHELL)} bar="h-3.5" />
            ) : (
              title && <span className="text-sm font-medium text-foreground">{title}</span>
            )}
            {description && (
              <SkeletonText className={cn("w-56", ON_SHELL)} line="h-4" bar="h-2.5" />
            )}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div
        data-slot="section-body"
        className="overflow-hidden rounded-xl border bg-card shadow-card"
      >
        {children}
      </div>
    </div>
  );
}

/** A button-sized placeholder in a section header (size="sm" buttons are h-8). */
export function ActionSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn("h-8 w-28 rounded-[min(var(--radius-md),10px)]", ON_SHELL, className)}
    />
  );
}

/** A SectionRow: the icon tile, a title and a detail line, then what sits at the end. */
export function RowSkeleton({
  trailing,
  meta = true,
  textClassName,
  className,
}: {
  /** Placeholders after the text, e.g. a badge and a button. */
  trailing?: ("badge" | "button" | "icon")[];
  meta?: boolean;
  /** Classes of the text column, to match a row that spaces its lines (gap-0.5). */
  textClassName?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-3 last:border-b-0",
        className,
      )}
    >
      <Skeleton className="size-9 shrink-0 rounded-lg" />
      <div className={cn("flex min-w-0 flex-1 flex-col", textClassName)}>
        <SkeletonText className="w-40 max-w-full" bar="h-3.5" />
        {meta && <SkeletonText className="w-56 max-w-full" />}
      </div>
      {trailing?.map((kind, index) => (
        <Skeleton
          key={index}
          className={cn(
            kind === "badge" && "h-[1.375rem] w-16",
            kind === "button" && "h-8 w-20 rounded-[min(var(--radius-md),10px)]",
            kind === "icon" && "size-8 rounded-[min(var(--radius-md),10px)]",
          )}
        />
      ))}
    </div>
  );
}

/** A FieldRow: the label on the left (on wide screens), the input on the right. */
export function FieldRowSkeleton({ label = "w-24" }: { label?: string }) {
  return (
    <div className="grid gap-x-8 gap-y-2 border-b px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-1 md:pt-2">
        <SkeletonText className={label} line="h-3.5" />
      </div>
      <div className="grid max-w-md min-w-0 content-start gap-2">
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

/** A Table with its real column names and placeholder cells. */
export function TableSkeleton({
  columns,
  rows = 3,
  widths = [],
  fixed,
  line,
  stackBelow,
}: {
  /** Column names; "" for a column without a heading (an expand or actions column). */
  columns: string[];
  rows?: number;
  /** A width class per column for its bars. */
  widths?: string[];
  /** The page's own fixed column widths (a table-fixed table), so no column moves. */
  fixed?: readonly string[];
  /**
   * The line height of the unnamed (actions) column's cells: h-8 when the rows hold
   * buttons, which set the row's height. Named cells keep a line of text.
   */
  line?: string;
  /** The page table's own stackBelow, so the skeleton turns into cards at the same width. */
  stackBelow?: number;
}) {
  return (
    <Table className={fixed && "table-fixed"} stackBelow={stackBelow}>
      <TableHeader>
        <TableRow>
          {columns.map((name, index) => (
            <TableHead key={index} className={fixed ? fixed[index] : name ? undefined : "w-10"}>
              {name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }, (_, row) => (
          <TableRow key={row}>
            {columns.map((_, index) => (
              <TableCell key={index}>
                <SkeletonText
                  className={widths[index] ?? "w-24"}
                  line={columns[index] ? undefined : line}
                  bar="h-3"
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** ListToolbar: the search box on the left, the pager on the right. */
export function ToolbarSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5">
      <Skeleton className="h-9 w-full sm:w-72" />
      <div className="flex items-center gap-1">
        <Skeleton className="me-1 h-4 w-10 rounded" />
        <Skeleton className="size-8 rounded-[min(var(--radius-md),10px)]" />
        <Skeleton className="size-8 rounded-[min(var(--radius-md),10px)]" />
      </div>
    </div>
  );
}

/* Pages ------------------------------------------------------------------------------- */

function PageLoading({ page, children }: { page: PageName; children: ReactNode }) {
  return <Page {...usePageHeader(page)} loading skeleton={children} />;
}

export function PersonalInfoLoading() {
  const { environment } = useEnvironment();
  return (
    <PageLoading page="personalInfo">
      <div className="flex flex-col gap-4">
        <SectionSkeleton title={true}>
          {["w-20", "w-14", "w-24", "w-20", "w-16"].map((width, index) => (
            <FieldRowSkeleton key={index} label={width} />
          ))}
        </SectionSkeleton>
        <SaveBar dirty={false} onReset={() => {}} />
      </div>
      {environment.features.deleteAccountAllowed && <DeleteAccount />}
    </PageLoading>
  );
}

export function SigningInLoading() {
  // Keycloak's usual layout: a password under basic authentication, then two-factor and
  // passwordless types that are not set up yet. A credential row spaces its lines (gap-0.5).
  const credential = (
    <SectionSkeleton title={true} description>
      <RowSkeleton trailing={["button"]} textClassName="gap-0.5" className="items-start" />
    </SectionSkeleton>
  );
  const notSetUp = (key: number) => (
    <SectionSkeleton key={key} title={true} description actions={<ActionSkeleton />}>
      <div className="flex flex-col items-center px-4 py-4">
        <SkeletonText className="w-40" />
      </div>
    </SectionSkeleton>
  );
  const category = (children: ReactNode) => (
    <div className="flex flex-col gap-3">
      <SkeletonText className="w-48" line="h-6" bar="h-4" />
      {children}
    </div>
  );
  return (
    <PageLoading page="signingIn">
      {category(credential)}
      {category([notSetUp(0), notSetUp(1)])}
      {category(notSetUp(0))}
    </PageLoading>
  );
}

export function DeviceActivityLoading() {
  const { t } = useTranslation();
  return (
    <PageLoading page="deviceActivity">
      <SectionSkeleton title={t("signedInDevices")} actions={<ActionSkeleton className="w-32" />}>
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2 px-4 py-3">
          <Skeleton className="size-9 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <SkeletonText className="w-44" bar="h-3.5" />
              <Skeleton className="h-[1.375rem] w-24" />
            </div>
            <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[t("ipAddress"), t("lastAccessedOn"), t("clients"), t("started"), t("expires")].map(
                (term) => (
                  <div key={term} className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd>
                      <SkeletonText className="w-32 max-w-full" />
                    </dd>
                  </div>
                ),
              )}
            </dl>
          </div>
        </div>
      </SectionSkeleton>
    </PageLoading>
  );
}

/** The rows of one Linked accounts list while it loads (its section is already shown). */
export function LinkedAccountRowsSkeleton() {
  return (
    <>
      <RowSkeleton trailing={["badge", "button"]} />
      <RowSkeleton trailing={["badge", "button"]} />
    </>
  );
}

export function ApplicationsLoading() {
  return (
    <PageLoading page="applications">
      <SectionSkeleton>
        {Array.from({ length: 2 }, (_, index) => (
          <RowSkeleton key={index} trailing={["badge", "icon"]} />
        ))}
      </SectionSkeleton>
    </PageLoading>
  );
}

/**
 * The credentials table's column widths, shared with its skeleton: a table-fixed table
 * lays out the same whatever its cells hold, so the columns stay put when the data comes.
 */
export const CREDENTIAL_COLUMNS = ["", "w-40", "w-40", "w-48"] as const;

/** Below this width (px) those columns leave the name too little room: draw cards. */
export const CREDENTIAL_STACK_BELOW = 720;

export function VerifiableCredentialsLoading() {
  const { t } = useTranslation();
  return (
    <PageLoading page="verifiableCredentials">
      <SectionSkeleton title={t("myVerifiableCredentials")}>
        <TableSkeleton
          rows={2}
          columns={[
            t("credentialScopeName"),
            t("credentialCreatedDate"),
            t("credentialUpdatedDate"),
            "",
          ]}
          widths={["w-40", "w-28", "w-28", "w-36 ms-auto"]}
          fixed={CREDENTIAL_COLUMNS}
          stackBelow={CREDENTIAL_STACK_BELOW}
          line="h-8"
        />
      </SectionSkeleton>
    </PageLoading>
  );
}

export function GroupsLoading() {
  const { t } = useTranslation();
  return (
    <PageLoading page="groups">
      <SectionSkeleton
        actions={
          <div className="flex items-center gap-2">
            <Skeleton className={cn("size-4 rounded-[4px]", ON_SHELL)} />
            <span className="text-sm leading-none text-foreground">{t("directMembership")}</span>
          </div>
        }
      >
        <TableSkeleton
          columns={[t("name"), t("path"), t("directMembership")]}
          widths={["w-28", "w-40", "w-4"]}
        />
      </SectionSkeleton>
    </PageLoading>
  );
}

export function OrganizationsLoading() {
  const { t } = useTranslation();
  return (
    <PageLoading page="organizations">
      <SectionSkeleton>
        <TableSkeleton
          rows={2}
          columns={[t("name"), t("domains"), t("description")]}
          widths={["w-28", "w-24", "w-48"]}
        />
      </SectionSkeleton>
    </PageLoading>
  );
}

/** One Resources tab's content while it loads (the tabs and section are already shown). */
export function ResourcesTabSkeleton({ isShared = false }: { isShared?: boolean }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{t("archscapeLoading")}</span>
      <ToolbarSkeleton />
      <TableSkeleton
        columns={
          isShared
            ? [t("resourceName"), t("application"), t("permissions")]
            : ["", t("resourceName"), t("application"), t("permissionRequests"), ""]
        }
        widths={
          isShared ? ["w-32", "w-28", "w-24"] : ["w-4", "w-32", "w-28", "w-20", "w-20 ms-auto"]
        }
      />
    </div>
  );
}

/** Before the console knows which page to show: the outline of a page, no text. */
export function GenericPageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" role="status" aria-busy="true">
      <div className="flex flex-col gap-1">
        <SkeletonText className="w-40" line="h-7 sm:h-8" bar="h-5" />
        <SkeletonText className="w-72 max-w-full" />
      </div>
      <SectionSkeleton title={true}>
        {Array.from({ length: 3 }, (_, index) => (
          <RowSkeleton key={index} />
        ))}
      </SectionSkeleton>
    </div>
  );
}
