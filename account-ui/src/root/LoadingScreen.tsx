import { Loader2Icon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" className={cn("flex justify-center py-10 text-muted-foreground", className)}>
      <Loader2Icon className="size-6 animate-spin" aria-hidden="true" />
      <span className="sr-only">{t("securaLoading")}</span>
    </div>
  );
}

export function LoadingScreen() {
  return <Spinner className="min-h-dvh items-center" />;
}
