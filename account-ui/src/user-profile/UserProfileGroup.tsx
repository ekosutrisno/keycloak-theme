import type { TFunction } from "i18next";
import type { PropsWithChildren, ReactNode } from "react";
import { get, type UseFormReturn } from "react-hook-form";
import type { UserProfileAttributeMetadata } from "@/api/representations";
import { FieldRow } from "@/components/page/FieldRow";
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

/** One profile attribute as a settings row: label and help, the control, and its error. */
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

  const hint = before && (
    <p id={helpTextId(attribute.name)} className="text-sm text-muted-foreground">
      {before}
    </p>
  );

  return (
    <FieldRow
      label={
        <>
          {text}
          {required}
        </>
      }
      htmlFor={asFieldset ? undefined : attribute.name}
      hint={hint}
      asFieldset={asFieldset}
      data-testid={`${attribute.name}-group`}
    >
      {extra ? (
        // The field keeps at least 14rem: on a phone the button wraps under it.
        <div className="flex flex-wrap items-center gap-2 [&>*:first-child]:min-w-0 [&>*:first-child]:flex-[1_1_14rem]">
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
    </FieldRow>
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
