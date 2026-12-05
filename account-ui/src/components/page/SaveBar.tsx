import { CircleDotIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SaveBarProps = {
  dirty: boolean;
  submitting?: boolean;
  onReset: () => void;
};

/**
 * The form's actions, stuck to the bottom of the viewport so they stay in reach on long
 * forms. Says when there are unsaved changes; Save and Cancel only work then.
 */
export function SaveBar({ dirty, submitting, onReset }: SaveBarProps) {
  const { t } = useTranslation();
  return (
    <div
      data-testid="save-bar"
      data-dirty={dirty}
      className={cn(
        "sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border py-2 ps-4 pe-2 transition-[background-color,border-color,box-shadow]",
        // Quiet until there is something to save, then a floating card.
        dirty ? "bg-card/95 shadow-lg backdrop-blur" : "border-transparent",
      )}
    >
      <p
        className="flex items-center gap-2 text-sm text-muted-foreground"
        aria-live="polite"
        data-testid="save-status"
      >
        {dirty && (
          <>
            <CircleDotIcon className="size-4 text-warning" aria-hidden="true" />
            {t("archscapeUnsavedChanges")}
          </>
        )}
      </p>
      <div className="ms-auto flex gap-2">
        <Button
          data-testid="cancel"
          id="cancel-btn"
          variant="ghost"
          disabled={!dirty || submitting}
          onClick={onReset}
        >
          {t("cancel")}
        </Button>
        <Button data-testid="save" id="save-btn" type="submit" disabled={!dirty || submitting}>
          {t("save")}
        </Button>
      </div>
    </div>
  );
}
