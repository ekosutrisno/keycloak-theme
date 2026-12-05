import {
  CircleExclamationPointIcon,
  CircleCheckIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleExclamationPointIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "@/root/theme";

/**
 * Toasts in Archscape's alert style: a neutral card with a hairline border and a small outline
 * icon in the status colour (no saturated "rich colors"); errors use the soft red callout.
 */
export const toastIcons = {
  success: <CircleCheckIcon className="size-4 text-success" aria-hidden="true" />,
  info: <InfoIcon className="size-4 text-muted-foreground" aria-hidden="true" />,
  warning: <TriangleExclamationPointIcon className="size-4 text-warning" aria-hidden="true" />,
  error: <CircleExclamationPointIcon className="size-4 text-destructive" aria-hidden="true" />,
  loading: (
    <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground" aria-hidden="true" />
  ),
} satisfies ToasterProps["icons"];

export const toastClassNames = {
  toast:
    "group/toast gap-2.5! rounded-lg! border! border-border! bg-card! px-3! py-2.5! text-card-foreground! shadow-lg!",
  title: "text-sm! font-medium! leading-snug!",
  description: "text-sm! text-muted-foreground!",
  icon: "m-0! mt-0.5! size-4! self-start",
  error:
    "border-[color-mix(in_oklab,var(--destructive)_40%,transparent)]! bg-[color-mix(in_oklab,var(--destructive)_5%,var(--card))]! text-destructive!",
  closeButton: "border-border! bg-card! text-muted-foreground! hover:text-foreground!",
  actionButton: "rounded-md! bg-primary! text-primary-foreground!",
  cancelButton: "rounded-md! bg-muted! text-foreground!",
} satisfies NonNullable<ToasterProps["toastOptions"]>["classNames"];

function Toaster(props: ToasterProps) {
  const { theme } = useTheme();
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      icons={toastIcons}
      toastOptions={{ classNames: toastClassNames }}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--card-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
        } as CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
