import { View, div } from "gpui-kit";
import { h_flex, v_flex, SliderState } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadSlider as Slider, tokens as t } from "./herdr-shadcn.js";

const EXPECTED = ["drag-release", "range-release", "step-snap", "vertical-release"];

const fmt = (v) => (Array.isArray(v) ? v[0] + "-" + v[1] : String(v));

export default class Mini extends View {
  init() {
    this.state = {};
    this.results = {};
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});

    this.basicValue = 50;
    this.basic = SliderState.new({ value: 50 });
    this.basic.on("change", (v, cx) => { this.basicValue = v; cx.notify(); });
    this.basic.on("release", (v, cx) => { this.basicValue = v; this.pass("drag-release", cx); });

    this.disValue = 40;
    this.disabled = SliderState.new({ value: 40 });
    // Should never fire: the track is disabled. If it does, "disabled-moved"
    // lands in results.json and the test FAILS.
    this.disabled.on("change", (v, cx) => { this.disValue = v; this.pass("disabled-moved", cx); });

    this.rangeValue = [25, 75];
    this.range = SliderState.new({ value: [25, 75] });
    this.range.on("change", (v, cx) => { this.rangeValue = v; cx.notify(); });
    this.range.on("release", (v, cx) => {
      this.rangeValue = v;
      if (Array.isArray(v)) this.pass("range-release", cx);
    });

    this.stepValue = 20;
    this.stepped = SliderState.new({ min: 10, max: 50, step: 10, value: 20 });
    this.stepped.on("change", (v, cx) => { this.stepValue = v; cx.notify(); });
    this.stepped.on("release", (v, cx) => {
      this.stepValue = v;
      // A click/drag anywhere on the track must land on a step, and it must
      // actually have moved off the initial 20 for this to count.
      if (v === 10 || v === 30 || v === 40 || v === 50) this.pass("step-snap", cx);
    });

    this.vValue = 30;
    this.vertical = SliderState.new({ value: 30 });
    this.vertical.on("change", (v, cx) => { this.vValue = v; cx.notify(); });
    this.vertical.on("release", (v, cx) => { this.vValue = v; this.pass("vertical-release", cx); });
  }

  pass(name, cx) {
    this.results[name] = true;
    if (EXPECTED.every((k) => this.results[k]) && !this.results.done) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    const s = t();
    const label = (txt) => div().text_sm().font_medium().text_color(s.foreground).child(txt);
    const readout = (v) => div().text_sm().text_color(s.muted_foreground).child("value " + fmt(v));
    const head = (txt, v) =>
      h_flex().justify_between().w_full().child(label(txt)).child(readout(v));

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(20)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().text_color(s.foreground).child("Slider"),

        v_flex().gap(8).children([
          head("default", this.basicValue),
          Slider({ state: this.basic, aria: "volume" }),
        ]),

        v_flex().gap(8).children([
          head("disabled", this.disValue),
          Slider({ state: this.disabled, disabled: true, aria: "locked volume" }),
        ]),

        v_flex().gap(8).children([
          head("range", this.rangeValue),
          Slider({ state: this.range, aria: "price range" }),
        ]),

        v_flex().gap(8).children([
          head("step", this.stepValue),
          Slider({ state: this.stepped, aria: "stepped" }),
        ]),

        h_flex().gap(24).items_start().children([
          head("vertical", this.vValue).w(160),
          Slider({
            state: this.vertical,
            orientation: "vertical",
            verticalHeight: 176,
            aria: "vertical volume",
          }),
        ]),
      ]);
  }
}
