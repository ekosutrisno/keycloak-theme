import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ApiError } from "@/api/parse-response";

/** Toast notifications in place of PatternFly's alert group. */
export function useAccountAlerts() {
  const { t } = useTranslation();

  const addAlert = useCallback(
    (message: string, variant: "success" | "warning" | "danger" = "success") => {
      if (variant === "danger") toast.error(message);
      else if (variant === "warning") toast.warning(message);
      else toast.success(message);
    },
    [],
  );

  const addError = useCallback(
    (messageKey: string, error: unknown) => {
      const detail =
        error instanceof ApiError
          ? [error.message, error.description].filter(Boolean).join(" ")
          : error instanceof Error
            ? error.message
            : typeof error === "string"
              ? error
              : "";
      toast.error(t(messageKey, { error: detail }), {
        description: detail ? t(detail, { defaultValue: detail }) : undefined,
      });
    },
    [t],
  );

  return { addAlert, addError };
}
