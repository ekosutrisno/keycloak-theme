import { render, screen } from "@testing-library/react";
import { createInstance } from "i18next";
import { useForm } from "react-hook-form";
import { I18nextProvider, initReactI18next, useTranslation } from "react-i18next";
import { describe, expect, it } from "vite-plus/test";
import type { UserProfileMetadata } from "@/api/representations";
import { UserProfileFields } from "@/user-profile/UserProfileFields";
import type { UserFormFields } from "@/user-profile/utils";

const i18n = createInstance({
  lng: "en",
  resources: {
    en: {
      translation: {
        username: "Username",
        email: "Email",
        selectALocale: "Select a locale",
        defaultLocale: "Choose...",
        general: "General",
        contact: "Contact",
      },
    },
  },
  interpolation: { escapeValue: false },
});
void i18n.use(initReactI18next).init();

const metadata: UserProfileMetadata = {
  groups: [{ name: "contact", displayHeader: "${contact}" }],
  attributes: [
    {
      name: "username",
      displayName: "${username}",
      required: true,
      readOnly: true,
      validators: {},
      multivalued: false,
      defaultValue: "",
    },
    {
      name: "email",
      displayName: "${email}",
      required: true,
      readOnly: false,
      validators: {},
      multivalued: false,
      defaultValue: "",
    },
    {
      name: "locale",
      displayName: "locale",
      required: false,
      readOnly: false,
      validators: {},
      multivalued: false,
      defaultValue: "",
    },
    {
      name: "phone",
      displayName: "Phone",
      group: "contact",
      required: false,
      readOnly: false,
      annotations: { inputType: "html5-tel", inputHelperTextBefore: "With country code" },
      validators: {},
      multivalued: false,
      defaultValue: "",
    },
    {
      name: "color",
      displayName: "Colour",
      group: "contact",
      required: false,
      readOnly: false,
      annotations: { inputType: "select-radiobuttons" },
      validators: { options: { options: ["red", "blue"] } },
      multivalued: false,
      defaultValue: "",
    },
  ],
};

function Form() {
  const { t } = useTranslation();
  const form = useForm<UserFormFields>({
    defaultValues: { username: "alice", email: "a@example.com" },
  });
  return (
    <UserProfileFields
      t={t}
      form={form}
      userProfileMetadata={metadata}
      supportedLocales={["en", "de"]}
      currentLocale="en"
    />
  );
}

describe("UserProfileFields", () => {
  it("renders the realm's attributes with labels, groups and input types", () => {
    render(
      <I18nextProvider i18n={i18n}>
        <Form />
      </I18nextProvider>,
    );

    // Ungrouped attributes first, under "General"; then each attribute group.
    expect(screen.getByRole("heading", { name: "General" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();

    const username = screen.getByLabelText(/Username/) as HTMLInputElement;
    expect(username.disabled).toBe(true);
    expect(username.value).toBe("alice");

    const phone = screen.getByLabelText("Phone") as HTMLInputElement;
    expect(phone.type).toBe("tel");
    expect(phone.getAttribute("aria-describedby")).toBe("phone-help");

    // The locale attribute is a language picker, not a text box.
    expect(screen.getByLabelText("Select a locale").getAttribute("role")).toBe("combobox");

    // select-radiobuttons renders a labelled radio group.
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByRole("group", { name: "Colour" })).toBeTruthy();
  });
});
