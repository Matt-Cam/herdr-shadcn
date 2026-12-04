// Mini-demo for the accordion group: renders every component in both open
// semantics (single / multiple), plus a disabled item, and flips booleans in
// results.json as each interaction is verified.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadAccordion,
  shadAccordionItem,
  shadAccordionTrigger,
  shadAccordionContent,
  tokens as t,
} from "./herdr-shadcn.js";

const EXPECTED = [
  "single_open",
  "single_switch",
  "single_close",
  "multi_open",
  "multi_two_open",
  "multi_close",
];

export default class Mini extends View {
  init() {
    // Mod-owned accordion state (the primitives hold none of their own).
    this.single = null; // one open item at most (shadcn type="single")
    this.multi = { x: false, y: false }; // any number open (type="multiple")
    this.dis = null;
    this.results = {};
    readTextFile(appHome() + "/data/results.json")
      .then((c) => {
        this.saved = c;
      })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    this.results["done"] = EXPECTED.every((k) => this.results[k]);
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => {
        this.saved = next;
      })
      .catch(() => {});
    cx.notify();
  }

  chevron(open) {
    return svg("mods/accordion/chevron-" + (open ? "up" : "down") + ".svg")
      .size(16)
      .flex_none()
      .text_color(t().muted_foreground);
  }

  item(id, label, body, open, onToggle, opts) {
    const o = opts ?? {};
    return shadAccordionItem({
      open: open,
      last: o.last !== false,
      disabled: o.disabled === true,
      trigger: shadAccordionTrigger({
        id: id,
        label: label,
        open: open,
        onToggle: onToggle,
        disabled: o.disabled === true,
        icon: this.chevron(false),
        iconOpen: this.chevron(true),
      }),
      content: shadAccordionContent({ child: body }),
    });
  }

  render(cx) {
    const state =
      "state single=" +
      (this.single ?? "none") +
      " multi=" +
      (this.multi.x ? "x" : "-") +
      (this.multi.y ? "y" : "-") +
      " dis=" +
      (this.dis ?? "none");

    return v_flex()
      .id("mini-root")
      .size_full()
      .w(940)
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Accordion"),
        div().text_base().font_semibold().child("Single open (shadcn type=single)"),
        shadAccordion({
          id: "acc-single",
          children: [
            this.item(
              "tr-a",
              "Is it accessible?",
              "Yes. It adheres to the WAI-ARIA design pattern.",
              this.single === "a",
              (open, hcx) => {
                if (open) {
                  if (this.single !== null && this.single !== "a") {
                    this.pass("single_switch", hcx);
                  }
                  this.single = "a";
                  this.pass("single_open", hcx);
                } else {
                  this.single = null;
                  this.pass("single_close", hcx);
                }
                hcx.notify();
              },
              { last: false },
            ),
            this.item(
              "tr-b",
              "Is it styled?",
              "Yes. It comes with default styles that matches the other components' aesthetics.",
              this.single === "b",
              (open, hcx) => {
                if (open) {
                  if (this.single !== null && this.single !== "b") {
                    this.pass("single_switch", hcx);
                  }
                  this.single = "b";
                  this.pass("single_open", hcx);
                } else {
                  this.single = null;
                  this.pass("single_close", hcx);
                }
                hcx.notify();
              },
              { last: false },
            ),
            this.item(
              "tr-c",
              "Is it animated?",
              "Yes. It's animated by default to feel like the components are floating.",
              this.single === "c",
              (open, hcx) => {
                if (open) {
                  if (this.single !== null && this.single !== "c") {
                    this.pass("single_switch", hcx);
                  }
                  this.single = "c";
                  this.pass("single_open", hcx);
                } else {
                  this.single = null;
                  this.pass("single_close", hcx);
                }
                hcx.notify();
              },
            ),
          ],
        }),
        div().text_base().font_semibold().child("Multiple open (shadcn type=multiple)"),
        shadAccordion({
          id: "acc-multi",
          children: [
            this.item(
              "tr-x",
              "Accounts",
              "Set your default payment method and billing details.",
              this.multi.x,
              (open, hcx) => {
                this.multi.x = open;
                if (open) {
                  this.pass("multi_open", hcx);
                  if (this.multi.y) this.pass("multi_two_open", hcx);
                } else {
                  this.pass("multi_close", hcx);
                }
                hcx.notify();
              },
              { last: false },
            ),
            this.item(
              "tr-y",
              "Security",
              "The disabled item below proves blocking works.",
              this.multi.y,
              (open, hcx) => {
                this.multi.y = open;
                if (open) {
                  this.pass("multi_open", hcx);
                  if (this.multi.x) this.pass("multi_two_open", hcx);
                } else {
                  this.pass("multi_close", hcx);
                }
                hcx.notify();
              },
            ),
          ],
        }),
        div().text_base().font_semibold().child("Disabled item"),
        shadAccordion({
          id: "acc-dis",
          children: [
            this.item(
              "tr-e",
              "Enabled item",
              "This one opens normally.",
              this.dis === "e",
              (open, hcx) => {
                this.dis = open ? "e" : null;
                hcx.notify();
              },
              { last: false },
            ),
            this.item(
              "tr-d",
              "Disabled item (cannot open)",
              "This must stay hidden.",
              this.dis === "d",
              (open, hcx) => {
                // Blocked by the primitive — this handler must never run.
                this.dis = open ? "d" : null;
                hcx.notify();
              },
              { last: true, disabled: true },
            ),
          ],
        }),
        div()
          .id("state-line")
          .text_base()
          .child(state),
      ]);
  }
}
