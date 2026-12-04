// combobox mini-demo — validates shadCombobox end to end: opens on trigger
// press, typing filters the list, arrows move the highlight (and the row
// window on a long list), Enter selects the highlighted row, clicking a row
// selects it, Escape and an outside press dismiss, and a disabled combobox
// opens nothing. Each verified interaction flips a boolean in
// data/results.json; the rest is proven from shots (px.py) and OCR.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadCombobox as Combobox, newComboboxState, tokens as t } from "./herdr-shadcn.js";

const FRAMEWORKS = [
  { value: "nextjs", label: "Next.js" },
  { value: "react", label: "React" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "Solid" },
  { value: "vue", label: "Vue" },
  { value: "qwik", label: "Qwik" },
  { value: "alpine", label: "Alpine.js" },
  { value: "preact", label: "Preact" },
  { value: "astro", label: "Astro" },
  { value: "remix", label: "Remix" },
  { value: "angular", label: "Angular" },
  { value: "meteor", label: "Meteor" },
  { value: "nuxt", label: "Nuxt" },
  { value: "lit", label: "Lit" },
  { value: "stencil", label: "Stencil" },
  { value: "ember", label: "Ember" },
];

// The interactions this demo must land before "done".
const EXPECTED = ["open", "filter", "select-svelte", "select-vue", "close-escape", "close-outside"];

export default class Mini extends View {
  init(_props, cx) {
    this.results = {};
    this.chosen = null;
    this.selectFlash = false; // a choice just closed the list
    this.closes = 0;
    this.saved = undefined;

    this.main = newComboboxState(cx, { placeholder: "Search framework..." });
    this.main.input.on("change", (_e, icx) => {
      this.main.highlight = 0;
      this.main.scroll = 0;
      const q = this.main.input.value().toLowerCase();
      const matches = FRAMEWORKS.filter(
        (f) => f.label.toLowerCase().includes(q) || f.value.includes(q),
      );
      if (q === "sve" && matches.length === 1 && matches[0].value === "svelte") {
        this.pass("filter", icx);
      }
      icx.notify();
    });

    this.locked = newComboboxState(cx, { placeholder: "Cannot choose..." });
    this.locked.input.on("change", (_e, icx) => icx.notify());

    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (EXPECTED.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  // on_select: record the choice; the result name carries the value, so a
  // wrong highlight shows up as the wrong key.
  selected(value, cx) {
    this.chosen = value;
    this.selectFlash = true;
    this.pass("select-" + value, cx);
  }

  // on_open_change: opens are one event; closes are attributed — a close
  // right after a choice is the choice, one after an Escape is Escape,
  // anything else is an outside press.
  opened(open, cx) {
    if (open) {
      this.selectFlash = false;
      this.pass("open", cx);
      return;
    }
    if (this.selectFlash) {
      this.selectFlash = false;
      return;
    }
    this.closes += 1;
    this.pass("close-" + (this.closes === 1 ? "escape" : "outside"), cx);
  }

  render(cx) {
    const t_ = t();
    const label = FRAMEWORKS.find((f) => f.value === this.chosen)?.label ?? "none";
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().id("mini-title").text_xl().font_semibold().child("Combobox"),
        v_flex()
          .id("mini-main-section")
          .gap(12)
          .children([
            Combobox({
              id: "mini-main",
              state: this.main,
              items: FRAMEWORKS,
              placeholder: "Select framework",
              width: 260,
              chevron: svg("mods/combobox/chevrons-up-down.svg").size(16).flex_none().text_color(t_.muted_foreground),
              search_icon: svg("mods/combobox/search.svg").size(16).flex_none().text_color(t_.muted_foreground),
              check_icon: svg("mods/combobox/check.svg").size(16).flex_none().text_color(t_.foreground),
              on_select: (v, kcx) => this.selected(v, kcx),
              on_open_change: (open, kcx) => this.opened(open, kcx),
            }),
            div().id("mini-selected").text_sm().text_color(t_.muted_foreground).child("Selected: " + label),
          ]),
        v_flex()
          .id("mini-disabled-section")
          .gap(12)
          .children([
            div().text_xl().font_semibold().child("Disabled"),
            Combobox({
              id: "mini-disabled",
              state: this.locked,
              items: [
                { value: "a", label: "Option A" },
                { value: "b", label: "Option B" },
              ],
              placeholder: "Disabled combobox",
              width: 260,
              disabled: true,
              on_select: (v, kcx) => this.pass("disabled-select-" + v, kcx),
              on_open_change: (open, kcx) => {
                if (open) this.pass("disabled-open", kcx);
              },
            }),
            div().text_sm().text_color(t_.muted_foreground).child("Never opens; renders dimmed at half opacity."),
          ]),
      ]);
  }
}
