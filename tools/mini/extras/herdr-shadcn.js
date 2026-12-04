// src/extras.ts
import { div, PathBuilder } from "gpui-kit";
import { checking } from "herdr";
import { h_flex, v_flex, Scrollbar } from "gpui-base";

// src/tokens.ts
import { theme } from "herdr";
function tokens() {
  const t = theme();
  return {
    background: t.background,
    foreground: t.foreground,
    card: t.card ?? t.popover ?? t.raised,
    card_foreground: t.card_foreground ?? t.foreground,
    popover: t.popover,
    popover_foreground: t.foreground,
    primary: t.primary ?? t.solid,
    primary_foreground: t.primary_foreground ?? t.solid_foreground,
    secondary: t.secondary ?? t.raised,
    secondary_foreground: t.secondary_foreground ?? t.foreground,
    muted: t.secondary ?? t.raised,
    muted_foreground: t.muted_foreground ?? t.dim ?? t.muted,
    accent: t.accent ?? t.hover,
    accent_foreground: t.accent_foreground ?? t.foreground,
    destructive: t.destructive ?? t.blocked,
    destructive_foreground: t.destructive_foreground ?? t.foreground,
    border: t.border,
    input: t.input,
    ring: t.ring
  };
}
function with_alpha(color, alpha) {
  const a = Math.round(alpha * 255).toString(16).padStart(2, "0");
  return (color.length === 9 ? color.slice(0, 7) : color) + a;
}

// src/button.ts
import { Button } from "gpui-base";
var HEIGHT = { sm: 32, default: 36, lg: 40, icon: 36 };
var PAD_X = { sm: 12, default: 16, lg: 16, icon: 0 };
function shadButton(opts) {
  const variant = opts.variant ?? "default";
  const size = opts.size ?? "default";
  const t = tokens();
  const el = Button.new(opts.id).disabled(opts.disabled === true);
  let bg = null;
  let fg = t.foreground;
  let bgHover = null;
  let fgHover = null;
  let border = null;
  let underline = false;
  switch (variant) {
    case "default":
      bg = t.primary;
      fg = t.primary_foreground;
      bgHover = with_alpha(t.primary, 0.9);
      break;
    case "secondary":
      bg = t.secondary;
      fg = t.secondary_foreground;
      bgHover = with_alpha(t.secondary, 0.8);
      break;
    case "destructive":
      bg = t.destructive;
      fg = t.destructive_foreground;
      bgHover = with_alpha(t.destructive, 0.9);
      break;
    case "outline":
      bg = t.background;
      fg = t.foreground;
      border = t.input;
      bgHover = t.accent;
      fgHover = t.accent_foreground;
      break;
    case "ghost":
      bg = null;
      fg = t.foreground;
      bgHover = t.accent;
      fgHover = t.accent_foreground;
      break;
    case "link":
      bg = null;
      fg = t.primary;
      underline = true;
      break;
  }
  let e = el.h(HEIGHT[size]).px(PAD_X[size]).gap(size === "icon" ? 0 : 8).items_center().justify_center().rounded_md().text_sm().font_medium().text_color(fg);
  if (size === "icon") e = e.w(HEIGHT[size]);
  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  if (underline) e = e.underline();
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  e = e.child(opts.child ?? opts.label ?? "");
  if (!opts.disabled) {
    e = e.cursor_pointer();
    const applyHover = (s) => {
      let h = s;
      if (bgHover !== null) h = h.bg(bgHover);
      if (fgHover !== null) h = h.text_color(fgHover);
      return h;
    };
    e = e.hover((s) => applyHover(s)).active((s) => s.opacity(0.8)).focus((s) => s.border_color(t.ring).border(1));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}

// src/extras.ts
var PLOT_HEIGHT = 200;
function gridRules(t) {
  const line = with_alpha(t.border, 0.6);
  return [25, 50, 75].map(
    (pct) => div().absolute().left(0).right(0).top(`${pct}%`).h(1).bg(line)
  );
}
function chartSummary(kind, data) {
  const points = data.map((d) => `${d.label} ${d.value}`).join(", ");
  return `${kind} chart. ${points}`;
}
function chartHeader(t, title, description) {
  const out = [];
  if (title) out.push(div().id("chart-title").text_sm().font_medium().child(title));
  if (description)
    out.push(
      div().id("chart-description").text_sm().text_color(t.muted_foreground).child(description)
    );
  return out;
}
function shadBarChart(opts) {
  const t = tokens();
  const id = opts.id ?? "bar-chart";
  const height = opts.height ?? PLOT_HEIGHT;
  const color = opts.color ?? t.primary;
  const values = opts.data.map((d) => d.value);
  const max = opts.max ?? Math.max(1, ...values);
  const plotChildren = [...gridRules(t)];
  const scale = opts.showValues === true ? height - 22 : height;
  const bars = opts.data.map((d, i) => {
    const pct = Math.max(0, Math.min(1, d.value / max));
    const px = Math.max(2, Math.round(pct * scale));
    const bar = div().id(`${id}-bar-${i}`).h(px).bg(color).rounded_t(4).accessibility_label(`${d.label}: ${d.value}`).tooltip(`${d.label}: ${d.value}`).hover((s) => s.opacity(0.8));
    if (opts.showValues !== true)
      return bar.flex_1();
    return v_flex().id(`${id}-col-${i}`).flex_1().h(height).justify_end().gap(4).children([
      div().id(`${id}-value-${i}`).text_xs().text_center().text_color(t.muted_foreground).child(String(d.value)),
      bar.self_stretch()
    ]);
  });
  plotChildren.push(...bars);
  const body = [
    h_flex().id(`${id}-plot`).relative().items_end().gap(12).h(height).border_b(1).border_color(t.border).children(plotChildren),
    h_flex().id(`${id}-x`).gap(12).mt(6).children(
      opts.data.map(
        (d, i) => div().id(`${id}-label-${i}`).flex_1().text_center().text_xs().text_color(t.muted_foreground).child(d.label)
      )
    )
  ];
  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex().id(id).gap(8).rounded_xl().border(1).border_color(t.border).bg(t.card).text_color(t.card_foreground).p(24).accessibility_label(opts.aria ?? chartSummary("Bar", opts.data));
  if (header.length > 0) chart.children(header.concat(body));
  else chart.children(body);
  return chart;
}
var PLOT_WIDTH = 480;
function shadLineChart(opts) {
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
  const xAt = (i) => n > 1 ? padX + i * (w - 2 * padX) / (n - 1) : w / 2;
  const yAt = (v) => h - padY - v / max * (h - 2 * padY);
  const plotChildren = [...gridRules(t)];
  if (n > 1 && !checking()) {
    let pb = PathBuilder.stroke(2);
    pb = pb.move_to(xAt(0), yAt(values[0]));
    for (let i = 1; i < n; i++) pb = pb.line_to(xAt(i), yAt(values[i]));
    plotChildren.push(
      window.paint_path(pb.build(), color).absolute().top(0).left(0).w(w).h(h)
    );
  }
  if (opts.showDots !== false) {
    for (let i = 0; i < n; i++) {
      plotChildren.push(
        div().id(`${id}-dot-${i}`).absolute().left(xAt(i) - 4).top(yAt(values[i]) - 4).w(8).h(8).rounded_full().bg(t.background).border(1).border_color(color).cursor_pointer().accessibility_label(`${opts.data[i].label}: ${values[i]}`).tooltip(`${opts.data[i].label}: ${values[i]}`)
      );
    }
  }
  const body = [
    div().id(`${id}-plot`).relative().w(w).h(h).border_b(1).border_color(t.border).children(plotChildren),
    h_flex().id(`${id}-x`).relative().h(16).mt(6).w(w).children(
      opts.data.map(
        (d, i) => div().id(`${id}-label-${i}`).absolute().left(Math.max(0, xAt(i) - 20)).w(40).text_center().text_xs().text_color(t.muted_foreground).child(d.label)
      )
    )
  ];
  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex().id(id).gap(8).rounded_xl().border(1).border_color(t.border).bg(t.card).text_color(t.card_foreground).p(24).accessibility_label(opts.aria ?? chartSummary("Line", opts.data));
  if (header.length > 0) chart.children(header.concat(body));
  else chart.children(body);
  return chart;
}
var ITEM_WIDTH = 224;
var CAROUSEL_GAP = 16;
function shadCarousel(opts) {
  const id = opts.id;
  const itemWidth = opts.itemWidth ?? ITEM_WIDTH;
  const gap = opts.gap ?? CAROUSEL_GAP;
  const n = opts.children.length;
  const pitch = itemWidth + gap;
  const navigate = (dir, cx) => {
    const handle = opts.handle;
    const off = handle.offset();
    const vs = handle.viewport_size();
    const cs = handle.content_size();
    let target;
    if (dir > 0) {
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
        at_end: off.x + vs.width >= cs.width - 1
      },
      cx
    );
  };
  const glyph = (text) => div().text_lg().line_height(1).child(text);
  const prev = shadButton({
    id: `${id}-prev`,
    variant: "outline",
    size: "icon",
    child: opts.prevIcon ?? glyph("\u2039"),
    aria: "Previous slide"
  }).on_click((_e, cx) => navigate(-1, cx));
  const next = shadButton({
    id: `${id}-next`,
    variant: "outline",
    size: "icon",
    child: opts.nextIcon ?? glyph("\u203A"),
    aria: "Next slide"
  }).on_click((_e, cx) => navigate(1, cx));
  const row = h_flex().id(id).overflow_x_scroll().track_scroll(opts.handle).gap(gap).items_center().py(4).accessibility_label(opts.aria ?? "carousel").children(
    opts.children.map(
      (item, i) => div().id(`${id}-slide-${i}`).w(itemWidth).flex_none().child(item)
    )
  );
  const viewport = v_flex().id(`${id}-viewport`).relative().flex_1().min_w(0).child(row);
  if (opts.scrollbar !== false)
    viewport.child(
      Scrollbar.horizontal(id).absolute().inset_0().mode(opts.scrollbarMode ?? "always")
    );
  return h_flex().id(`${id}-root`).gap(8).items_center().children([prev, viewport, next]);
}
export {
  shadBarChart,
  shadCarousel,
  shadLineChart,
  tokens,
  with_alpha
};
