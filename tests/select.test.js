import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

// select.js is a classic script: importing it runs it and sets window.ArchscapeSelect.
async function load() {
  vi.resetModules();
  window.__ARCHSCAPE_SELECT_MANUAL__ = true;
  await import("../archscape/login/resources/js/select.js?" + Math.random());
  return window.ArchscapeSelect;
}

function mount(html) {
  document.body.innerHTML = html;
  return document.querySelector("select");
}

const key = (target, k, init = {}) =>
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }),
  );

const LOCALE = `
  <label for="locale">Languages</label>
  <select id="locale" class="kc-select kc-select-compact" aria-describedby="hint">
    <option value="/de">Deutsch</option>
    <option value="/en" selected>English</option>
    <option value="/es">Español</option>
    <option value="/fr" disabled>Français</option>
    <option value="/it">Italiano</option>
  </select>`;

const PROFILE = `
  <form>
    <label for="dept">Department</label>
    <select id="dept" name="dept" data-placeholder="Select an option" aria-invalid="true" required>
      <option value=""></option>
      <option value="eng">Engineering</option>
      <option value="ops">Operations</option>
    </select>
  </form>`;

let ArchscapeSelect;
beforeEach(async () => {
  ArchscapeSelect = await load();
});

afterEach(() => {
  document.body.innerHTML = "";
  delete window.ArchscapeSelect;
  delete window.__ARCHSCAPE_SELECT_MANUAL__;
});

describe("helpers", () => {
  it("summarises the chosen options, ignoring the blank one", () => {
    const select = mount(PROFILE);
    expect(ArchscapeSelect.summary(select)).toBe("");
    select.value = "ops";
    expect(ArchscapeSelect.summary(select)).toBe("Operations");
  });

  it("finds options by typed prefix, wrapping and skipping disabled ones", () => {
    const options = Array.from(mount(LOCALE).options);
    expect(ArchscapeSelect.typeahead(options, "it", 0)).toBe(4);
    expect(ArchscapeSelect.typeahead(options, "D", 2)).toBe(0); // wraps around
    expect(ArchscapeSelect.typeahead(options, "fr", 0)).toBe(-1); // disabled
    expect(ArchscapeSelect.typeahead(options, "zz", 0)).toBe(-1);
  });

  it("moves to the next enabled option and stops at the ends", () => {
    const options = Array.from(mount(LOCALE).options);
    expect(ArchscapeSelect.move(options, 2, 1)).toBe(4); // skips disabled Français
    expect(ArchscapeSelect.move(options, 4, 1)).toBe(4);
    expect(ArchscapeSelect.move(options, 0, -1)).toBe(0);
    expect(ArchscapeSelect.move(options, -1, 1)).toBe(0);
  });
});

describe("enhance", () => {
  it("hides the select and adds an accessible combobox in its place", () => {
    const select = mount(LOCALE);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    expect(select.getAttribute("aria-hidden")).toBe("true");
    expect(select.tabIndex).toBe(-1);
    expect(select.nextElementSibling).toBe(trigger);
    expect(trigger.getAttribute("role")).toBe("combobox");
    expect(trigger.classList.contains("kc-dd-compact")).toBe(true);
    expect(trigger.getAttribute("aria-labelledby")).toBe(document.querySelector("label").id);
    expect(trigger.getAttribute("aria-describedby")).toBe("hint");
    expect(trigger.textContent).toBe("English");
    expect(list.parentElement).toBe(document.body);
    expect(list.hidden).toBe(true);
    expect(list.querySelectorAll("[role=option]")).toHaveLength(5);
    expect(list.querySelector("[aria-disabled]").textContent).toBe("Français");
  });

  it("does not enhance a select twice, and skips data-native", () => {
    mount(LOCALE + "<select data-native><option>x</option></select>");
    expect(ArchscapeSelect.enhanceAll()).toHaveLength(1);
    expect(ArchscapeSelect.enhanceAll()).toHaveLength(0);
    expect(document.querySelectorAll(".kc-dd-trigger")).toHaveLength(1);
  });

  it("shows the placeholder and carries the invalid and required state", () => {
    const { trigger, list } = ArchscapeSelect.enhance(mount(PROFILE));
    expect(trigger.textContent).toBe("Select an option");
    expect(trigger.hasAttribute("data-placeholder")).toBe(true);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("aria-required")).toBe("true");
    expect(list.querySelector(".kc-dd-option-empty").textContent).toBe("Select an option");
  });

  it("is disabled when the select is", () => {
    const select = mount(PROFILE);
    select.disabled = true;
    const { trigger, list } = ArchscapeSelect.enhance(select);
    expect(trigger.disabled).toBe(true);
    trigger.click();
    expect(list.hidden).toBe(true);
  });
});

describe("mouse", () => {
  it("opens on click, marks the chosen option, and picks another", () => {
    const select = mount(LOCALE);
    const changes = vi.fn();
    select.addEventListener("change", changes);
    const { trigger, list } = ArchscapeSelect.enhance(select);

    trigger.click();
    expect(list.hidden).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const options = list.querySelectorAll("[role=option]");
    expect(options[1].getAttribute("aria-selected")).toBe("true");
    expect(trigger.getAttribute("aria-activedescendant")).toBe(options[1].id);

    options[2].click();
    expect(select.value).toBe("/es");
    expect(changes).toHaveBeenCalledOnce();
    expect(trigger.textContent).toBe("Español");
    expect(list.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("does not fire change when the same option is picked", () => {
    const select = mount(LOCALE);
    const changes = vi.fn();
    select.addEventListener("change", changes);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    trigger.click();
    list.querySelectorAll("[role=option]")[1].click();
    expect(changes).not.toHaveBeenCalled();
    expect(list.hidden).toBe(true);
  });

  it("closes on a click outside", () => {
    const { trigger, list } = ArchscapeSelect.enhance(mount(LOCALE));
    trigger.click();
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(list.hidden).toBe(true);
  });

  it("focuses the trigger when its label is clicked", () => {
    const { trigger } = ArchscapeSelect.enhance(mount(PROFILE));
    document.querySelector("label").click();
    expect(document.activeElement).toBe(trigger);
  });
});

describe("keyboard", () => {
  it("opens with ArrowDown, moves, skips disabled options, and picks with Enter", () => {
    const select = mount(LOCALE);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    trigger.focus();
    key(trigger, "ArrowDown");
    expect(list.hidden).toBe(false);
    key(trigger, "ArrowDown"); // Español
    key(trigger, "ArrowDown"); // skips Français → Italiano
    const active = trigger.getAttribute("aria-activedescendant");
    expect(document.getElementById(active).textContent).toBe("Italiano");
    key(trigger, "Enter");
    expect(select.value).toBe("/it");
    expect(list.hidden).toBe(true);
  });

  it("supports Home, End, type-ahead and Escape", () => {
    const select = mount(LOCALE);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    key(trigger, "Enter");
    key(trigger, "End");
    expect(document.getElementById(trigger.getAttribute("aria-activedescendant")).textContent).toBe(
      "Italiano",
    );
    key(trigger, "Home");
    expect(document.getElementById(trigger.getAttribute("aria-activedescendant")).textContent).toBe(
      "Deutsch",
    );
    key(trigger, "e");
    expect(document.getElementById(trigger.getAttribute("aria-activedescendant")).textContent).toBe(
      "English",
    );
    key(trigger, "Escape");
    expect(list.hidden).toBe(true);
    expect(select.value).toBe("/en"); // unchanged
  });

  it("opens on ArrowUp at the last option, and closes on Tab", () => {
    const { trigger, list } = ArchscapeSelect.enhance(mount(LOCALE));
    key(trigger, "ArrowUp");
    expect(document.getElementById(trigger.getAttribute("aria-activedescendant")).textContent).toBe(
      "Italiano",
    );
    key(trigger, "Tab");
    expect(list.hidden).toBe(true);
  });

  it("picks by typing while closed, like a native select", () => {
    const select = mount(LOCALE);
    const changes = vi.fn();
    select.addEventListener("change", changes);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    key(trigger, "d");
    expect(select.value).toBe("/de");
    expect(trigger.textContent).toBe("Deutsch");
    expect(changes).toHaveBeenCalledOnce();
    expect(list.hidden).toBe(true);
  });
});

describe("multiple", () => {
  it("toggles options, stays open and lists every choice", () => {
    const select = mount(`
      <label for="langs">Languages</label>
      <select id="langs" multiple data-placeholder="Select an option">
        <option value="a">Alpha</option>
        <option value="b">Beta</option>
        <option value="c">Gamma</option>
      </select>`);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    expect(list.getAttribute("aria-multiselectable")).toBe("true");
    expect(trigger.textContent).toBe("Select an option");
    trigger.click();
    const options = list.querySelectorAll("[role=option]");
    options[0].click();
    options[2].click();
    expect(list.hidden).toBe(false);
    expect(Array.from(select.selectedOptions).map((o) => o.value)).toEqual(["a", "c"]);
    expect(trigger.textContent).toBe("Alpha, Gamma");
    key(trigger, " "); // toggles the highlighted option (Gamma) off again
    expect(trigger.textContent).toBe("Alpha");
  });
});

describe("sync", () => {
  it("follows changes made to the select from code and form resets", async () => {
    const select = mount(PROFILE);
    const { trigger } = ArchscapeSelect.enhance(select);
    select.value = "eng";
    select.dispatchEvent(new Event("change"));
    expect(trigger.textContent).toBe("Engineering");
    select.form.reset();
    await new Promise((resolve) => setTimeout(resolve));
    expect(trigger.textContent).toBe("Select an option");
  });

  it("still submits the native value", () => {
    const select = mount(PROFILE);
    const { trigger, list } = ArchscapeSelect.enhance(select);
    trigger.click();
    list.querySelectorAll("[role=option]")[1].click();
    expect(new FormData(select.form).get("dept")).toBe("eng");
  });
});
