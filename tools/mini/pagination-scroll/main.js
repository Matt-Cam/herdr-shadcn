// Mini-demo for the herdr-shadcn "pagination-scroll" group: renders the
// composed Pagination (controlled, with chevron svgs and with the text-glyph
// fallback) and ScrollAreas (vertical, horizontal, both axes), and flips
// booleans in results.json as each interaction is verified. Visual checks
// (active page style, ellipsis, scrollbar thumb, scrolled content) are done
// by the agent via herdr-app shots + tools/px.py.
import { View, div, svg } from "gpui-kit";
import { Button, ScrollHandle, h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadPagination,
  shadScrollArea,
  tokens as t,
} from "./herdr-shadcn.js";

// Every interaction test this demo can pass on its own; "done" is written
// once all of them are true.
const TESTS = [
  "pagination-page-click",
  "pagination-next-click",
  "pagination-prev-click",
  "pagination-small-click",
  "scrollarea-wheel",
  "scrollarea-jump-last",
  "scrollarea-horizontal-jump",
];

const chevronLeft = () => svg("mods/pagination-scroll/chevron-left.svg").size(16);
const chevronRight = () => svg("mods/pagination-scroll/chevron-right.svg").size(16);

// A plain helper button for the scroll-driving controls (not part of the
// group under test — just a way to exercise ScrollHandle.scroll_to_item).
function plainButton(id, label, on_click, mini) {
  return Button.new(id)
    .h(32)
    .px(12)
    .gap(2)
    .items_center()
    .justify_center()
    .rounded_md()
    .text_sm()
    .cursor_pointer()
    .border(1)
    .border_color(t().border)
    .child(label)
    .on_click((_e, cx) => on_click(cx, mini));
}

export default class Mini extends View {
  init() {
    this.state = { page: 7, pageSmall: 2 };
    this.results = {};
    // Retained scroll handles, created in init (never in render) and handed
    // to the ScrollAreas via their `handle` option (track_scroll).
    this.vhandle = ScrollHandle.new();
    this.hhandle = ScrollHandle.new();
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (TESTS.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    const setPage = (key, p, rcx) => {
      const from = this.state[key];
      const dir = p === from + 1 ? "next" : p === from - 1 ? "prev" : "page";
      if (key === "page" && dir === "next") this.pass("pagination-next-click", rcx);
      if (key === "page" && dir === "prev") this.pass("pagination-prev-click", rcx);
      if (key === "page" && dir === "page") this.pass("pagination-page-click", rcx);
      if (key === "pageSmall") this.pass("pagination-small-click", rcx);
      this.state[key] = p;
    };

    // 12 rows of 36px in a 200px box → the vertical area overflows.
    const vrows = Array.from({ length: 12 }, (_, i) =>
      div()
        .id("vrow-" + i)
        .h(36)
        .flex()
        .flex_none()
        .items_center()
        .px(12)
        .w_full()
        .border_b(1)
        .border_color(t().border)
        .child("Vertical row " + (i + 1)),
    );

    // 8 cards of 150px in a 720px-wide box → the horizontal area overflows.
    const hcards = Array.from({ length: 8 }, (_, i) =>
      v_flex()
        .id("hcard-" + i)
        .w(150)
        .h(100)
        .flex_none()
        .p(8)
        .gap(4)
        .rounded_md()
        .border(1)
        .border_color(t().border)
        .child("Card " + (i + 1)),
    );

    // 8 rows of 48px and 600px wide in a 360x200 box → both axes overflow.
    const brows = Array.from({ length: 8 }, (_, i) =>
      h_flex()
        .id("brow-" + i)
        .h(48)
        .w(600)
        .flex_none()
        .items_center()
        .px(12)
        .border_b(1)
        .border_color(t().border)
        .child("Both-axes row " + (i + 1) + " — scroll right for more"),
    );

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(16)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Pagination & ScrollArea"),

        // --- Pagination, controlled, 12 pages, chevron svgs --------------
        div().text_base().font_semibold()
          .child("Pagination — controlled, 12 pages (current page: "
            + this.state.page + ")"),
        shadPagination({
          id: "pg-main",
          page: this.state.page,
          total_pages: 12,
          icon_prev: chevronLeft(),
          icon_next: chevronRight(),
          on_page_change: (p, rcx) => setPage("page", p, rcx),
        }),

        // --- Pagination, 3 pages, glyph chevrons, no labels --------------
        div().text_base().font_semibold()
          .child("Pagination — 3 pages, glyph chevrons, no labels (page: "
            + this.state.pageSmall + ")"),
        shadPagination({
          id: "pg-small",
          page: this.state.pageSmall,
          total_pages: 3,
          show_labels: false,
          on_page_change: (p, rcx) => setPage("pageSmall", p, rcx),
        }),

        // --- ScrollArea, vertical ----------------------------------------
        div().text_base().font_semibold().child("ScrollArea — vertical (200px, 12 rows)"),
        shadScrollArea({
          id: "scroller-v",
          height: 200,
          handle: this.vhandle,
          on_scroll_wheel: (e, rcx) => {
            if (Math.abs(e.delta.y) > 0) this.pass("scrollarea-wheel", rcx);
          },
          children: vrows,
        }),
        h_flex()
          .id("v-controls")
          .gap(8)
          .children([
            plainButton("jump-last", "Jump to last row", (rcx, _m) => {
              this.vhandle.scroll_to_item(11);
              this.pass("scrollarea-jump-last", rcx);
            }, this),
            plainButton("jump-top", "Back to top", (_rcx, _m) => {
              this.vhandle.scroll_to_item(0);
            }, this),
          ]),

        // --- ScrollArea, horizontal --------------------------------------
        div().text_base().font_semibold()
          .child("ScrollArea — horizontal (always-visible bar, 8 cards)"),
        shadScrollArea({
          id: "scroller-h",
          orientation: "horizontal",
          height: 140,
          scrollbar_mode: "always",
          handle: this.hhandle,
          children: hcards,
        }),
        h_flex()
          .id("h-controls")
          .gap(8)
          .children([
            plainButton("scroll-card-7", "Scroll to card 7", (rcx, _m) => {
              this.hhandle.scroll_to_item(7);
              this.pass("scrollarea-horizontal-jump", rcx);
            }, this),
          ]),

        // --- ScrollArea, both axes ---------------------------------------
        div().text_base().font_semibold()
          .child("ScrollArea — both axes (360x200, content 600x384)"),
        shadScrollArea({
          id: "scroller-b",
          orientation: "both",
          height: 200,
          width: 360,
          children: brows,
        }),
      ]);
  }
}
