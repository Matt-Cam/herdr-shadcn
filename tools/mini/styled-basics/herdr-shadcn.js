// src/styled-basics.ts
import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";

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

// src/styled-basics.ts
function shadLabel(opts) {
  let e = h_flex().items_center().gap(8).text_sm().font_medium().text_color(tokens().foreground).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.id("label-" + (opts.aria ?? opts.label));
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadSeparator(opts) {
  const o = opts.orientation ?? "horizontal";
  let e = div().flex_none().bg(tokens().border);
  if (o === "horizontal") e = e.h_px().w_full();
  else e = e.w_px().h_full();
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadSkeleton(opts) {
  const t = tokens();
  let e = div().flex_none().bg(t.accent);
  if (opts.w === void 0 || opts.w === "100%") e = e.w_full();
  else e = e.w(opts.w);
  e = e.h(opts.h ?? 16);
  e = opts.circle ? e.rounded_full() : e.rounded_md();
  if (opts.id) e = e.id(opts.id);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}
function shadAlert(opts) {
  const t = tokens();
  let e = v_flex().w_full().rounded_lg().border(1).border_color(t.border).bg(t.card).text_color((opts.variant ?? "default") === "destructive" ? t.destructive : t.card_foreground).px(16).py(12);
  let content = v_flex().flex_1().gap(2).children(opts.children);
  if (opts.icon) {
    content = h_flex().items_start().gap(12).child(opts.icon).child(content);
  }
  e = e.child(content);
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadAlertTitle(opts) {
  const t = tokens();
  const fg = (opts.variant ?? "default") === "destructive" ? t.destructive : t.card_foreground;
  let e = div().text_sm().font_medium().text_color(fg).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadAlertDescription(opts) {
  const t = tokens();
  const fg = (opts.variant ?? "default") === "destructive" ? with_alpha(t.destructive, 0.9) : t.muted_foreground;
  let e = div().text_sm().text_color(fg).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadBreadcrumbItem(opts) {
  const t = tokens();
  const interactive = !opts.page && !!opts.on_click;
  let e = h_flex().items_center().gap(6).text_sm().text_color(opts.page ? t.foreground : t.muted_foreground).child(opts.child ?? opts.label ?? "");
  if (opts.id) e = e.id(opts.id);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (!opts.page) {
    e = e.role("default_button");
    if (interactive) {
      e = e.cursor_pointer().on_click((_e, cx) => opts.on_click(cx)).hover((s) => s.text_color(t.foreground));
    } else {
      e = e.hover((s) => s.text_color(t.foreground));
    }
  }
  return e;
}
function shadBreadcrumbSeparator(opts = {}) {
  const t = tokens();
  let e = div().flex_none().text_sm().text_color(t.muted_foreground).child(opts.child ?? "\u203A");
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadBreadcrumb(opts) {
  let e = h_flex().items_center().gap(6).text_sm().text_color(tokens().muted_foreground).children(opts.children).accessibility_label(opts.aria ?? "breadcrumb");
  if (opts.id) e = e.id(opts.id);
  return e;
}
function interleaveBreadcrumbItems(items) {
  const out = [];
  items.forEach((item, i) => {
    const isLast = i === items.length - 1;
    out.push(shadBreadcrumbItem(isLast && item.page !== false ? { ...item, page: true } : item));
    if (!isLast) out.push(shadBreadcrumbSeparator());
  });
  return out;
}
function shadAspectRatio(opts) {
  const ratio = opts.ratio ?? 1;
  const height = opts.height ?? Math.round(opts.width / ratio);
  let e = div().flex_none().w(opts.width).h(height).overflow_hidden().child(opts.child);
  if (opts.id) e = e.id(opts.id);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}
export {
  interleaveBreadcrumbItems,
  shadAlert,
  shadAlertDescription,
  shadAlertTitle,
  shadAspectRatio,
  shadBreadcrumb,
  shadBreadcrumbItem,
  shadBreadcrumbSeparator,
  shadLabel,
  shadSeparator,
  shadSkeleton,
  tokens,
  with_alpha
};
