import { TriangleExclamationPointIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRouteError } from "react-router-dom";
import { ApiError } from "@/api/parse-response";
import { Button } from "@/components/ui/button";

function describe(error: unknown) {
  if (error instanceof ApiError)
    return [error.message, error.description].filter(Boolean).join(": ");
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error && "error" in error) return String(error.error);
  return typeof error === "string" ? error : undefined;
}

/** Full-page error, for a failed sign-in or an error thrown while rendering a page. */
export function ErrorPage({ error }: { error?: unknown }) {
  const { t } = useTranslation();
  const message = describe(error);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 text-center shadow-xs">
        <TriangleExclamationPointIcon
          className="mx-auto size-8 text-destructive"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-lg font-semibold">{t("somethingWentWrong")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("somethingWentWrongDescription")}</p>
        {message && (
          <p className="mt-3 rounded-md bg-muted px-3 py-2 font-mono text-xs break-words">
            {t(message, { defaultValue: message })}
          </p>
        )}
        <Button className="mt-6" onClick={() => window.location.reload()}>
          {t("tryAgain")}
        </Button>
      </div>
    </main>
  );
}

export function RouteErrorPage() {
  return <ErrorPage error={useRouteError()} />;
}
