// Mini-demo skeleton for a herdr-shadcn validation group.
// Copy this to tools/mini/<group>/main.js and fill in your components.
// It renders every variant AND flips booleans in results.json as each
// interaction is verified, so an agent can prove behavior without eyes.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { /* your components */, tokens as t } from "./herdr-shadcn.js";

export default class Mini extends View {
  init() {
    this.state = {};          // your mod's UI state (selections, toggles…)
    this.results = {};        // booleans flipped when a test passes
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("<Group>"),
        // … your sections: every variant, disabled, and one interactive
        // control per feature that calls this.pass("<test-name>", cx)
        // from its event handler (use the callback's own cx, never render's)
      ]);
  }
}
