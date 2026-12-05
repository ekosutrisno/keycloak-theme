import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type ConfirmDialogProps = {
  /** The element that opens the dialog (usually a Button). */
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  continueLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onContinue: () => void | Promise<void>;
};

/** Keycloak's ContinueCancelModal as a shadcn AlertDialog. */
export function ConfirmDialog({
  trigger,
  title,
  children,
  continueLabel,
  cancelLabel,
  destructive,
  onContinue,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle destructive={destructive}>{title}</AlertDialogTitle>
          <AlertDialogDescription>{children}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel ?? t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            destructive={destructive}
            onClick={() => {
              setOpen(false);
              void onContinue();
            }}
          >
            {continueLabel ?? t("confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
