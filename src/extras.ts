// herdr-shadcn Chart (minimal Bar/Line) and Carousel.
//
// shadcn's Chart is a thin config layer over Recharts; that library cannot
// exist here, so these are the smallest honest charts the runtime can draw:
// explicit data in, fixed-px geometry out (the plot size is an option, not
// responsive), theme colors, hover dimming and Herdr tooltip text per datum.
// shadcn's Carousel is an Embla-powered scroll row; here it is a horizontal
// scroll area (`overflow_x_scroll` + `Scrollbar` paired by name) whose
// previous/next buttons move it by items through a `ScrollHandle` the mod
// creates in `init`.

import { div, PathBuilder } from "gpui-kit";
import { checking } from "herdr";
import { h_flex, v_flex, Scrollbar } from "gpui-base";
import type { ScrollHandle, ScrollbarMode } from "gpui-base";
import type { Color, Context, Element, NativeElement } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";
import type { ShadcnTokens } from "./tokens";
import { shadButton } from "./button";

export { tokens, with_alpha } from "./tokens";
export type { ShadcnTokens } from "./tokens";

// ---------------------------------------------------------------------------
// Chart

export interface ChartPoint {
  label: string;
  value: number;
}

export interface BarChartOptions {
  id?: string;
  /** One bar per point, in order. */
  data: ChartPoint[];
  /** Plot height in px (default 200). Geometry is fixed, not responsive. */
  height?: number;
  /** Top of the value axis; defaults to the largest value in `data`. */
  max?: number;
  /** Bar color; defaults to the theme primary. */
  color?: Color;
  title?: string;
  description?: string;
  /** Print each value above its bar. */
  showValues?: boolean;
  /** Screen-reader summary; defaults to one built from the data. */
  aria?: string;
}

const PLOT_HEIGHT = 200;

/** Faint horizontal rules at 25/50/75% of a plot's height. */
function gridRules(t: ShadcnTokens): Element[] {
  const line = with_alpha(t.border, 0.6);
  return [25, 50, 75].map((pct) =>
    div()
      .absolute()
      .left(0)
      .right(0)
      .top(`${pct}%`)
      .h(1)
      .bg(line),
  );
}

function chartSummary(kind: string, data: ChartPoint[]): string {
  const points = data.map((d) => `${d.label} ${d.value}`).join(", ");
  return `${kind} chart. ${points}`;
}

function chartHeader(t: ShadcnTokens, title?: string, description?: string): Element[] {
  const out: Element[] = [];
  if (title) out.push(div().id("chart-title").text_sm().font_medium().child(title));
  if (description)
    out.push(
      div().id("chart-description").text_sm().text_color(t.muted_foreground).child(description),
    );
  return out;
}

export function shadBarChart(opts: BarChartOptions): NativeElement {
  const t = tokens();
  const id = opts.id ?? "bar-chart";
  const height = opts.height ?? PLOT_HEIGHT;
  const color = opts.color ?? t.primary;
  const values = opts.data.map((d) => d.value);
  const max = opts.max ?? Math.max(1, ...values);

  const plotChildren: Element[] = [...gridRules(t)];
  // With printed values the label + gap consume ~20px at the top of each
  // column, so the value axis tops out below them instead of squashing the
  // tallest bar (flex shrink does exactly that — learned live).
  const scale = opts.showValues === true ? height - 22 : height;
  const bars: Element[] = opts.data.map((d, i) => {
    const pct = Math.max(0, Math.min(1, d.value / max));
    const px = Math.max(2, Math.round(pct * scale));
    // The painted bar: exact pixel height, no `flex_1` — inside a column a
    // growing child ignores its own height (learned live).
    const bar = div()
      .id(`${id}-bar-${i}`)
      .h(px)
      .bg(color)
      .rounded_t(4)
      .accessibility_label(`${d.label}: ${d.value}`)
      .tooltip(`${d.label}: ${d.value}`)
      .hover((s) => s.opacity(0.8));
    if (opts.showValues !== true)
      return bar.flex_1(); // direct child of the row: grow across the main axis
    // A bottom-aligned column so the printed value rides just above the bar.
    return v_flex()
      .id(`${id}-col-${i}`)
      .flex_1()
      .h(height)
      .justify_end()
      .gap(4)
      .children([
        div()
          .id(`${id}-value-${i}`)
          .text_xs()
          .text_center()
          .text_color(t.muted_foreground)
          .child(String(d.value)),
        bar.self_stretch(),
      ]);
  });
  plotChildren.push(...bars);

  const body: Element[] = [
    h_flex()
      .id(`${id}-plot`)
      .relative()
      .items_end()
      .gap(12)
      .h(height)
      .border_b(1)
      .border_color(t.border)
      .children(plotChildren),
    h_flex()
      .id(`${id}-x`)
      .gap(12)
      .mt(6)
      .children(
        opts.data.map((d, i) =>
          div()
            .id(`${id}-label-${i}`)
            .flex_1()
            .text_center()
            .text_xs()
            .text_color(t.muted_foreground)
            .child(d.label),
        ),
      ),
  ];

  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex()
    .id(id)
    .gap(8)
    .rounded_xl()
    .border(1)
    .border_color(t.border)
    .bg(t.card)
    .text_color(t.card_foreground)
    .p(24)
    .accessibility_label(opts.aria ?? chartSummary("Bar", opts.data));
  if (header.length > 0) chart.children(header.concat(body));
  else chart.children(body);
  return chart;
}

export interface LineChartOptions {
  id?: string;
  /** One point per datum, joined left to right by a 2px stroke. */
  data: ChartPoint[];
  /** Plot width in px (default 480). Geometry is fixed, not responsive. */
  width?: number;
  /** Plot height in px (default 200). */
  height?: number;
  /** Top of the value axis; defaults to the largest value in `data`. */
  max?: number;
  /** Stroke color; defaults to the theme primary. */
  color?: Color;
  title?: string;
  description?: string;
  /** Dots on each point, each carrying its datum as tooltip text (default on). */
  showDots?: boolean;
  aria?: string;
}

const PLOT_WIDTH = 480;

export function shadLineChart(opts: LineChartOptions): NativeElement {
  const t = tokens();
  const id = opts.id ?? "line-chart";
  const w = opts.width ?? PLOT_WIDTH;
  const h = opts.height ?? PLOT_HEIGHT;
  const color = opts.color ?? t.primary;
  const values = opts.data.map((d) => d.value);
  const max = opts.max ?? Math.max(1, ...values);
  const n = opts.data.length;
  const padX = 24;
  const padY = 10;
  const xAt = (i: number) => (n > 1 ? padX + (i * (w - 2 * padX)) / (n - 1) : w / 2);
  const yAt = (v: number) => h - padY - (v / max) * (h - 2 * padY);

  const plotChildren: Element[] = [...gridRules(t)];

  // The stroke is real GPUI geometry (PathBuilder), painted in the plot's own
  // coordinate space. `window.paint_path` belongs to a host call, so it is
  // drawn in render and skipped while `herdr-app check` renders headlessly.
  if (n > 1 && !checking()) {
    let pb = PathBuilder.stroke(2);
    pb = pb.move_to(xAt(0), yAt(values[0]));
    for (let i = 1; i < n; i++) pb = pb.line_to(xAt(i), yAt(values[i]));
    plotChildren.push(
      window
        .paint_path(pb.build(), color)
        .absolute()
        .top(0)
        .left(0)
        .w(w)
        .h(h),
    );
  }

  if (opts.showDots !== false) {
    for (let i = 0; i < n; i++) {
      plotChildren.push(
        div()
          .id(`${id}-dot-${i}`)
          .absolute()
          .left(xAt(i) - 4)
          .top(yAt(values[i]) - 4)
          .w(8)
          .h(8)
          .rounded_full()
          .bg(t.background)
          .border(1)
          .border_color(color)
          .cursor_pointer()
          .accessibility_label(`${opts.data[i].label}: ${values[i]}`)
          .tooltip(`${opts.data[i].label}: ${values[i]}`),
      );
    }
  }

  const body: Element[] = [
    div()
      .id(`${id}-plot`)
      .relative()
      .w(w)
      .h(h)
      .border_b(1)
      .border_color(t.border)
      .children(plotChildren),
    h_flex()
      .id(`${id}-x`)
      .relative()
      .h(16)
      .mt(6)
      .w(w)
      .children(
        opts.data.map((d, i) =>
          div()
            .id(`${id}-label-${i}`)
            .absolute()
            .left(Math.max(0, xAt(i) - 20))
            .w(40)
            .text_center()
            .text_xs()
            .text_color(t.muted_foreground)
            .child(d.label),
        ),
      ),
  ];

  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex()
    .id(id)
    .gap(8)
    .rounded_xl()
    .border(1)
    .border_color(t.border)
    .bg(t.card)
    .text_color(t.card_foreground)
    .p(24)
    .accessibility_label(opts.aria ?? chartSummary("Line", opts.data));
  if (header.length > 0) chart.children(header.concat(body));
  else chart.children(body);
  return chart;
}

// ---------------------------------------------------------------------------
// Carousel

export interface CarouselNavigateInfo {
  /** -1 for the previous button, 1 for the next. */
  direction: number;
  /** Item index the buttons asked to bring into view (zero-based). */
  target: number;
  /** Scroll offset at click time, in px. */
  offset: number;
  /** Viewport width at click time, in px. */
  viewport: number;
  /** Content width at click time, in px. */
  content: number;
  at_start: boolean;
  at_end: boolean;
}

export interface CarouselOptions {
  /** Name the scroll row is matched to its `Scrollbar` by. */
  id: string;
  /** Created in `init` (never in `render`) and handed back here. */
  handle: ScrollHandle;
  /** Carousel items; each is wrapped into a fixed-width slide. */
  children: Element[];
  /** Slide width in px (default 224). */
  itemWidth?: number;
  /** Slide gap in px (default 16). */
  gap?: number;
  /** Draw the paired horizontal scrollbar (default on). */
  scrollbar?: boolean;
  /** Scrollbar visibility: "scrolling" | "hover" | "always" (default "always"). */
  scrollbarMode?: ScrollbarMode;
  /** Element for the previous button; defaults to a "‹" glyph. */
  prevIcon?: Element;
  /** Element for the next button; defaults to a "›" glyph. */
  nextIcon?: Element;
  aria?: string;
  /** Fires on every previous/next click, with the handle's own measurements. */
  onNavigate?: (info: CarouselNavigateInfo, cx: Context) => void;
}

const ITEM_WIDTH = 224;
const CAROUSEL_GAP = 16;

export function shadCarousel(opts: CarouselOptions): NativeElement {
  const id = opts.id;
  const itemWidth = opts.itemWidth ?? ITEM_WIDTH;
  const gap = opts.gap ?? CAROUSEL_GAP;
  const n = opts.children.length;
  const pitch = itemWidth + gap;

  const navigate = (dir: number, cx: Context) => {
    const handle = opts.handle;
    const off = handle.offset();
    const vs = handle.viewport_size();
    const cs = handle.content_size();
    let target: number;
    if (dir > 0) {
      // The first slide whose start lies past the right edge: guaranteed not
      // visible, so `scroll_to_item` really moves (visible children stay put).
      target = Math.ceil((off.x + vs.width + 1) / pitch);
      if (target > n - 1) target = n - 1;
    } else {
      target = Math.floor((off.x - 1) / pitch);
      if (target < 0) target = 0;
    }
    handle.scroll_to_item(target);
    opts.onNavigate?.(
      {
        direction: dir,
        target,
        offset: off.x,
        viewport: vs.width,
        content: cs.width,
        at_start: off.x <= 0,
        at_end: off.x + vs.width >= cs.width - 1,
      },
      cx,
    );
  };

  const glyph = (text: string): Element =>
    div().text_lg().line_height(1).child(text);
  const prev = shadButton({
    id: `${id}-prev`,
    variant: "outline",
    size: "icon",
    child: opts.prevIcon ?? glyph("‹"),
    aria: "Previous slide",
  }).on_click((_e, cx) => navigate(-1, cx));
  const next = shadButton({
    id: `${id}-next`,
    variant: "outline",
    size: "icon",
    child: opts.nextIcon ?? glyph("›"),
    aria: "Next slide",
  }).on_click((_e, cx) => navigate(1, cx));

  const row = h_flex()
    .id(id)
    .overflow_x_scroll()
    .track_scroll(opts.handle)
    .gap(gap)
    .items_center()
    .py(4)
    .accessibility_label(opts.aria ?? "carousel")
    .children(
      opts.children.map((item, i) =>
        div()
          .id(`${id}-slide-${i}`)
          .w(itemWidth)
          .flex_none()
          .child(item),
      ),
    );

  const viewport = v_flex().id(`${id}-viewport`).relative().flex_1().min_w(0).child(row);
  if (opts.scrollbar !== false)
    viewport.child(
      Scrollbar.horizontal(id)
        .absolute()
        .inset_0()
        .mode(opts.scrollbarMode ?? "always"),
    );

  return h_flex().id(`${id}-root`).gap(8).items_center().children([prev, viewport, next]);
}
