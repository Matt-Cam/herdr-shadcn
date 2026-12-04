// extras mini-demo — Bar Chart, Line Chart, Carousel.
// Interaction results land in <appHome>/data/results.json so behavior can be
// verified without eyes: carousel prev/next movement (settled offset read via
// a timer after the scroll request) and horizontal-wheel scrolling (a slide
// click records the offset it sees).
import { View, div } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadBarChart,
  shadLineChart,
  shadCarousel,
  tokens as shadTokens,
} from "./herdr-shadcn.js";

const BAR_DATA = [
  { label: "Jan", value: 186 },
  { label: "Feb", value: 305 },
  { label: "Mar", value: 237 },
  { label: "Apr", value: 173 },
  { label: "May", value: 209 },
  { label: "Jun", value: 314 },
];

const LINE_DATA = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 19 },
  { label: "Wed", value: 8 },
  { label: "Thu", value: 22 },
  { label: "Fri", value: 16 },
  { label: "Sat", value: 27 },
  { label: "Sun", value: 21 },
];

export default class Mini extends View {
  init() {
    this.handle = ScrollHandle.new();
    this.results = {};
    this.lastOffset = 0;
    this.expected = ["wheel_moved", "next_moved", "prev_moved"];
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx, ok = true) {
    if (!ok) return;
    this.results[name] = true;
    if (this.expected.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  // Fires from the carousel's own button handlers, with their cx.
  onNav(info, cx) {
    cx.timer.after(400, (tcx) => {
      const after = this.handle.offset().x;
      if (info.direction > 0 && after > this.lastOffset) this.pass("next_moved", tcx);
      if (info.direction < 0 && after < this.lastOffset) this.pass("prev_moved", tcx);
      this.lastOffset = after;
    });
  }

  slide(i) {
    const t = shadTokens();
    return v_flex()
      .id("slide-card-" + i)
      .h(140)
      .justify_between()
      .p(16)
      .rounded_lg()
      .border(1)
      .border_color(t.border)
      .bg(t.card)
      .on_click((_e, cx) => this.pass("wheel_moved", cx, this.handle.offset().x > 0))
      .children([
        div().text_2xl().font_semibold().child("Slide " + (i + 1)),
        div().text_sm().text_color(t.muted_foreground).child("extras carousel item"),
      ]);
  }

  section(title) {
    return div().text_xl().font_semibold().child(title);
  }

  render(cx) {
    const t = shadTokens();
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_2xl().font_semibold().child("extras"),
        this.section("Carousel"),
        shadCarousel({
          id: "demo-carousel",
          handle: this.handle,
          children: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => this.slide(i)),
          onNavigate: (info, ncx) => this.onNav(info, ncx),
        }),
        this.section("BarChart"),
        shadBarChart({
          id: "demo-bar",
          title: "Bar Chart",
          description: "Revenue by month",
          data: BAR_DATA,
          showValues: true,
        }),
        shadBarChart({
          id: "demo-bar-plain",
          data: [
            { label: "Q1", value: 35 },
            { label: "Q2", value: 60 },
            { label: "Q3", value: 20 },
            { label: "Q4", value: 78 },
          ],
          height: 120,
        }),
        this.section("LineChart"),
        shadLineChart({
          id: "demo-line",
          title: "Line Chart",
          description: "Sign-ups per day",
          data: LINE_DATA,
          color: t.destructive,
        }),
      ]);
  }
}
