// Mini-demo for the herdr-shadcn Select group.
// Renders four Selects (default interactive, keyboard-flow, disabled, sm+placeholder)
// and flips booleans in <appHome>/data/results.json as each interaction is
// verified. All state (value/open/highlight/focus handles) lives here — the
// component stays fully controlled.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadSelect, tokens as t } from "./herdr-shadcn.js";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes", disabled: true },
  { value: "pineapple", label: "Pineapple" },
];

// Every test that must pass before "done" flips true.
const WANT = [
  "select-open",
  "select-choose",
  "select-escape",
  "select-enter-open",
  "select-keyboard-enter",
];

const ICONS = { chevron: "mods/select/chevron-down.svg", check: "mods/select/check.svg" };

export default class Mini extends View {
  init(_props, cx) {
    this.a = { value: null, open: false, hi: -1, hint: false };
    this.b = { value: null, open: false, hi: -1, hint: false, escaped: false };
    this.c = { value: "apple", open: false, hi: -1 };
    this.d = { value: null, open: false, hi: -1 };
    this.f = {};
    for (const k of ["a", "b", "c", "d"]) {
      this.f[k] = { trig: cx.focus_handle(), list: cx.focus_handle() };
    }
    this.results = {};
    this.saved = undefined;
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (WANT.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  // Handlers per select. `hint` marks "the open came from the trigger-click
  // path" (which calls on_highlight first); an on_open_change(true) without a
  // preceding highlight is the root opening on Enter.
  hA() {
    const self = this;
    return {
      on_change: (v, c) => {
        self.a.value = v;
        if (v === "banana") self.pass("select-choose", c);
      },
      on_open_change: (open, c) => {
        self.a.open = open;
        if (open) self.pass("select-open", c);
        c.notify();
      },
      on_highlight: (i, c) => { self.a.hi = i; c.notify(); },
      on_dismiss: (_c) => {},
    };
  }

  hB() {
    const self = this;
    return {
      on_change: (v, c) => {
        self.b.value = v;
        if (v === "blueberry") self.pass("select-keyboard-enter", c);
      },
      on_open_change: (open, c) => {
        self.b.open = open;
        if (open) {
          if (self.b.hint) {
            self.b.hint = false; // trigger click opened it
          } else if (self.b.escaped && !self.results["select-enter-open"]) {
            self.pass("select-enter-open", c); // the root opened it on Enter
          }
        }
        c.notify();
      },
      on_highlight: (i, c) => { self.b.hint = true; self.b.hi = i; c.notify(); },
      on_dismiss: (c) => { self.b.escaped = true; self.pass("select-escape", c); },
    };
  }

  hStd(st) {
    const self = this;
    return {
      on_change: (v, c) => { st.value = v; c.notify(); },
      on_open_change: (open, c) => { st.open = open; c.notify(); },
      on_highlight: (i, c) => { st.hi = i; c.notify(); },
      on_dismiss: (_c) => {},
    };
  }

  selectA() {
    return shadSelect({
      id: "sel-a",
      options: FRUITS,
      value: this.a.value,
      open: this.a.open,
      trigger_focus: this.f.a.trig,
      list_focus: this.f.a.list,
      highlighted: this.a.hi,
      placeholder: "Pick a fruit",
      aria: "Main fruit select",
      icons: ICONS,
      content_width: 280,
      width: 280,
      ...this.hA(),
    });
  }

  selectB() {
    return shadSelect({
      id: "sel-b",
      options: FRUITS,
      value: this.b.value,
      open: this.b.open,
      trigger_focus: this.f.b.trig,
      list_focus: this.f.b.list,
      highlighted: this.b.hi,
      placeholder: "Keyboard flow",
      aria: "Keyboard fruit select",
      icons: ICONS,
      content_width: 280,
      width: 280,
      ...this.hB(),
    });
  }

  selectC() {
    return shadSelect({
      id: "sel-c",
      options: FRUITS,
      value: this.c.value,
      open: this.c.open,
      trigger_focus: this.f.c.trig,
      list_focus: this.f.c.list,
      highlighted: this.c.hi,
      disabled: true,
      aria: "Disabled fruit select",
      icons: ICONS,
      content_width: 280,
      width: 280,
      ...this.hStd(this.c),
    });
  }

  selectD() {
    return shadSelect({
      id: "sel-d",
      options: FRUITS,
      value: this.d.value,
      open: this.d.open,
      trigger_focus: this.f.d.trig,
      list_focus: this.f.d.list,
      highlighted: this.d.hi,
      size: "sm",
      placeholder: "Small placeholder",
      aria: "Small fruit select",
      icons: ICONS,
      content_width: 280,
      width: 280,
      ...this.hStd(this.d),
    });
  }

  section(title, el) {
    return v_flex()
      .gap(8)
      .children([
        div().text_sm().font_medium().text_color(t().muted_foreground).child(title),
        h_flex().w(280).child(el),
      ]);
  }

  render(_cx) {
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(36)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Select"),
        this.section("Main — default size, interactive", this.selectA()),
        this.section("Keyboard — Enter/arrows flow", this.selectB()),
        this.section("Disabled — blocks interaction", this.selectC()),
        this.section("Small — sm size + placeholder", this.selectD()),
      ]);
  }
}
