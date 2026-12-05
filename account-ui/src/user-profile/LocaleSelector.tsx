import type { TFunction } from "i18next";
import { useMemo } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { FieldRow } from "@/components/page/FieldRow";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UserFormFields } from "./utils";

const DEFAULT = "__archscape_default__";

const displayName = (locale: string) => {
  try {
    return new Intl.DisplayNames([locale], { type: "language" }).of(locale) ?? locale;
  } catch {
    return locale;
  }
};

type LocaleSelectorProps = {
  t: TFunction;
  form: UseFormReturn<UserFormFields>;
  supportedLocales: string[];
  currentLocale: string;
};

/** The `locale` attribute: a language picker, each language named in itself. */
export function LocaleSelector({ t, form, supportedLocales, currentLocale }: LocaleSelectorProps) {
  const locales = useMemo(
    () =>
      supportedLocales
        .map((locale) => ({ key: locale, value: t(`locale_${locale}`, displayName(locale)) }))
        .sort((a, b) => a.value.localeCompare(b.value, currentLocale)),
    [supportedLocales, currentLocale, t],
  );
  if (!locales.length) return null;

  return (
    <FieldRow label={t("selectALocale")} htmlFor="locale" data-testid="locale-group">
      <Controller
        name="attributes.locale"
        control={form.control}
        defaultValue=""
        render={({ field }) => {
          const value = Array.isArray(field.value) ? field.value[0] : field.value;
          return (
            <Select
              value={value || DEFAULT}
              onValueChange={(next) => field.onChange(next === DEFAULT ? "" : next)}
            >
              <SelectTrigger id="locale" data-testid="locale-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={DEFAULT}>{t("defaultLocale")}</SelectItem>
                {locales.map(({ key, value: name }) => (
                  <SelectItem key={key} value={key} lang={key}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
    </FieldRow>
  );
}
