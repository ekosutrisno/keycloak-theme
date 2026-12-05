import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Input, inputClasses } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

afterEach(cleanup);

describe("Input (Archscape style)", () => {
  it("has the compact outline, radius, shadow and focus ring", () => {
    for (const token of [
      "h-9",
      "rounded-md",
      "border-input",
      "shadow-xs",
      "px-2.5",
      "focus-visible:border-ring",
      "focus-visible:ring-3",
      "focus-visible:ring-ring/50",
      "dark:bg-input/30",
    ]) {
      expect(inputClasses, token).toContain(token);
    }
  });

  it("keeps a red ring on invalid fields and fades disabled ones", () => {
    expect(inputClasses).toContain("aria-invalid:ring-3");
    expect(inputClasses).toContain("aria-invalid:ring-destructive/20");
    expect(inputClasses).toContain("disabled:opacity-50");
  });

  it("uses 16px text on phones and 14px from md up (no iOS zoom)", () => {
    expect(inputClasses).toContain("text-base");
    expect(inputClasses).toContain("md:text-sm");
  });

  it("renders with its slot and merges extra classes", () => {
    render(<Input aria-label="Name" className="max-w-xs" />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.dataset.slot).toBe("input");
    expect(input.className).toContain("max-w-xs");
    expect(input.className).toContain("h-9");
  });

  it("drops the outline for range inputs", () => {
    render(<Input type="range" aria-label="Level" />);
    expect(screen.getByRole("slider").className).toContain("border-0");
  });

  it("shares the same look with Textarea, but grows", () => {
    render(<Textarea aria-label="Notes" />);
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea.className).toContain("border-input");
    expect(textarea.className).toContain("min-h-16");
    expect(textarea.className).toContain("h-auto");
  });
});
