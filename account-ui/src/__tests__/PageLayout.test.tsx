import { cleanup, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createInstance } from "i18next";
import {
  FingerprintPatternIcon,
  KeyRoundIcon,
  LifeBuoyIcon,
  RectangleEllipsisIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  UsersIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { credentialIcon } from "@/account-security/SigningIn";
import { scopeLabel } from "@/resources/ScopeSelect";
import { FieldRow } from "@/components/page/FieldRow";
import { Page } from "@/components/page/Page";
import { SaveBar } from "@/components/page/SaveBar";
import {
  EmptyRow,
  RowIcon,
  RowText,
  Section,
  SectionGroup,
  SectionRow,
} from "@/components/page/Section";
import { useUnsavedChanges } from "@/utils/useUnsavedChanges";

const i18n = createInstance({
  lng: "en",
  resources: {
    en: {
      translation: {
        archscapeLoading: "Loading",
        archscapeUnsavedChanges: "You have unsaved changes",
        save: "Save",
        cancel: "Cancel",
      },
    },
  },
  interpolation: { escapeValue: false },
});
void i18n.use(initReactI18next).init();

const wrap = (ui: ReactNode) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>);

afterEach(cleanup);

describe("Page", () => {
  it("keeps the heading while loading and shows a skeleton instead of the content", () => {
    wrap(
      <Page title="Groups" description="Your groups" loading>
        <p>content</p>
      </Page>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Groups" })).toBeTruthy();
    expect(screen.getByText("Your groups")).toBeTruthy();
    expect(screen.getByTestId("page-skeleton").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("status").textContent).toContain("Loading");
    expect(screen.queryByText("content")).toBeNull();
  });

  it("shows the content once loaded", () => {
    wrap(
      <Page title="Groups">
        <p>content</p>
      </Page>,
    );
    expect(screen.getByText("content")).toBeTruthy();
    expect(screen.queryByTestId("page-skeleton")).toBeNull();
  });
});

describe("Section", () => {
  it("labels itself with its title and renders actions and a footer", () => {
    wrap(
      <Section
        id="devices"
        title="Devices"
        actions={<button type="button">Refresh</button>}
        footer="Hint"
      >
        <SectionRow>row</SectionRow>
      </Section>,
    );
    const region = screen.getByRole("region", { name: "Devices" });
    expect(region.getAttribute("data-tone")).toBe("default");
    expect(screen.getByRole("heading", { level: 2, name: "Devices" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
    expect(region.querySelector("[data-slot=section-footer]")?.textContent).toBe("Hint");
  });

  it("has no header without a title or actions, and an h3 when nested", () => {
    const { container, rerender } = wrap(<Section aria-label="List">body</Section>);
    expect(container.querySelector("h2, h3")).toBeNull();
    rerender(
      <I18nextProvider i18n={i18n}>
        <Section id="x" title="Nested" level={3} tone="destructive">
          body
        </Section>
      </I18nextProvider>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Nested" })).toBeTruthy();
    expect(screen.getByRole("region").getAttribute("data-tone")).toBe("destructive");
  });

  it("groups sections under a labelled heading", () => {
    wrap(
      <SectionGroup id="basic" title="Basic authentication">
        <Section id="pw" title="Password">
          x
        </Section>
      </SectionGroup>,
    );
    expect(screen.getByRole("group", { name: "Basic authentication" })).toBeTruthy();
  });
});

describe("rows", () => {
  it("draws an image, an icon or a single letter in the row tile", () => {
    const { container } = wrap(
      <>
        <RowIcon src="logo.svg" letter="Ignored" />
        <RowIcon icon={UsersIcon} />
        <RowIcon letter="github" />
      </>,
    );
    const tiles = container.querySelectorAll("[data-slot=row-icon]");
    expect(tiles[0].querySelector("img")?.getAttribute("src")).toBe("logo.svg");
    expect(tiles[1].querySelector("svg")).toBeTruthy();
    expect(tiles[2].textContent).toBe("g");
    tiles.forEach((tile) => expect(tile.getAttribute("aria-hidden")).toBe("true"));
  });

  it("shows a title and optional detail line", () => {
    wrap(<RowText titleId="t" title="GitHub" meta="ada" />);
    expect(screen.getByText("GitHub").id).toBe("t");
    expect(screen.getByText("ada")).toBeTruthy();
  });

  it("renders an empty state with an optional hint", () => {
    const { container } = wrap(
      <EmptyRow icon={UsersIcon} message="No groups" description="Ask an admin" />,
    );
    expect(screen.getByText("No groups").className).toContain("font-medium");
    expect(screen.getByText("Ask an admin")).toBeTruthy();
    expect(container.querySelector("svg")).toBeTruthy();
  });
});

describe("FieldRow", () => {
  it("ties the label to its control", () => {
    wrap(
      <FieldRow label="Email" htmlFor="email" hint={<p>Work address</p>} data-testid="email-group">
        <input id="email" />
      </FieldRow>,
    );
    expect(screen.getByLabelText("Email").id).toBe("email");
    expect(screen.getByText("Work address")).toBeTruthy();
    expect(screen.getByTestId("email-group").tagName).toBe("DIV");
  });

  it("uses a fieldset and legend for groups of options", () => {
    wrap(
      <FieldRow label="Colour" asFieldset data-testid="colour-group">
        <label>
          <input type="radio" name="c" /> Red
        </label>
      </FieldRow>,
    );
    const group = screen.getByRole("group", { name: "Colour" });
    expect(group.tagName).toBe("FIELDSET");
  });
});

describe("SaveBar", () => {
  it("is idle until the form changes", () => {
    wrap(<SaveBar dirty={false} onReset={() => {}} />);
    expect(screen.getByTestId("save-status").textContent).toBe("");
    expect((screen.getByTestId("save") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByTestId("cancel") as HTMLButtonElement).disabled).toBe(true);
  });

  it("announces unsaved changes and resets on Cancel", async () => {
    const onReset = vi.fn();
    wrap(<SaveBar dirty onReset={onReset} />);
    expect(screen.getByTestId("save-status").textContent).toBe("You have unsaved changes");
    expect(screen.getByTestId("save-status").getAttribute("aria-live")).toBe("polite");
    expect((screen.getByTestId("save") as HTMLButtonElement).type).toBe("submit");
    await userEvent.click(screen.getByTestId("cancel"));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("locks both buttons while saving", () => {
    wrap(<SaveBar dirty submitting onReset={() => {}} />);
    expect((screen.getByTestId("save") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByTestId("cancel") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("useUnsavedChanges", () => {
  const leave = () => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it("asks before leaving only while there are changes", () => {
    const { rerender, unmount } = renderHook(({ dirty }) => useUnsavedChanges(dirty), {
      initialProps: { dirty: false },
    });
    expect(leave()).toBe(false);
    rerender({ dirty: true });
    expect(leave()).toBe(true);
    rerender({ dirty: false });
    expect(leave()).toBe(false);
    rerender({ dirty: true });
    unmount();
    expect(leave()).toBe(false);
  });
});

describe("credentialIcon", () => {
  it("picks a distinct icon per credential type", () => {
    expect(credentialIcon("password")).toBe(KeyRoundIcon);
    expect(credentialIcon("otp")).toBe(RectangleEllipsisIcon);
    expect(credentialIcon("recovery-authn-codes")).toBe(LifeBuoyIcon);
    expect(credentialIcon("webauthn-passwordless")).toBe(FingerprintPatternIcon);
    expect(credentialIcon("something-custom")).toBe(ShieldCheckIcon);
    // The authenticator app is not drawn as a phone: that icon means a device elsewhere.
    expect(credentialIcon("otp")).not.toBe(SmartphoneIcon);
  });
});

describe("scopeLabel", () => {
  it("capitalises raw scope names for display only", () => {
    expect(scopeLabel("view")).toBe("View");
    expect(scopeLabel({ name: "edit" })).toBe("Edit");
    expect(scopeLabel({ name: "album:view" })).toBe("Album:view");
    expect(scopeLabel("éditer")).toBe("Éditer");
    expect(scopeLabel("")).toBe("");
  });

  it("keeps an admin's display name exactly as written", () => {
    expect(scopeLabel({ name: "view", displayName: "Read only" })).toBe("Read only");
    expect(scopeLabel({ name: "share", displayName: "share with team" })).toBe("share with team");
  });
});
