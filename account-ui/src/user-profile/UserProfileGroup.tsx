import type { TFunction } from "i18next";
import type { PropsWithChildren, ReactNode } from "react";
import { get, type UseFormReturn } from "react-hook-form";
import type { UserProfileAttributeMetadata } from "@/api/representations";
import { Label } from "@/components/ui/label";
import { label } from "@/utils/label";
import { fieldName, labelAttribute, type UserFormFields } from "./utils";

export type UserProfileGroupProps = {
  t: TFunction;
  form: UseFormReturn<UserFormFields>;
  attribute: UserProfileAttributeMetadata;
  renderer?: (attribute: UserProfileAttributeMetadata) => ReactNode;
  /** Set when the control is a group of options rather than one input. */
  asFieldset?: boolean;
};

export const helpTextId = (name: string) => `${name}-help`;
export const errorId = (name: string) => `${name}-helper`;

/** Label, help text, the control, and its error: shadcn's form field layout. */
export function UserProfileGroup({
  t,
  form,
  attribute,
  renderer,
  asFieldset,
  children,
}: PropsWithChildren<UserProfileGroupProps>) {
  const before = label(t, attribute.annotations?.inputHelperTextBefore as string | undefined);
  const after = label(t, attribute.annotations?.inputHelperTextAfter as string | undefined);
  const error = get(form.formState.errors, fieldName(attribute.name)) as
    | { message?: string }
    | undefined;
  const extra = renderer?.(attribute);
  const text = labelAttribute(t, attribute);
  const required = attribute.required && (
    <span aria-hidden="true" className="text-destructive">
      *
    </span>
  );

  const body = (
    <>
      {before && (
        <p id={helpTextId(attribute.name)} className="text-sm text-muted-foreground">
          {before}
        </p>
      )}
      {extra ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 [&>*:first-child]:min-w-0 [&>*:first-child]:flex-1">
          {children}
          {extra}
        </div>
      ) : (
        children
      )}
      {after && <p className="text-sm text-muted-foreground">{after}</p>}
      {error?.message && (
        <p
          id={errorId(attribute.name)}
          data-testid={errorId(attribute.name)}
          className="text-sm text-destructive"
        >
          {error.message}
        </p>
      )}
    </>
  );

  if (asFieldset) {
    return (
      <fieldset className="grid gap-2" data-testid={`${attribute.name}-group`}>
        <legend className="mb-2 flex items-center gap-1 text-sm font-medium">
          {text}
          {required}
        </legend>
        {body}
      </fieldset>
    );
  }

  return (
    <div className="grid gap-2" data-testid={`${attribute.name}-group`}>
      <Label htmlFor={attribute.name} className="gap-1">
        {text}
        {required}
      </Label>
      {body}
    </div>
  );
}

/** aria-describedby and aria-invalid for a field's control. */
export function describedBy(
  form: UseFormReturn<UserFormFields>,
  attribute: UserProfileAttributeMetadata,
) {
  const error = get(form.formState.errors, fieldName(attribute.name));
  const ids = [
    attribute.annotations?.inputHelperTextBefore ? helpTextId(attribute.name) : undefined,
    error ? errorId(attribute.name) : undefined,
  ].filter(Boolean);
  return {
    "aria-describedby": ids.length ? ids.join(" ") : undefined,
    "aria-invalid": !!error,
    "aria-required": attribute.required || undefined,
  };
}
