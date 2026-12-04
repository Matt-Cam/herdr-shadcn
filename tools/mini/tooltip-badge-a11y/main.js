// Mini-demo for the tooltip-badge-a11y group: Tooltip (the runtime's own
// `.tooltip(text)` element method, exposed through shadTooltip).
//
// The shell's tooltip layer does not render under Xvfb, so the label itself
// is waived (per the brief); what IS verified here and recorded in
// <appHome>/data/results.json:
//
//   tooltip-button-click      a Button with a chained tooltip still activates
//   wrapped-checkbox-toggles  a wrapped (unwired-kind) Checkbox still toggles
//   wrapped-switch-toggles     a wrapped Switch still toggles
//   sweep-dumped              runtime element-kind markers dumped to
//                             <appHome>/data/tooltip-sweep.json
//
// Plus, at render time: raw `.tooltip()` chains on div, h_flex, v_flex,
// Button, Link, Checkbox, Switch, Radio, Toggle (the "Sweep" section) —
// `herdr-app check` proving they render, and the lane's app log carrying
// the shell's own "`tooltip` is not wired on a …" lines for the unwired
// kinds. The 8x8 magenta marker at the root's top-left gives the shell the
// root origin for xdotool coordinates; all sections are absolutely
// positioned from it.
import { View, div, svg } from "gpui-kit";
import { Button, Link, Checkbox, Switch, Radio, Toggle, h_flex, v_flex, Input, InputState } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadTooltip, tokens as t } from "./herdr-shadcn.js";

const EXPECTED = [
  "tooltip-button-click", "wrapped-checkbox-toggles",
  "wrapped-switch-toggles", "sweep-dumped",
];

const heading = (id, text, top) =>
  div().id(id).absolute().left(24).top(top).text_sm().font_semibold()
    .text_color(t().foreground).child(text);

// A visible 16x16 box for the unstyled toggle components, so a shot shows
// where each sweep row's hit region is.
const BOX = (id) => div().id(id).w(16).h(16).rounded_sm()
  .border(1).border_color(t().border).bg(t().background);

// The kinds swept with a raw render-time .tooltip() chain. Each factory
// draws a recognizable row; the element receiving the chain is the row
// itself, in flow inside an absolutely placed container (slot/absolute
// findings from the popover group).
const SWEEP = [
  ["div", () =>
    div().id("sw-div").w(220).h(22).items_center().px(6).rounded_md().border(1)
      .border_color(t().border).bg(t().background)
      .text_sm().text_color(t().foreground).child("a plain div")],
  ["h_flex", () =>
    h_flex().id("sw-hf").w(220).h(22).items_center().px(6).rounded_md().border(1)
      .border_color(t().border).bg(t().background)
      .text_sm().text_color(t().foreground).child("an h_flex row")],
  ["v_flex", () =>
    v_flex().id("sw-vf").w(220).h(22).justify_center().px(6).rounded_md().border(1)
      .border_color(t().border).bg(t().background)
      .text_sm().text_color(t().foreground).child("a v_flex block")],
  ["Button", () =>
    Button.new("sw-btn").w(220).h(24).items_center().justify_center()
      .rounded_md().bg(t().secondary).text_sm().font_medium()
      .text_color(t().secondary_foreground).child("a Button")],
  ["Link", () =>
    Link.new("sw-link").href("https://ui.shadcn.com").w(220).h(22).items_center().px(6)
      .text_sm().text_color(t().primary).underline().child("a Link")],
  ["Checkbox", () =>
    Checkbox.new("sw-cb").checked(false).w(220).h(22).items_center().gap(8).px(6)
      .rounded_md().border(1).border_color(t().border).bg(t().background)
      .children([BOX("sw-cb-box"), "a Checkbox"])],
  ["Switch", () =>
    Switch.new("sw-sw").checked(false).w(220).h(22).items_center().gap(8).px(6)
      .rounded_md().border(1).border_color(t().border).bg(t().background)
      .children([BOX("sw-sw-box"), "a Switch"])],
  ["Radio", () =>
    Radio.new("sw-rd").checked(false).w(220).h(22).items_center().gap(8).px(6)
      .rounded_md().border(1).border_color(t().border).bg(t().background)
      .children([BOX("sw-rd-box"), "a Radio"])],
  ["Toggle", () =>
    Toggle.new("sw-tg").pressed(false).w(220).h(22).items_center().gap(8).px(6)
      .rounded_md().border(1).border_color(t().border).bg(t().background)
      .children([BOX("sw-tg-box"), "a Toggle"])],
  ["svg", () => svg("mods/tooltip-badge-a11y/chevron-down.svg").size(24)],
];

export default class Mini extends View {
  init() {
    this.cbWrap = false;
    this.swWrap = false;
    // InputState belongs in init, never in render (fields-misc rule).
    this.inputState = InputState.new({ placeholder: "an Input" });
    this.results = {};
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

  // Dump the runtime's own element-kind markers for every factory the
  // sweep uses, so shadTooltip's chain-vs-wrap decision is grounded in
  // something measurable. Runs only from the button (never during check).
  dumpKinds(cx) {
    const probe = (el) => {
      const info = {};
      for (const key of ["kind", "tag", "type", "name"]) {
        try {
          const v = el[key];
          if (v !== undefined) info[key] = { type: typeof v, value: String(v).slice(0, 40) };
        } catch (e) { /* unreadable */ }
      }
      try { info.ctor = el.constructor && el.constructor.name; } catch (e) {}
      try { info.keys = Object.keys(el).slice(0, 60); } catch (e) { info.keysErr = String(e); }
      try {
        const p = Object.getPrototypeOf(el);
        info.proto = p && p.constructor && p.constructor.name;
        info.protoKeys = p ? Object.getOwnPropertyNames(p).slice(0, 60) : null;
      } catch (e) {}
      return info;
    };
    const dump = {};
    dump.div = probe(div());
    dump.h_flex = probe(h_flex());
    dump.v_flex = probe(v_flex());
    dump.Button = probe(Button.new("k-probe-btn"));
    dump.Link = probe(Link.new("k-probe-link"));
    dump.Checkbox = probe(Checkbox.new("k-probe-cb"));
    dump.Switch = probe(Switch.new("k-probe-sw"));
    dump.Radio = probe(Radio.new("k-probe-rd"));
    dump.Toggle = probe(Toggle.new("k-probe-tg"));
    const text = JSON.stringify(dump, null, 1);
    writeTextFile(appHome() + "/data/tooltip-sweep.json", text, this.sweepSaved ?? null)
      .then(() => {
        this.sweepSaved = text;
        this.pass("sweep-dumped", cx);
      })
      .catch(() => {});
  }

  render(cx) {
    return div()
      .id("mini-root")
      .size_full()
      .relative()
      .children([
        // origin marker for the shell (8x8 magenta at the root's corner)
        div().absolute().left(2).top(2).w(8).h(8).bg("#ff00ff"),

        div().absolute().left(24).top(12).text_xl().font_semibold()
          .text_color(t().foreground).child("Tooltip"),

        // -- direct: the label chained on the wired kind itself -----------
        heading("h-direct", "Direct — chained on the element", 44),

        // a Button with a tooltip: the case the runtime ships it for (an
        // icon-only control with no text of its own). Clicking it proves
        // the chained label costs the Button nothing.
        v_flex().absolute().left(24).top(62).flex_none().children([
          shadTooltip({
            child: Button.new("tt-btn").w(220).h(36).items_center().justify_center()
              .rounded_md().bg(t().secondary).text_sm().font_medium()
              .text_color(t().secondary_foreground)
              .accessibility_label("Refresh").child("Button with tooltip")
              .cursor_pointer()
              .hover((s) => s.bg(t().accent).text_color(t().accent_foreground))
              .active((s) => s.opacity(0.8))
              .on_click((_e, icx) => this.pass("tooltip-button-click", icx)),
            text: "Chained directly: this is shadcn's tooltip on a Button.",
            aria: "Refresh",
            direct: true,
          }),
        ]),

        shadTooltip({
          child: div().id("tt-div").w(220).h(24).items_center().px(6)
            .rounded_md().border(1).border_color(t().border)
            .text_sm().text_color(t().foreground).child("a div with a tooltip"),
          text: "Chained on a plain div.",
          direct: true,
        })
          .absolute()
          .left(24)
          .top(106)
          .flex_none(),

        shadTooltip({
          child: h_flex().id("tt-hf").w(220).h(24).items_center().px(6)
            .rounded_md().border(1).border_color(t().border)
            .text_sm().text_color(t().foreground).child("an h_flex with a tooltip"),
          text: "Chained on an h_flex.",
          direct: true,
        })
          .absolute()
          .left(24)
          .top(138)
          .flex_none(),

        shadTooltip({
          child: v_flex().id("tt-vf").w(220).h(28).justify_center().px(6)
            .rounded_md().border(1).border_color(t().border)
            .text_sm().text_color(t().foreground).child("a v_flex with a tooltip"),
          text: "Chained on a v_flex.",
          direct: true,
        })
          .absolute()
          .left(24)
          .top(170)
          .flex_none(),

        // -- wrapped: unwired kinds get a div that carries the hover ------
        heading("h-wrapped", "Wrapped — hover carried by a div", 216),

        shadTooltip({
          child: Link.new("wrap-link").href("https://ui.shadcn.com")
            .text_sm().text_color(t().primary).underline()
            .child("ui.shadcn.com")
            .accessibility_label("Open the shadcn docs"),
          text: "A Link cannot carry the hover itself; this div does.",
        })
          .absolute()
          .left(24)
          .top(240)
          .flex_none(),

        shadTooltip({
          child: Checkbox.new("wrap-cb").checked(this.cbWrap).w(16).h(16)
            .rounded_sm()
            .bg(this.cbWrap ? t().primary : t().background)
            .accessibility_label("Wrapped checkbox — toggles")
            .on_change((v, icx) => {
              this.cbWrap = v;
              this.pass("wrapped-checkbox-toggles", icx);
            }),
          text: "A Checkbox cannot carry the hover; this div does.",
        })
          .absolute()
          .left(24)
          .top(270)
          .flex_none(),

        shadTooltip({
          child: Switch.new("wrap-sw").checked(this.swWrap).w(36).h(20)
            .rounded_full()
            .bg(this.swWrap ? t().primary : t().background)
            .accessibility_label("Wrapped switch — toggles")
            .on_change((v, icx) => {
              this.swWrap = v;
              this.pass("wrapped-switch-toggles", icx);
            }),
          text: "A Switch cannot carry the hover; this div does.",
        })
          .absolute()
          .left(24)
          .top(300)
          .flex_none(),

        // -- sweep: raw chains on every kind, for the app log ------------
        heading("h-sweep", "Sweep — raw .tooltip() on every kind (see app log)", 342),

        ...SWEEP.map(([kind, make], i) =>
          v_flex().absolute().left(24).top(364 + i * 30).flex_none().children([
            make().tooltip("sweep: " + kind),
          ])
        ),

        // an Input row too: the interactive non-wired case mods will most
        // often want a tooltip on
        v_flex().absolute().left(64).top(364 + SWEEP.length * 30).flex_none().children([
          Input.new(this.inputState).w(180).h(28).px(8).rounded_md()
            .border(1).border_color(t().border).bg(t().background)
            .tooltip("sweep: Input"),
        ]),

        v_flex().absolute().left(300).top(44).flex_none().children([
          Button.new("dump-btn").w(220).h(32)
            .items_center().justify_center().rounded_md()
            .bg(t().secondary).text_sm().font_medium()
            .text_color(t().secondary_foreground)
            .accessibility_label("Dump element kinds").child("Dump element kinds")
            .cursor_pointer()
            .hover((s) => s.bg(t().accent).text_color(t().accent_foreground))
            .on_click((_e, icx) => this.dumpKinds(icx)),
        ]),
      ]);
  }
}
