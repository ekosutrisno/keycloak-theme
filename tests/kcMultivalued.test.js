import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

// kcMultivalued.js renders its buttons as soon as it is imported,
// so every test sets up the DOM first and then imports a fresh copy.
async function load(html) {
  document.body.innerHTML = html;
  vi.resetModules();
  await import("../archscape/login/resources/js/kcMultivalued.js");
}

const inputs = () => Array.from(document.querySelectorAll("[data-kcMultivalued]"));
const button = (id) => document.getElementById(id);

describe("kcMultivalued", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("adds only an 'Add value' button when there is one value", async () => {
    await load('<input name="phone" data-kcMultivalued value="1">');

    expect(inputs().map((el) => el.id)).toEqual(["phone-0"]);
    expect(button("kc-add-phone-0")?.textContent).toBe("Add value");
    expect(button("kc-remove-phone-0")).toBeNull();
  });

  it("adds a new empty value when 'Add value' is clicked", async () => {
    await load('<input name="phone" data-kcMultivalued value="1">');

    button("kc-add-phone-0")?.click();

    expect(inputs().map((el) => [el.id, el.value])).toEqual([
      ["phone-0", "1"],
      ["phone-1", ""],
    ]);
    // Only the last value gets the add button; every value can be removed.
    expect(button("kc-add-phone-0")).toBeNull();
    expect(button("kc-add-phone-1")).not.toBeNull();
    expect(button("kc-remove-phone-0")).not.toBeNull();
    expect(button("kc-remove-phone-1")).not.toBeNull();
  });

  it("removes a value and renumbers the rest", async () => {
    await load(
      '<input name="phone" data-kcMultivalued value="a">' +
        '<input name="phone" data-kcMultivalued value="b">' +
        '<input name="phone" data-kcMultivalued value="c">',
    );

    button("kc-remove-phone-0")?.click();

    expect(inputs().map((el) => [el.id, el.value])).toEqual([
      ["phone-0", "b"],
      ["phone-1", "c"],
    ]);
    expect(button("kc-remove-phone-2")).toBeNull();
  });

  it("keeps separate attributes independent", async () => {
    await load(
      '<input name="phone" data-kcMultivalued value="1">' +
        '<input name="email" data-kcMultivalued value="a@example.test">',
    );

    expect(button("kc-add-phone-0")).not.toBeNull();
    expect(button("kc-add-email-0")).not.toBeNull();
  });

  it("styles the buttons with the theme's Tailwind classes", async () => {
    await load('<input name="phone" data-kcMultivalued value="1">');

    const add = button("kc-add-phone-0");
    expect(add?.getAttribute("type")).toBe("button");
    expect(add?.className).toContain("rounded-sm");
  });
});
