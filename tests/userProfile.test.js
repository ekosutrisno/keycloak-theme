import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

async function load() {
  vi.resetModules();
  return import("../archscape/login/resources/js/userProfile.js");
}

// MutationObserver callbacks run as microtasks.
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("registerElementAnnotatedBy", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("calls onAdd for annotated elements already on the page", async () => {
    document.body.innerHTML = '<input id="a" data-numberFormat="x"><input id="b">';
    const { registerElementAnnotatedBy } = await load();
    const onAdd = vi.fn();

    registerElementAnnotatedBy({ name: "numberFormat", onAdd });

    expect(onAdd).toHaveBeenCalledOnce();
    expect(onAdd.mock.calls[0][0].id).toBe("a");
  });

  it("calls onAdd for annotated inputs added later", async () => {
    const { registerElementAnnotatedBy } = await load();
    const onAdd = vi.fn();
    registerElementAnnotatedBy({ name: "numberFormat", onAdd });

    const wrapper = document.createElement("div");
    wrapper.innerHTML = '<input id="late" data-numberFormat="x">';
    document.body.append(wrapper);
    await flush();

    expect(onAdd).toHaveBeenCalledOnce();
    expect(onAdd.mock.calls[0][0].id).toBe("late");
  });

  it("runs the cleanup function when the element is removed", async () => {
    document.body.innerHTML = '<input id="a" data-numberFormat="x">';
    const { registerElementAnnotatedBy } = await load();
    const cleanup = vi.fn();
    registerElementAnnotatedBy({ name: "numberFormat", onAdd: () => cleanup });

    document.getElementById("a")?.remove();
    await flush();

    expect(cleanup).toHaveBeenCalledOnce();
  });
});
