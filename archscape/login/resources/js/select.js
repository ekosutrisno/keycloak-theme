/*
  shadcn-style Select for the login pages, so dropdowns look and behave the same in every
  browser (a native <select> opens the browser's own menu).

  Each <select> is kept, hidden, as the source of truth: the form still submits it and its
  `change` event still fires (the language picker navigates on it). Next to it we draw a
  button (role="combobox") and a popover list (role="listbox") following the WAI-ARIA
  "select-only combobox" pattern: focus stays on the button and aria-activedescendant
  points at the highlighted option. A `multiple` select gets a multi-select list whose
  options toggle and keep it open.

  Without JavaScript the native <select> is used as before. Opt out with data-native.
  Exposed as window.ArchscapeSelect for tests (tests/select.test.js).
*/
(function (global) {
  "use strict";

  var SELECTOR = "select:not([data-native]):not([data-archscape-select])";
  var CHECK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var CHEVRON =
    '<svg class="kc-dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var counter = 0;

  /** The visible text of an option, trimmed; "" for a blank "no value" option. */
  function optionText(option) {
    return (option.textContent || "").replace(/\s+/g, " ").trim();
  }

  /** What the trigger shows: the chosen labels, joined, or "" when nothing is chosen. */
  function summary(select) {
    return Array.prototype.filter
      .call(select.options, function (option) {
        return option.selected && option.value !== "";
      })
      .map(optionText)
      .join(", ");
  }

  /** Index of the next option (from `from`, in `step` direction) whose text starts with `query`. */
  function typeahead(options, query, from) {
    var q = query.toLowerCase();
    for (var i = 1; i <= options.length; i++) {
      var index = (from + i) % options.length;
      var option = options[index];
      if (!option.disabled && optionText(option).toLowerCase().indexOf(q) === 0) return index;
    }
    return -1;
  }

  /** Next enabled index from `from` moving by `step`, clamped to the ends. */
  function move(options, from, step) {
    var index = from;
    for (var i = 0; i < options.length; i++) {
      var next = index + step;
      if (next < 0 || next >= options.length) return index;
      index = next;
      if (!options[index].disabled) return index;
    }
    return from;
  }

  function enhance(select) {
    if (select.hasAttribute("data-archscape-select")) return select._archscapeSelect;
    var doc = select.ownerDocument;
    var win = doc.defaultView || global;
    var multiple = select.multiple;
    var id = "kc-dd-" + ++counter;
    var placeholder = select.getAttribute("data-placeholder") || "";
    var compact = select.classList.contains("kc-select-compact");

    // The trigger takes over the select's accessible name, state and description.
    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "kc-dd-trigger" + (compact ? " kc-dd-compact" : "");
    trigger.id = id + "-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", id + "-list");
    var labels = Array.prototype.slice.call(select.labels || []);
    labels.forEach(function (label, index) {
      if (!label.id) label.id = id + "-label-" + index;
    });
    var labelledBy = labels.map(function (label) {
      return label.id;
    });
    if (labelledBy.length) trigger.setAttribute("aria-labelledby", labelledBy.join(" "));
    else if (select.getAttribute("aria-label")) {
      trigger.setAttribute("aria-label", select.getAttribute("aria-label"));
    }
    ["aria-describedby", "aria-invalid", "aria-required"].forEach(function (name) {
      var value = select.getAttribute(name);
      if (value) trigger.setAttribute(name, value);
    });
    if (select.required) trigger.setAttribute("aria-required", "true");
    trigger.disabled = select.disabled;

    var value = doc.createElement("span");
    value.className = "kc-dd-value";
    trigger.appendChild(value);
    trigger.insertAdjacentHTML("beforeend", CHEVRON);

    // The list lives in <body> so the card's overflow can't clip it.
    var list = doc.createElement("ul");
    list.className = "kc-dd-list";
    list.id = id + "-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("tabindex", "-1");
    list.hidden = true;
    if (multiple) list.setAttribute("aria-multiselectable", "true");
    if (labelledBy.length) list.setAttribute("aria-labelledby", labelledBy.join(" "));

    var options = Array.prototype.slice.call(select.options);
    var items = options.map(function (option, index) {
      var item = doc.createElement("li");
      item.id = id + "-opt-" + index;
      item.className = "kc-dd-option";
      item.setAttribute("role", "option");
      var text = optionText(option);
      var label = doc.createElement("span");
      label.textContent = text || placeholder || "—";
      if (!text) item.classList.add("kc-dd-option-empty");
      if (option.lang) item.lang = option.lang;
      item.appendChild(label);
      item.insertAdjacentHTML("beforeend", '<span class="kc-dd-check">' + CHECK + "</span>");
      if (option.disabled) item.setAttribute("aria-disabled", "true");
      list.appendChild(item);
      return item;
    });
    doc.body.appendChild(list);

    select.setAttribute("data-archscape-select", "");
    select.classList.add("kc-dd-native");
    select.setAttribute("tabindex", "-1");
    select.setAttribute("aria-hidden", "true");
    select.insertAdjacentElement("afterend", trigger);

    var active = -1;
    var query = "";
    var queryTimer;

    function render() {
      var text = summary(select);
      value.textContent = text || placeholder;
      trigger.toggleAttribute("data-placeholder", !text);
      if (!multiple && !text) {
        // A chosen non-blank option with no text still counts as chosen.
        var chosen = options[select.selectedIndex];
        if (chosen && chosen.value !== "") value.textContent = chosen.value;
      }
      items.forEach(function (item, index) {
        item.setAttribute("aria-selected", options[index].selected ? "true" : "false");
      });
    }

    function highlight(index) {
      active = index;
      items.forEach(function (item, i) {
        item.toggleAttribute("data-active", i === index);
      });
      if (index >= 0) {
        trigger.setAttribute("aria-activedescendant", items[index].id);
        if (items[index].scrollIntoView) items[index].scrollIntoView({ block: "nearest" });
      } else {
        trigger.removeAttribute("aria-activedescendant");
      }
    }

    function place() {
      var rect = trigger.getBoundingClientRect();
      var height = list.offsetHeight;
      var below = win.innerHeight - rect.bottom;
      var up = below < height + 8 && rect.top > below;
      list.setAttribute("data-side", up ? "top" : "bottom");
      list.style.minWidth = rect.width + "px";
      list.style.top = (up ? rect.top - height - 4 : rect.bottom + 4) + "px";
      // Align to the trigger's start edge, but stay inside the viewport.
      var rtl = win.getComputedStyle && win.getComputedStyle(trigger).direction === "rtl";
      var width = list.offsetWidth;
      var left = rtl ? rect.right - width : rect.left;
      left = Math.max(8, Math.min(left, win.innerWidth - width - 8));
      list.style.left = left + "px";
    }

    function isOpen() {
      return !list.hidden;
    }

    function open(index) {
      if (trigger.disabled || isOpen()) return;
      list.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      place();
      var start = index;
      if (start === undefined) {
        start = select.selectedIndex >= 0 ? select.selectedIndex : move(options, -1, 1);
      }
      highlight(start);
      win.addEventListener("resize", place);
      win.addEventListener("scroll", place, true);
      doc.addEventListener("pointerdown", outside, true);
    }

    function close(refocus) {
      if (!isOpen()) return;
      list.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      highlight(-1);
      win.removeEventListener("resize", place);
      win.removeEventListener("scroll", place, true);
      doc.removeEventListener("pointerdown", outside, true);
      if (refocus) trigger.focus();
    }

    function outside(event) {
      if (!trigger.contains(event.target) && !list.contains(event.target)) close(false);
    }

    function choose(index) {
      var option = options[index];
      if (!option || option.disabled) return;
      if (multiple) {
        option.selected = !option.selected;
        highlight(index); // keyboard picks up where the pointer left off
      } else {
        var changed = select.selectedIndex !== index;
        select.selectedIndex = index;
        close(true);
        if (!changed) return;
      }
      render();
      select.dispatchEvent(new win.Event("input", { bubbles: true }));
      select.dispatchEvent(new win.Event("change", { bubbles: true }));
    }

    trigger.addEventListener("click", function () {
      if (isOpen()) close(true);
      else open();
    });

    trigger.addEventListener("keydown", function (event) {
      var key = event.key;
      if (!isOpen()) {
        if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
          event.preventDefault();
          open(key === "ArrowUp" ? move(options, options.length, -1) : undefined);
        } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          // Typing on a closed single select picks the match directly, like a native one.
          if (!multiple) {
            query += key;
            clearTimeout(queryTimer);
            queryTimer = setTimeout(function () {
              query = "";
            }, 500);
            var match = typeahead(options, query, select.selectedIndex);
            if (match >= 0 && match !== select.selectedIndex) {
              select.selectedIndex = match;
              render();
              select.dispatchEvent(new win.Event("change", { bubbles: true }));
            }
          }
        }
        return;
      }
      if (key === "ArrowDown") highlight(move(options, active, 1));
      else if (key === "ArrowUp") highlight(move(options, active, -1));
      else if (key === "Home") highlight(move(options, -1, 1));
      else if (key === "End") highlight(move(options, options.length, -1));
      else if (key === "Enter" || (key === " " && !query)) choose(active);
      else if (key === "Escape") close(true);
      else if (key === "Tab") {
        close(false);
        return; // let focus move on
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        query += key;
        clearTimeout(queryTimer);
        queryTimer = setTimeout(function () {
          query = "";
        }, 500);
        var found = typeahead(options, query, active);
        if (found >= 0) highlight(found);
      } else {
        return;
      }
      event.preventDefault();
    });

    trigger.addEventListener("blur", function (event) {
      if (!list.contains(event.relatedTarget)) close(false);
    });

    // Clicks choose without taking focus from the trigger.
    list.addEventListener("mousedown", function (event) {
      event.preventDefault();
    });
    list.addEventListener("click", function (event) {
      var item = event.target.closest && event.target.closest(".kc-dd-option");
      if (item) choose(items.indexOf(item));
    });
    list.addEventListener("mousemove", function (event) {
      var item = event.target.closest && event.target.closest(".kc-dd-option");
      if (item && items.indexOf(item) !== active && !item.hasAttribute("aria-disabled")) {
        highlight(items.indexOf(item));
      }
    });

    // A click on the <label> focuses the trigger, as it would the select.
    labels.forEach(function (label) {
      label.addEventListener("click", function (event) {
        event.preventDefault();
        trigger.focus();
      });
    });

    // Changes made to the select from code (form reset, scripts) show up too.
    select.addEventListener("change", render);
    if (select.form) {
      select.form.addEventListener("reset", function () {
        setTimeout(render);
      });
    }

    render();
    var api = { trigger: trigger, list: list, open: open, close: close, render: render };
    select._archscapeSelect = api;
    return api;
  }

  function enhanceAll(root) {
    var scope = root || global.document;
    return Array.prototype.map.call(scope.querySelectorAll(SELECTOR), enhance);
  }

  global.ArchscapeSelect = {
    enhance: enhance,
    enhanceAll: enhanceAll,
    summary: summary,
    typeahead: typeahead,
    move: move,
  };

  if (!global.__ARCHSCAPE_SELECT_MANUAL__ && global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", function () {
        enhanceAll();
      });
    } else {
      enhanceAll();
    }
  }
})(window);
