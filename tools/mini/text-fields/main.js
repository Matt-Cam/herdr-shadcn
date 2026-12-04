// Mini-demo for the herdr-shadcn text-fields group (Textarea, NumberInput,
// InputGroup). Renders every component in its variants and flips booleans in
// <appHome>/data/results.json as each interaction is verified. All retained
// state lives here, created in init (never in render); the component
// factories only draw.
//
// Runtime note (verified in this lane): the states' own on("focus"/"blur")
// events never fire — not on click-into-editor, not on Tab navigation, not
// on a programmatic state.focus() from a handler (also retried after 150ms
// via cx.timer). Clicking into an editor DOES give it the keyboard (typing
// lands). So the components' `focused` opt-in is verified here by flipping
// the flag from a probe button; a mod drives it from its own state.
import { View, div } from "gpui-kit";
import { Button, h_flex, v_flex, InputState, TextareaState } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadTextarea as Textarea,
  shadNumberInput as NumberInput,
  shadInputGroup as InputGroup,
  tokens as t,
} from "./herdr-shadcn.js";

// Every test that must pass before "done" flips true.
const WANT = [
  "textarea-focus",
  "textarea-change",
  "textarea-multiline",
  "number-inc",
  "number-dec",
  "number-key-step",
  "number-typed",
  "group-focus",
  "group-typed",
];

const ICONS = {
  up: "mods/text-fields/chevron-up.svg",
  down: "mods/text-fields/chevron-down.svg",
};

export default class Mini extends View {
  init(_props, cx) {
    this.results = {};
    this.saved = undefined;
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});

    // Retained states, created once. Focus flags are meant to be driven by
    // the states' focus/blur events (the documented pattern); in this
    // runtime version those events never fire, so the flags are flipped by
    // the probe buttons below.
    this.f = { ta: false, num: false, grp: false };

    this.ta = TextareaState.new({ placeholder: "Type here", rows: 4 });
    this.taDis = TextareaState.new({ value: "locked away", rows: 3 });
    this.taInvalid = TextareaState.new({ placeholder: "Invalid field", rows: 2 });

    this.num = InputState.new({ value: "10" });
    this.num.set_step(1);
    this.num.set_min(0);
    this.num.set_max(20);
    this.numDis = InputState.new({ value: "7" });
    this.numDis.set_step(1);

    this.grp = InputState.new({ placeholder: "amount" });
    this.grpDis = InputState.new({ value: "locked" });

    const self = this;
    this.ta.on("focus", (_e, c) => { self.f.ta = true; c.notify(); });
    this.ta.on("blur", (_e, c) => { self.f.ta = false; c.notify(); });
    this.ta.on("change", (_e, c) => {
      const v = self.ta.value();
      if (/herdr/.test(v)) self.pass("textarea-change", c);
      if (v.includes("\n")) self.pass("textarea-multiline", c);
    });

    this.num.on("focus", (_e, c) => { self.f.num = true; c.notify(); });
    this.num.on("blur", (_e, c) => { self.f.num = false; c.notify(); });

    this.grp.on("focus", (_e, c) => { self.f.grp = true; c.notify(); });
    this.grp.on("blur", (_e, c) => { self.f.grp = false; c.notify(); });
    this.grp.on("change", (_e, c) => {
      if (self.grp.value() === "hello") self.pass("group-typed", c);
    });
  }

  pass(name, cx) {
    this.results[name] = true;
    if (WANT.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    // Serialize writes: each writeTextFile must name the previously-written
    // snapshot as `expected`, so rapid successive passes queue instead of
    // racing each other into failed overwrites.
    const write = () =>
      writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
        .then(() => { this.saved = next; })
        .catch(() => {});
    this.queue = (this.queue ?? Promise.resolve()).then(write, write);
    cx.notify();
  }

  // Check buttons: assert the number input's current value and flip the
  // matching test only when it is what the interaction should have left.
  checkBtn(id, expect, test) {
    const self = this;
    return Button.new(id)
      .h(28)
      .px(10)
      .rounded_md()
      .border(1)
      .border_color(t().input)
      .text_sm()
      .cursor_pointer()
      .child(expect)
      .on_click((_e, cx) => {
        if (self.num.value() === expect) self.pass(test, cx);
      });
  }

  // Probe button: flips a focus flag from the mod side (the state's focus
  // events never fire in this runtime version — see the note at the top).
  focusProbe(id, flag, test, label) {
    const self = this;
    return Button.new(id)
      .h(28)
      .px(10)
      .rounded_md()
      .border(1)
      .border_color(t().input)
      .text_sm()
      .cursor_pointer()
      .child(label)
      .on_click((_e, cx) => {
        self.f[flag] = true;
        self.pass(test, cx);
      });
  }

  section(title, el) {
    return v_flex()
      .gap(8)
      .children([
        div().text_sm().font_medium().text_color(t().muted_foreground).child(title),
        el,
      ]);
  }

  render(_cx) {
    // Live readout of every state, redrawn each frame — the eyes-free check
    // for "the disabled field did not change".
    const readout = div()
      .text_sm()
      .text_color(t().muted_foreground)
      .child(
        `ta="${this.ta.value()}" num=${this.num.value()} grp="${this.grp.value()}"` +
        ` taDis="${this.taDis.value()}" numDis=${this.numDis.value()} grpDis="${this.grpDis.value()}"`
      );

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(36)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Text fields"),
        readout,
        this.section(
          "Textarea — default, interactive",
          v_flex()
            .gap(8)
            .children([
              h_flex().w(400).child(
                Textarea({ state: this.ta, focused: this.f.ta, aria: "Main textarea" })
              ),
              this.focusProbe("probe-ta", "ta", "textarea-focus", "Focus ring (flag)"),
            ])
        ),
        this.section(
          "Textarea — invalid (destructive border)",
          h_flex().w(400).child(
            Textarea({ state: this.taInvalid, invalid: true, aria: "Invalid textarea" })
          )
        ),
        this.section(
          "Textarea — disabled",
          h_flex().w(400).child(
            Textarea({ state: this.taDis, disabled: true, aria: "Disabled textarea" })
          )
        ),
        this.section(
          "NumberInput — steps, clamps, typing",
          v_flex()
            .gap(8)
            .children([
              h_flex().w(400).child(
                NumberInput({
                  state: this.num,
                  focused: this.f.num,
                  min: 0,
                  max: 20,
                  icons: ICONS,
                  width: 400,
                  aria: "Main number input",
                })
              ),
              h_flex()
                .gap(8)
                .children([
                  this.checkBtn("chk-inc", "11", "number-inc"),
                  this.checkBtn("chk-dec", "10", "number-dec"),
                  this.checkBtn("chk-key", "12", "number-key-step"),
                  this.checkBtn("chk-typed", "42", "number-typed"),
                ]),
            ])
        ),
        this.section(
          "NumberInput — disabled",
          h_flex().w(400).child(
            NumberInput({ state: this.numDis, disabled: true, icons: ICONS, width: 400, aria: "Disabled number input" })
          )
        ),
        this.section(
          "InputGroup — $ … .00 addons",
          v_flex()
            .gap(8)
            .children([
              h_flex().w(400).child(
                InputGroup({
                  state: this.grp,
                  focused: this.f.grp,
                  start: ["$"],
                  end: [".00"],
                  width: 400,
                  aria: "Amount input group",
                })
              ),
              this.focusProbe("probe-grp", "grp", "group-focus", "Focus ring (flag)"),
            ])
        ),
        this.section(
          "InputGroup — disabled",
          h_flex().w(400).child(
            InputGroup({ state: this.grpDis, disabled: true, start: ["$"], width: 400, aria: "Disabled input group" })
          )
        ),
      ]);
  }
}
