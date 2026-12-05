import { act, cleanup, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Toaster, toastClassNames, toastIcons } from "@/components/ui/sonner";

afterEach(() => {
  toast.dismiss();
  cleanup();
});

describe("Toaster (Archscape alert style)", () => {
  it("has an outline icon in the status colour for every toast type", () => {
    expect(Object.keys(toastIcons).sort()).toEqual(
      ["error", "info", "loading", "success", "warning"].sort(),
    );
    expect(toastIcons.success.props.className).toContain("text-success");
    expect(toastIcons.warning.props.className).toContain("text-warning");
    expect(toastIcons.error.props.className).toContain("text-destructive");
    for (const icon of Object.values(toastIcons)) {
      expect(icon.props["aria-hidden"]).toBe("true");
    }
  });

  it("draws neutral cards, and errors as a soft red callout", () => {
    expect(toastClassNames.toast).toContain("bg-card!");
    expect(toastClassNames.toast).toContain("border-border!");
    expect(toastClassNames.error).toContain("text-destructive!");
    expect(toastClassNames.error).toContain("var(--destructive)_5%");
  });

  it("renders a toast with its title and our icon", async () => {
    render(<Toaster />);
    await act(async () => {
      toast.success("Saved");
    });
    const title = await screen.findByText("Saved");
    const item = title.closest("[data-sonner-toast]");
    expect(item).not.toBeNull();
    expect(item?.querySelector("svg.text-success")).not.toBeNull();
    expect(item?.getAttribute("data-rich-colors")).not.toBe("true");
  });
});
