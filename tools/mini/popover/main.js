// Mini-demo for the popover group: Popover, HoverCard, Collapsible.
// Renders one of each with the features that need verifying, and flips
// booleans in <appHome>/data/results.json as interactions succeed:
//
//   popover-open               trigger press opens (controlled)
//   popover-close-1            outside press closes
//   popover-close-2            Escape closes
//   popover-notify-inside      cx.notify reaches into the open surface
//   popover-uncontrolled-open  uncontrolled popover opens itself
//   collapsible-open/close     the gate's toggle control
//
// HoverCard is verified by pixels only (its open state is its own and
// on_open_change never fires). The 8x8 magenta marker at the root's
// top-left gives the shell the root origin for xdotool coordinates; all
// sections are absolutely positioned from it.
import { View, div, svg } from "gpui-kit";
import { Button, h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadPopover, shadPopoverContent, shadPopoverHeader, shadPopoverTitle,
  shadPopoverDescription,
  shadHoverCard, shadHoverCardContent,
  shadCollapsible, shadCollapsibleTrigger,
  tokens as t,
} from "./herdr-shadcn.js";

const EXPECTED = [
  "popover-open", "popover-close-1", "popover-close-2",
  "popover-notify-inside", "popover-uncontrolled-open",
  "collapsible-open", "collapsible-close",
];

// shadcn's docs demo composes the Collapsible from styled rows; these are
// the demo's, not a component of the library.
const repoRow = (id, name) =>
  div().id(id).w(360).rounded_md().border(1).border_color(t().border)
    .bg(t().background).px(16).py(12).text_sm().text_color(t().foreground)
    .child(name);

// The outline Button shadcn's popover demo uses as its trigger, drawn as a
// plain div: the Popover owns the press on the trigger slot itself, and a
// Button trigger (its own activation handling) swallows the press.
const outlineTrigger = (id, label) =>
  div().id(id).h(36).px(16).items_center().justify_center()
    .rounded_md().border(1).border_color(t().input).bg(t().background)
    .text_sm().font_medium().text_color(t().foreground)
    .accessibility_label(label).child(label)
    .cursor_pointer()
    .hover((s) => s.bg(t().accent).text_color(t().accent_foreground));

export default class Mini extends View {
  init() {
    this.popOpen = false;
    this.popCloses = 0;
    this.popCount = 0;
    this.collOpen = false;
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

  render(cx) {
    return div()
      .id("mini-root")
      .size_full()
      .relative()
      .children([
        // origin marker for the shell (8x8 magenta at the root's corner)
        div().absolute().left(2).top(2).w(8).h(8).bg("#ff00ff"),

        div().absolute().left(24).top(12).text_xl().font_semibold()
          .text_color(t().foreground).child("Popover"),

        // the Popover itself must sit in flow inside an absolutely placed
        // container: an absolutely positioned trigger leaves the Popover's
        // own bounds empty, and with them its press region
        v_flex().absolute().left(24).top(56).flex_none().children([
          shadPopover({
            id: "pop-controlled",
            open: this.popOpen,
            trigger: outlineTrigger("pop-trigger", "Open Popover"),
          content: shadPopoverContent({
            id: "pop-content",
            children: [
              shadPopoverHeader().children([
                shadPopoverTitle("Create project"),
                shadPopoverDescription("Press outside or Escape to dismiss."),
              ]),
              div().id("pop-count").text_sm().text_color(t().foreground)
                .child("Count: " + this.popCount),
              Button.new("pop-inc").h(32).px(12).items_center().justify_center()
                .rounded_md().bg(t().secondary).text_sm().font_medium()
                .text_color(t().secondary_foreground).child("Inc inside")
                .cursor_pointer()
                .hover((s) => s.bg(t().accent).text_color(t().accent_foreground))
                .on_click((_e, icx) => {
                  this.popCount += 1;
                  this.pass("popover-notify-inside", icx);
                }),
            ],
          }),
            onOpenChange: (open, hcx) => {
              this.popOpen = open;
              if (open) this.pass("popover-open", hcx);
              else {
                this.popCloses += 1;
                this.pass("popover-close-" + this.popCloses, hcx);
              }
            },
          }),
        ]),

        // uncontrolled popover: opens and closes itself from default_open
        v_flex().absolute().left(24).top(106).flex_none().children([
          shadPopover({
            id: "pop-uncontrolled",
            defaultOpen: true,
            anchor: "bottom_left",
            trigger: outlineTrigger("pop-trigger-2", "Uncontrolled Popover"),
          content: shadPopoverContent({
            id: "pop-content-2",
            children: [
              shadPopoverHeader().children([
                shadPopoverTitle("Uncontrolled"),
                shadPopoverDescription("Owns its own open state."),
              ]),
            ],
          }),
            onOpenChange: (open, hcx) => {
              if (open) this.pass("popover-uncontrolled-open", hcx);
            },
          }),
        ]),

        div().absolute().left(24).top(12 + 160).text_xl().font_semibold()
          .text_color(t().foreground).child("HoverCard"),

        // hover card: appears on pointer rest, goes away after the pointer
        // leaves; pixels are the only evidence (no callback exists)
        v_flex().absolute().left(24).top(236).flex_none().children([
          shadHoverCard({
            id: "hover-card",
            trigger: div()
              .w(120).h(24)
              .text_sm().font_medium().text_color(t().primary)
              .underline().cursor_pointer().accessibility_label("@vuejs")
              .child("@vuejs"),
          content: shadHoverCardContent({
            id: "hover-card-content",
            children: [
              div().text_sm().font_semibold().text_color(t().popover_foreground)
                .child("@vuejs"),
              div().text_sm().text_color(t().muted_foreground)
                .child("The official Vue.js account."),
              div().text_sm().text_color(t().muted_foreground)
                .child("Joined December 2013."),
            ],
          }),
            openDelay: 200,
          }),
        ]),

        div().absolute().left(24).top(290).text_xl().font_semibold()
          .text_color(t().foreground).child("Collapsible"),

        // shadcn's docs demo: header row + always-visible first row, the
        // rest gated behind the Collapsible. Like the popovers, the gate
        // sits in flow inside an absolutely placed container; v_flex
        // children center on the cross axis, so items_start keeps the
        // rows left-aligned
        v_flex().absolute().left(24).top(324).w(360).flex_none().items_start().children([
          shadCollapsible({
            id: "collapsible",
            open: this.collOpen,
            children: [
              h_flex().id("coll-head-row").flex_none().gap(8).items_center().pb(12).children([
                shadCollapsibleTrigger({
                  id: "coll-trigger",
                  label: "Toggle",
                  open: this.collOpen,
                  variant: "secondary",
                  size: "sm",
                  chevronDown: svg("mods/popover/chevron-down.svg").size(16),
                  chevronRight: svg("mods/popover/chevron-right.svg").size(16),
                  aria: "Toggle repositories",
                  onToggle: (open, hcx) => {
                    this.collOpen = open;
                    this.pass(open ? "collapsible-open" : "collapsible-close", hcx);
                  },
                }).w(120).flex_none(),
                div().text_sm().font_semibold().text_color(t().foreground)
                  .child("@peduarte starred 3 repositories"),
              ]),
              repoRow("coll-row-1", "@radix-ui/primitives"),
            ],
            content: v_flex().id("coll-content").pt(12).gap(12).items_start()
              .children([
                repoRow("coll-row-2", "@radix-ui/colors"),
                repoRow("coll-row-3", "@radix-ui/icons"),
              ]),
          }),
        ]),

        // disabled trigger: wired to a result it must never be able to flip
        v_flex().absolute().left(24).top(500).w(360).flex_none().items_start().children([
          shadCollapsible({
            id: "collapsible-disabled",
            open: false,
            children: [
              h_flex().id("coll-disabled-row").flex_none().gap(8).items_center().children([
                shadCollapsibleTrigger({
                  id: "coll-trigger-disabled",
                  label: "Disabled",
                  open: false,
                  variant: "secondary",
                  size: "sm",
                  disabled: true,
                  chevronRight: svg("mods/popover/chevron-right.svg").size(16),
                  onToggle: (_open, hcx) => this.pass("collapsible-disabled", hcx),
                }).w(120).flex_none(),
                div().text_sm().text_color(t().muted_foreground)
                  .child("This control must do nothing."),
              ]),
            ],
            content: v_flex().id("coll-disabled-content").pt(12).gap(12).items_start()
              .children([
                repoRow("coll-row-disabled", "@radix-ui/never-renders"),
              ]),
          }),
        ]),
      ]);
  }
}
