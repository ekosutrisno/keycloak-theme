import type { TFunction } from "i18next";
import type { FieldPath } from "react-hook-form";
import type { UserProfileAttributeMetadata, UserRepresentation } from "@/api/representations";
import { isBundleKey, label, unWrap } from "@/utils/label";

export type UserFormFields = Omit<UserRepresentation, "attributes" | "userProfileMetadata"> & {
  attributes?: Record<string, string | string[]>;
};

const ROOT_ATTRIBUTES = ["username", "firstName", "lastName", "email"];

export const isRootAttribute = (name?: string) => !!name && ROOT_ATTRIBUTES.includes(name);

/**
 * The form field for an attribute. react-hook-form treats "." as nesting, so dots in
 * attribute names become 🍺 (the same trick, and character, as Keycloak's console).
 */
export const fieldName = (name?: string) =>
  `${isRootAttribute(name) ? "" : "attributes."}${name?.replaceAll(".", "🍺")}` as FieldPath<UserFormFields>;

export const beerify = (name: string) => name.replaceAll(".", "🍺");
export const debeerify = (name: string) => name.replaceAll("🍺", ".");

export const labelAttribute = (t: TFunction, attribute: UserProfileAttributeMetadata) =>
  label(t, attribute.displayName, attribute.name);

type FieldError = { field: string; errorMessage: string; params?: unknown[] };

/** Puts the server's validation errors on the matching fields. */
export function setUserProfileServerError(
  errors: unknown,
  setError: (field: FieldPath<UserFormFields>, error: { message: string; type: string }) => void,
  t: TFunction,
) {
  const list = (Array.isArray(errors) ? errors : [errors]).filter(
    (e): e is FieldError =>
      typeof e === "object" && e !== null && "field" in e && "errorMessage" in e,
  );
  for (const error of list) {
    const params = Object.fromEntries(
      (error.params ?? []).map((p, index) => [index, isBundleKey(p) ? t(unWrap(p)) : p]),
    );
    const key = isBundleKey(error.errorMessage) ? unWrap(error.errorMessage) : error.errorMessage;
    setError(fieldName(error.field), {
      message: t(key, { ...params, defaultValue: error.errorMessage || error.field }),
      type: "server",
    });
  }
  return list.length;
}
