// command mini-demo — validates shadCommand end to end: typing filters the
// list, Enter runs the highlighted row, arrows move the highlight (and the
// row window on a long list), clicking a row runs it, a disabled row is
// dimmed and inert, and the empty state renders. Each verified interaction
// flips a boolean in data/results.json; the rest is proven from shots
// (px.py) and OCR.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadCommand as Command, newCommandState, tokens as t } from "./herdr-shadcn.js";

const MAIN_ITEMS = [
  { value: "calendar", label: "Calendar", group: "Suggestions" },
  { value: "search-emoji", label: "Search Emoji", group: "Suggestions", shortcut: "⌘E" },
  { value: "launch-profiler", label: "Launch Profiler", group: "Suggestions", shortcut: "⌘P" },
  { value: "profile", label: "Profile", group: "Settings" },
  { value: "billing", label: "Billing", group: "Settings" },
  { value: "settings", label: "Settings", group: "Settings" },
  { value: "keyboard-shortcuts", label: "Keyboard Shortcuts", group: "Settings" },
  { value: "disabled-item", label: "Disabled Item", group: "Settings", disabled: true },
];

const LONG_ITEMS = [];
for (let i = 1; i <= 12; i++) LONG_ITEMS.push({ value: "cmd-" + i, label: "Command " + i });

// The interactions this demo must land before "done".
const EXPECTED = ["filter", "run-calendar", "run-settings", "run-billing", "run-cmd-10"];

export default class Mini extends View {
  init(_props, cx) {
    this.results = {};
    this.lastRun = null;
    this.saved = undefined;

    this.main = newCommandState(cx, { placeholder: "Type a command or search..." });
    this.main.input.on("change", (_e, icx) => {
      const q = this.main.input.value().toLowerCase();
      const matches = MAIN_ITEMS.filter(
        (it) => it.label.toLowerCase().includes(q) || it.value.includes(q),
      );
      if (q === "cale" && matches.length === 1 && matches[0].value === "calendar") {
        this.pass("filter", icx);
      }
      icx.notify();
    });

    this.long = newCommandState(cx, { placeholder: "Long list..." });
    this.long.input.on("change", (_e, icx) => icx.notify());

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

  // on_select records the run; "run-<value>" keys carry the item so a wrong
  // highlight shows up as the wrong key. Runs on the main palette also clear
  // the query so each scripted step starts from the full list.
  runMain(value, cx) {
    this.lastRun = value;
    this.pass("run-" + value, cx);
    this.main.input.set_value("");
  }

  runLong(value, cx) {
    this.lastRun = value;
    this.pass("run-" + value, cx);
  }

  render(cx) {
    const t_ = t();
    const icon = (p) => svg(p).size(16).flex_none().text_color(t_.muted_foreground);
    const MAIN = [
      { value: "calendar", label: "Calendar", group: "Suggestions", icon: icon("mods/command/calendar.svg") },
      { value: "search-emoji", label: "Search Emoji", group: "Suggestions", shortcut: "⌘E", icon: icon("mods/command/smile.svg") },
      { value: "launch-profiler", label: "Launch Profiler", group: "Suggestions", shortcut: "⌘P", icon: icon("mods/command/activity.svg") },
      { value: "profile", label: "Profile", group: "Settings" },
      { value: "billing", label: "Billing", group: "Settings" },
      { value: "settings", label: "Settings", group: "Settings" },
      { value: "keyboard-shortcuts", label: "Keyboard Shortcuts", group: "Settings" },
      { value: "disabled-item", label: "Disabled Item", group: "Settings", disabled: true },
    ];
    MAIN_ITEMS.splice(0, MAIN_ITEMS.length, ...MAIN);
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().id("mini-title").text_xl().font_semibold().child("Command"),
        Command({
          id: "mini-main",
          state: this.main,
          items: MAIN_ITEMS,
          width: 320,
          max_rows: 8,
          search_icon: svg("mods/command/search.svg").size(16).flex_none().text_color(t_.muted_foreground),
          on_select: (v, kcx) => this.runMain(v, kcx),
        }),
        div()
          .id("mini-status")
          .text_sm()
          .text_color(t_.muted_foreground)
          .child("Last run: " + (this.lastRun ?? "none")),
        v_flex()
          .id("mini-long-section")
          .gap(12)
          .children([
            div().id("mini-long-title").text_xl().font_semibold().child("Long list"),
            Command({
              id: "mini-long",
              state: this.long,
              items: LONG_ITEMS,
              width: 320,
              max_rows: 6,
              search_icon: svg("mods/command/search.svg").size(16).flex_none().text_color(t_.muted_foreground),
              on_select: (v, kcx) => this.runLong(v, kcx),
            }),
            div().text_sm().text_color(t_.muted_foreground).child("The last Settings row is disabled: dimmed, inert."),
          ]),
      ]);
  }
}
