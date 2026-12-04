// toggle-controls mini-demo — every variant of Checkbox, Switch, Toggle,
// ToggleGroup, RadioGroup, Radio, plus interaction tests that flip booleans
// in <appHome>/data/results.json so behavior can be verified without eyes.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadCheckbox as Checkbox, shadSwitch as Switch, shadToggle as Toggle,
  shadToggleGroup as ToggleGroup, shadRadioGroup as RadioGroup,
  shadRadio as Radio, tokens as t,
} from "./herdr-shadcn.js";

export default class Mini extends View {
  init(props, cx) {
    this.state = {
      cb1: false, cbKey: false, cbTerms: true, cbLabel: true,
      sw1: false, sw2: true,
      t1: false, t2: true, tOutline: false,
      tgSingle: "bold", tgMulti: ["italic"],
      radio: "comfortable",
    };
    this.results = {};
    this.keyed = false;
    this.focusCb = cx.focus_handle();
    this.focusTg = cx.focus_handle();
    readTextFile(appHome() + "/data/results.json")
      .then((c) => {
        this.saved = c;
        try { this.results = JSON.parse(c); } catch {}
      })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    this.checkDone();
    this.flush();
    cx.notify();
  }

  // Every interaction test this demo can prove, and the canaries that must
  // stay absent (checkbox_disabled_fired, switch_disabled_fired,
  // toggle_disabled_fired, radio_disabled_fired, radio_broken).
  checkDone() {
    const needed = [
      "checkbox_on", "checkbox_off", "checkbox_label_on", "checkbox_label_off",
      "checkbox_keyboard", "switch_on", "switch_off", "switch_sm_on",
      "toggle_default_on", "toggle_outline_on", "tg_single_italic",
      "tg_single_bold", "tg_single_underline", "tg_single_none",
      "tg_multiple_italic-strike", "tg_multiple_strike", "radio_default",
      "radio_comfortable", "radio_compact", "radio_solo",
    ];
    if (needed.every((k) => this.results[k] === true)) this.results["done"] = true;
  }

  // Writes are serialized: a second pass() in the same tick must not race
  // the first write's expected-snapshot (writeTextFile replaces, it does not
  // append), so pending writes chain and a dirty flag re-flushes at the end.
  flush(retried) {
    if (this.pending) { this.dirty = true; return; }
    this.dirty = false;
    const next = JSON.stringify(this.results, null, 1);
    const snap = this.saved;
    this.pending = writeTextFile(appHome() + "/data/results.json", next, snap)
      .then(() => {
        this.saved = next;
        this.pending = null;
        if (this.dirty) this.flush();
      })
      .catch(() => {
        // the snapshot went stale (a reload, or the file was replaced);
        // re-read and retry once, then give up quietly.
        if (retried) { this.pending = null; return; }
        readTextFile(appHome() + "/data/results.json")
          .then((c) => { this.saved = c; })
          .catch(() => { this.saved = null; })
          .then(() => { this.pending = null; this.flush(true); });
      });
  }

  set(key, value, results, cx) {
    this.state[key] = value;
    if (results) this.pass(results, cx);
    else cx.notify();
  }

  render(cx) {
    const s = this.state;
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Toggle Controls"),
        this.checkboxSection(cx, s),
        this.switchSection(cx, s),
        this.toggleSection(cx, s),
        this.toggleGroupSection(cx, s),
        this.radioSection(cx, s),
        div().text_sm().text_color(t().muted_foreground)
          .child("state: " + JSON.stringify(s)),
      ]);
  }

  checkboxSection(cx, s) {
    return v_flex().id("checkboxes").gap(12).children([
      div().text_lg().font_semibold().child("Checkbox"),
      h_flex().gap(16).items_center().children([
        Checkbox({
          id: "cb1", checked: s.cb1,
          onChange: (v, hcx) => this.set("cb1", v, v ? "checkbox_on" : "checkbox_off", hcx),
          aria: "plain checkbox",
        }),
        Checkbox({ id: "cb2", checked: true, aria: "checked checkbox" }),
        Checkbox({ id: "cb3", checked: false, disabled: true, aria: "disabled checkbox",
          onChange: (_v, hcx) => { this.results["checkbox_disabled_fired"] = true; this.flush(); } }),
        Checkbox({ id: "cb4", checked: true, disabled: true, aria: "disabled checked" }),
        Checkbox({
          id: "cbKey", checked: s.cbKey,
          onChange: (v, hcx) => {
            this.set("cbKey", v, v ? "cbkey_on" : "cbkey_off", hcx);
            if (this.keyed) { this.keyed = false; this.pass("checkbox_keyboard", hcx); }
          },
          aria: "keyboard checkbox",
        }).on_key_down((e, _hcx) => { if (e.key === "space" || e.key === " ") this.keyed = true; }),
        Checkbox({
          id: "cb-label", checked: s.cbLabel, label: "Notify me",
          onChange: (v, hcx) => this.set("cbLabel", v, v ? "checkbox_label_on" : "checkbox_label_off", hcx),
          aria: "labeled checkbox",
        }),
        Checkbox({
          id: "cb-focus", checked: s.cb1, focus_handle: this.focusCb,
          onChange: (v, hcx) => this.set("cb1", v, null, hcx),
          aria: "focus checkbox",
        }),
      ]),
      div().text_sm().child("checkbox state: " + JSON.stringify([s.cb1, s.cbKey, s.cbLabel])),
    ]);
  }

  switchSection(cx, s) {
    return v_flex().id("switches").gap(12).children([
      div().text_lg().font_semibold().child("Switch"),
      h_flex().gap(16).items_center().children([
        Switch({
          id: "sw1", checked: s.sw1,
          onChange: (v, hcx) => this.set("sw1", v, v ? "switch_on" : "switch_off", hcx),
          aria: "plain switch",
        }),
        Switch({ id: "sw2", checked: s.sw2, aria: "checked switch",
          onChange: (v, hcx) => this.set("sw2", v, null, hcx) }),
        Switch({ id: "sw3", checked: true, disabled: true, aria: "disabled switch",
          onChange: (_v, hcx) => { this.results["switch_disabled_fired"] = true; this.flush(); } }),
        Switch({ id: "sw4", checked: false, size: "sm", aria: "small switch",
          onChange: (v, hcx) => this.set("swSmall", v, v ? "switch_sm_on" : "switch_sm_off", hcx) }),
      ]),
      div().text_sm().child("switch state: " + JSON.stringify([s.sw1, s.sw2])),
    ]);
  }

  toggleSection(cx, s) {
    const variants = ["default", "outline"];
    const sizes = ["sm", "default", "lg"];
    return v_flex().id("toggles").gap(12).children([
      div().text_lg().font_semibold().child("Toggle"),
      h_flex().gap(8).items_center().children(
        variants.map((v) =>
          Toggle({
            id: `tg-${v}`, pressed: v === "default" ? s.t1 : s.tOutline, variant: v, label: v,
            onChange: (p, hcx) => this.set(
              v === "default" ? "t1" : "tOutline", p,
              p ? `toggle_${v}_on` : `toggle_${v}_off`, hcx),
            aria: v + " toggle",
          })),
      ),
      h_flex().gap(8).items_center().children(
        sizes.map((z) =>
          Toggle({
            id: `tg-size-${z}`, pressed: s.t2, size: z, label: z,
            onChange: (p, hcx) => this.set("t2", p, null, hcx),
            aria: z + " toggle",
          })),
      ),
      h_flex().gap(8).items_center().children([
        Toggle({ id: "tg-disabled", pressed: true, disabled: true, label: "disabled",
          aria: "disabled toggle",
          onChange: (_v, hcx) => { this.results["toggle_disabled_fired"] = true; this.flush(); } }),
        Toggle({ id: "tg-focused", pressed: s.t1, focus_handle: this.focusTg, label: "focus",
          onChange: (p, hcx) => this.set("t1", p, null, hcx), aria: "focus toggle" }),
      ]),
      div().text_sm().child("toggle state: " + JSON.stringify([s.t1, s.t2, s.tOutline])),
    ]);
  }

  toggleGroupSection(cx, s) {
    return v_flex().id("toggle-groups").gap(12).children([
      div().text_lg().font_semibold().child("ToggleGroup"),
      h_flex().gap(24).items_center().children([
        ToggleGroup({
          id: "tgs", items: [
            { value: "bold", label: "Bold" }, { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
          ],
          value: s.tgSingle, type: "single", aria: "single toggle group",
          onChange: (v, hcx) => {
            this.state.tgSingle = v;
            this.pass(v ? "tg_single_" + v : "tg_single_none", hcx);
          },
        }),
        ToggleGroup({
          id: "tgm", items: [
            { value: "italic", label: "Italic" }, { value: "strike", label: "Strike" },
          ],
          value: s.tgMulti, type: "multiple", variant: "outline",
          aria: "multiple toggle group",
          onChange: (v, hcx) => {
            this.state.tgMulti = v;
            this.pass("tg_multiple_" + (v ?? []).join("-"), hcx);
          },
        }),
      ]),
      div().text_sm().child(
        "groups: " + JSON.stringify([s.tgSingle, s.tgMulti])),
    ]);
  }

  radioSection(cx, s) {
    return v_flex().id("radios").gap(12).children([
      div().text_lg().font_semibold().child("RadioGroup"),
      RadioGroup({
        id: "rg", items: [
          { value: "default", label: "Default" },
          { value: "comfortable", label: "Comfortable" },
          { value: "compact", label: "Compact" },
          { value: "broken", label: "Disabled", disabled: true },
        ],
        value: s.radio, aria: "density radio group",
        onChange: (v, hcx) => {
          this.state.radio = v;
          this.pass("radio_" + v, hcx);
        },
      }),
      h_flex().gap(16).items_center().children([
        Radio({
          id: "rg-solo", checked: this.solo === true, label: "Standalone",
          onChange: (v, hcx) => { this.state.solo = true; this.pass("radio_solo", hcx); },
          aria: "standalone radio",
        }),
        Radio({
          id: "rg-disabled", checked: false, disabled: true, label: "Disabled",
          onChange: (_v, hcx) => { this.results["radio_disabled_fired"] = true; this.flush(); },
          aria: "disabled radio",
        }),
      ]),
      div().text_sm().child("radio: " + JSON.stringify(s.radio)),
    ]);
  }
}
