import type { TFunction } from "i18next";
import { type ReactNode, useMemo } from "react";
import type { UseFormReturn } from "react-hook-form";
import type {
  UserProfileAttributeGroupMetadata,
  UserProfileAttributeMetadata,
  UserProfileMetadata,
} from "@/api/representations";
import { Section } from "@/components/page/Section";
import { label } from "@/utils/label";
import { FIELDS, type InputType } from "./fields";
import { LocaleSelector } from "./LocaleSelector";
import { fieldName, isRootAttribute, type UserFormFields } from "./utils";

type UserProfileFieldsProps = {
  t: TFunction;
  form: UseFormReturn<UserFormFields>;
  userProfileMetadata: UserProfileMetadata;
  supportedLocales: string[];
  currentLocale: string;
  /** Extra content beside a field (the "Update email" button). */
  renderer?: (attribute: UserProfileAttributeMetadata) => ReactNode;
};

function determineInputType(attribute: UserProfileAttributeMetadata): InputType {
  if (isRootAttribute(attribute.name)) return "text";
  const inputType = attribute.annotations?.inputType;
  return typeof inputType === "string" && inputType in FIELDS ? (inputType as InputType) : "text";
}

function FormField({
  t,
  form,
  attribute,
  renderer,
  supportedLocales,
  currentLocale,
}: Omit<UserProfileFieldsProps, "userProfileMetadata"> & {
  attribute: UserProfileAttributeMetadata;
}) {
  const value = form.watch(fieldName(attribute.name));
  const inputType = determineInputType(attribute);

  if (attribute.name === "locale") {
    return (
      <LocaleSelector
        t={t}
        form={form}
        supportedLocales={supportedLocales}
        currentLocale={currentLocale}
      />
    );
  }

  const multiValue = Array.isArray(value) && value.length > 1;
  const Component =
    attribute.multivalued || (multiValue && attribute.annotations?.inputType === undefined)
      ? FIELDS["multi-input"]
      : FIELDS[inputType];
  return (
    <Component t={t} form={form} inputType={inputType} attribute={attribute} renderer={renderer} />
  );
}

/**
 * The user profile form, driven by the realm's user-profile configuration: one
 * section per attribute group, attributes without a group first.
 */
export function UserProfileFields({ userProfileMetadata, t, ...rest }: UserProfileFieldsProps) {
  const groups = useMemo(() => {
    const attributes = userProfileMetadata.attributes ?? [];
    const all: UserProfileAttributeGroupMetadata[] = [
      { name: undefined },
      ...(userProfileMetadata.groups ?? []),
    ];
    return all
      .map((group) => ({
        group,
        attributes: attributes.filter((attribute) => attribute.group === group.name),
      }))
      .filter(({ attributes }) => attributes.length > 0);
  }, [userProfileMetadata]);

  return (
    <>
      {groups.map(({ group, attributes }) => {
        const id = `group-${group.name ?? "general"}`;
        return (
          <Section
            key={id}
            id={id}
            title={label(t, group.displayHeader, group.name) || t("general")}
            description={
              group.displayDescription ? label(t, group.displayDescription, "") : undefined
            }
          >
            <div className="grid gap-5 px-5 py-5 sm:max-w-xl">
              {attributes.map((attribute) => (
                <FormField key={attribute.name} t={t} attribute={attribute} {...rest} />
              ))}
            </div>
          </Section>
        );
      })}
    </>
  );
}
