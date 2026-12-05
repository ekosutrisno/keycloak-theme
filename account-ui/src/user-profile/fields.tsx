import type { TFunction } from "i18next";
import { ChevronDownIcon, CircleMinusIcon, CirclePlusIcon } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import type { UserProfileAttributeMetadata } from "@/api/representations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { label } from "@/utils/label";
import { describedBy, UserProfileGroup, type UserProfileGroupProps } from "./UserProfileGroup";
import { fieldName, labelAttribute, type UserFormFields } from "./utils";

export type InputType =
  | "text"
  | "textarea"
  | "select"
  | "select-radiobuttons"
  | "multiselect"
  | "multiselect-checkboxes"
  | "html5-email"
  | "html5-tel"
  | "html5-url"
  | "html5-number"
  | "html5-range"
  | "html5-datetime-local"
  | "html5-date"
  | "html5-month"
  | "html5-time"
  | "multi-input";

export type UserProfileFieldProps = Omit<UserProfileGroupProps, "asFieldset"> & {
  inputType: InputType;
};

/** Radix Select can't use "" as a value; this stands in for "no value". */
const EMPTY = "__archscape_empty__";

const htmlType = (inputType: InputType) =>
  inputType.startsWith("html5-") ? inputType.slice("html5-".length) : "text";

function useOptions(t: TFunction, attribute: UserProfileAttributeMetadata) {
  const options = ((attribute.validators?.options as { options?: string[] } | undefined)?.options ??
    []) as string[];
  const labels = (attribute.annotations?.inputOptionLabels ?? {}) as Record<string, string>;
  const prefix = attribute.annotations?.inputOptionLabelsI18nPrefix as string | undefined;
  return options.map((option) => ({
    value: option,
    label: label(t, labels[option], option, prefix),
  }));
}

const toArray = (value: unknown): string[] =>
  Array.isArray(value) ? (value as string[]) : typeof value === "string" && value ? [value] : [];

export function TextComponent(props: UserProfileFieldProps) {
  const { t, form, inputType, attribute } = props;
  const placeholder = attribute.readOnly
    ? ""
    : label(
        t,
        attribute.annotations?.inputTypePlaceholder as string | undefined,
        "",
        attribute.annotations?.inputOptionLabelsI18nPrefix as string | undefined,
      );
  return (
    <UserProfileGroup {...props}>
      <Input
        id={attribute.name}
        data-testid={attribute.name}
        type={htmlType(inputType)}
        placeholder={placeholder || undefined}
        disabled={attribute.readOnly}
        defaultValue={attribute.defaultValue}
        {...describedBy(form, attribute)}
        {...form.register(fieldName(attribute.name))}
      />
    </UserProfileGroup>
  );
}

export function TextAreaComponent(props: UserProfileFieldProps) {
  const { form, attribute } = props;
  return (
    <UserProfileGroup {...props}>
      <Textarea
        id={attribute.name}
        data-testid={attribute.name}
        cols={attribute.annotations?.inputTypeCols as number | undefined}
        rows={attribute.annotations?.inputTypeRows as number | undefined}
        readOnly={attribute.readOnly}
        defaultValue={attribute.defaultValue}
        {...describedBy(form, attribute)}
        {...form.register(fieldName(attribute.name))}
      />
    </UserProfileGroup>
  );
}

export function SelectComponent(props: UserProfileFieldProps) {
  const { t, form, inputType, attribute } = props;
  const options = useOptions(t, attribute);
  const multi = inputType === "multiselect";

  return (
    <UserProfileGroup {...props}>
      <Controller
        name={fieldName(attribute.name)}
        control={form.control}
        defaultValue={attribute.defaultValue}
        render={({ field }) => {
          if (multi) {
            const selected = toArray(field.value);
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild disabled={attribute.readOnly}>
                  <Button
                    id={attribute.name}
                    data-testid={attribute.name}
                    variant="outline"
                    className="h-auto min-h-9 w-full justify-between border-input font-normal"
                    {...describedBy(form, attribute)}
                  >
                    <span className="flex flex-wrap gap-1">
                      {selected.length === 0 && (
                        <span className="text-muted-foreground">{t("selectOne")}</span>
                      )}
                      {selected.map((value) => (
                        <Badge key={value} variant="secondary" size="sm">
                          {options.find((o) => o.value === value)?.label ?? value}
                        </Badge>
                      ))}
                    </span>
                    <ChevronDownIcon className="opacity-50" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
                  {options.map((option) => (
                    <DropdownMenuCheckboxItem
                      key={option.value}
                      checked={selected.includes(option.value)}
                      onSelect={(event) => event.preventDefault()}
                      onCheckedChange={(checked) =>
                        field.onChange(
                          checked
                            ? [...selected, option.value]
                            : selected.filter((value) => value !== option.value),
                        )
                      }
                    >
                      {option.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          }
          const value = toArray(field.value)[0] ?? "";
          return (
            <Select
              value={value || EMPTY}
              onValueChange={(next) => field.onChange(next === EMPTY ? "" : next)}
              disabled={attribute.readOnly}
            >
              <SelectTrigger
                id={attribute.name}
                data-testid={attribute.name}
                aria-label={labelAttribute(t, attribute)}
                {...describedBy(form, attribute)}
              >
                <SelectValue placeholder={t("selectOne")} />
              </SelectTrigger>
              <SelectContent>
                {!attribute.required && <SelectItem value={EMPTY}>{t("choose")}</SelectItem>}
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
    </UserProfileGroup>
  );
}

export function OptionComponent(props: UserProfileFieldProps) {
  const { t, form, inputType, attribute } = props;
  const options = useOptions(t, attribute);
  const multi = inputType.startsWith("multiselect");

  return (
    <UserProfileGroup {...props} asFieldset>
      <Controller
        name={fieldName(attribute.name)}
        control={form.control}
        defaultValue={attribute.defaultValue}
        render={({ field }) => {
          const selected = toArray(field.value);
          if (multi) {
            return (
              <div className="grid gap-2" id={attribute.name} {...describedBy(form, attribute)}>
                {options.map((option) => {
                  const id = `${attribute.name}-${option.value}`;
                  return (
                    <div key={option.value} className="flex items-center gap-2">
                      <Checkbox
                        id={id}
                        data-testid={option.value}
                        checked={selected.includes(option.value)}
                        disabled={attribute.readOnly}
                        onCheckedChange={(checked) =>
                          field.onChange(
                            checked
                              ? [...selected, option.value]
                              : selected.filter((value) => value !== option.value),
                          )
                        }
                      />
                      <Label htmlFor={id} className="font-normal">
                        {option.label}
                      </Label>
                    </div>
                  );
                })}
              </div>
            );
          }
          return (
            <RadioGroup
              id={attribute.name}
              value={selected[0] ?? ""}
              disabled={attribute.readOnly}
              onValueChange={(value) => field.onChange([value])}
              className="gap-2"
              {...describedBy(form, attribute)}
            >
              {options.map((option) => {
                const id = `${attribute.name}-${option.value}`;
                return (
                  <div key={option.value} className="flex items-center gap-2">
                    <RadioGroupItem id={id} value={option.value} data-testid={option.value} />
                    <Label htmlFor={id} className="font-normal">
                      {option.label}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          );
        }}
      />
    </UserProfileGroup>
  );
}

function MultiLineInput({
  t,
  form,
  attribute,
  inputType,
}: {
  t: TFunction;
  form: UseFormReturn<UserFormFields>;
  attribute: UserProfileAttributeMetadata;
  inputType: InputType;
}) {
  const name = fieldName(attribute.name);
  const { register, setValue, control } = form;
  const value = useWatch({ name, control });
  const fields = useMemo<string[]>(
    () =>
      Array.isArray(value) && value.length ? (value as string[]) : [attribute.defaultValue || ""],
    [value, attribute.defaultValue],
  );
  const update = (values: string[]) => setValue(name, values, { shouldDirty: true });
  const fieldLabel = labelAttribute(t, attribute);

  useEffect(() => {
    register(name);
  }, [register, name]);

  return (
    <div id={attribute.name} className="grid gap-2">
      {fields.map((current, index) => (
        <div key={index} className="flex items-center gap-1">
          <Input
            data-testid={`${name}${index}`}
            aria-label={`${fieldLabel} ${index + 1}`}
            value={current}
            type={htmlType(inputType)}
            disabled={attribute.readOnly}
            onChange={(event) =>
              update([...fields.slice(0, index), event.target.value, ...fields.slice(index + 1)])
            }
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("archscapeRemove")}
            data-testid={`remove${index}`}
            disabled={fields.length === 1 || attribute.readOnly}
            onClick={() => update([...fields.slice(0, index), ...fields.slice(index + 1)])}
          >
            <CircleMinusIcon aria-hidden="true" />
          </Button>
        </div>
      ))}
      <Button
        variant="link"
        className={cn("justify-self-start")}
        data-testid="addValue"
        disabled={!fields[fields.length - 1] || attribute.readOnly}
        onClick={() => update([...fields, ""])}
      >
        <CirclePlusIcon aria-hidden="true" />
        {t("addMultivaluedLabel", { fieldLabel })}
      </Button>
    </div>
  );
}

export function MultiInputComponent(props: UserProfileFieldProps) {
  return (
    <UserProfileGroup {...props}>
      <MultiLineInput
        t={props.t}
        form={props.form}
        attribute={props.attribute}
        inputType={props.inputType}
      />
    </UserProfileGroup>
  );
}

export const FIELDS: Record<InputType, (props: UserProfileFieldProps) => React.ReactNode> = {
  text: TextComponent,
  textarea: TextAreaComponent,
  select: SelectComponent,
  "select-radiobuttons": OptionComponent,
  multiselect: SelectComponent,
  "multiselect-checkboxes": OptionComponent,
  "html5-email": TextComponent,
  "html5-tel": TextComponent,
  "html5-url": TextComponent,
  "html5-number": TextComponent,
  "html5-range": TextComponent,
  "html5-datetime-local": TextComponent,
  "html5-date": TextComponent,
  "html5-month": TextComponent,
  "html5-time": TextComponent,
  "multi-input": MultiInputComponent,
};
