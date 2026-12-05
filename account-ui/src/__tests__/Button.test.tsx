import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Button, buttonVariants } from "@/components/ui/button";

afterEach(cleanup);

describe("Button (Archscape style)", () => {
  it("is a plain button by default, with its variant and size exposed", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.dataset.variant).toBe("default");
    expect(button.dataset.size).toBe("default");
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("h-9");
  });

  it("keeps an explicit submit type", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });

  it("shares the focus ring, press and transparent border across variants", () => {
    for (const variant of ["default", "outline", "ghost", "secondary", "destructive"] as const) {
      const classes = buttonVariants({ variant });
      expect(classes, variant).toContain("focus-visible:ring-3");
      expect(classes, variant).toContain("focus-visible:ring-ring/50");
      expect(classes, variant).toContain("active:not-aria-[haspopup]:translate-y-px");
      expect(classes, variant).toContain("rounded-md");
    }
  });

  it("tints the destructive variant instead of filling it", () => {
    const classes = buttonVariants({ variant: "destructive" });
    expect(classes).toContain("bg-destructive/10");
    expect(classes).toContain("text-destructive");
    expect(classes).not.toContain("text-white");
  });

  it("draws outline buttons on the border colour with a light shadow", () => {
    const classes = buttonVariants({ variant: "outline" });
    expect(classes).toContain("border-border");
    expect(classes).toContain("shadow-xs");
    expect(classes).toContain("hover:bg-muted");
  });

  it("has Archscape's sizes", () => {
    expect(buttonVariants({ size: "sm" })).toContain("h-8");
    expect(buttonVariants({ size: "xs" })).toContain("h-6");
    expect(buttonVariants({ size: "icon-sm" })).toContain("size-8");
    expect(buttonVariants({ size: "icon-lg" })).toContain("size-10");
  });

  it("renders its child element with asChild, without a type", () => {
    render(
      <Button asChild variant="link">
        <a href="/x">Go</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("type")).toBeNull();
    expect(link.dataset.variant).toBe("link");
  });
});
