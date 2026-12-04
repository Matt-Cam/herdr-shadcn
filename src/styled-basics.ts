// herdr-shadcn styled basics: Label, Separator, Skeleton, Alert (Title/
// Description), Breadcrumb (Item/Separator) and AspectRatio — shadcn/ui's
// plain non-interactive styled elements, ported with shadcn/ui's colors,
// radii and spacing from the new-york-v4 registry sources.
//
// All of these are pure styled `div`/`h_flex`/`v_flex` trees: the only
// runtime "primitive" involved is the layout element itself, so the whole
// group is color tokens + geometry. Interactive niceties that shadcn gets
// from CSS (skeleton pulse animation, text-wrap/line-clamp on alerts) have
// no runtime API and are skipped — see reports/styled-basics.md.

import { div } from "gpui-kit";
import type { Color, Context, Element, NativeElement } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------- Label

export interface LabelOptions {
  /** Text label; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

/** shadcn Label: `flex items-center gap-2 text-sm font-medium`. */
export function shadLabel(opts: LabelOptions): NativeElement {
  let e = h_flex()
    .items_center()
    .gap(8)
    .text_sm()
    .font_medium()
    .text_color(tokens().foreground)
    .child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.id("label-" + (opts.aria ?? opts.label));
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  return e;
}

// ------------------------------------------------------------- Separator

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorOptions {
  /** `horizontal` (1px rule, full width) or `vertical` (1px, full height). */
  orientation?: SeparatorOrientation;
  /** Optional element id. */
  id?: string;
}

/** shadcn Separator: a 1px `bg-border` rule; horizontal h-px w-full, vertical w-px h-full. */
export function shadSeparator(opts: SeparatorOptions): NativeElement {
  const o = opts.orientation ?? "horizontal";
  let e = div().flex_none().bg(tokens().border);
  if (o === "horizontal") e = e.h_px().w_full();
  else e = e.w_px().h_full();
  if (opts.id) e = e.id(opts.id);
  return e;
}

// -------------------------------------------------------------- Skeleton

export interface SkeletonOptions {
  /** Width in px, or "100%" for full width. Other percent strings are not
   * supported: the runtime resolves them against an unpredictable base
   * ("50%" and "70%" both measured ~1.2x too wide live). */
  w?: number | "100%";
  /** Height in px. Default 16. */
  h?: number;
  /** Avatar-style round skeleton instead of rounded-md. */
  circle?: boolean;
  /** Optional element id. */
  id?: string;
  /** Screen-reader label. */
  aria?: string;
}

/** shadcn Skeleton: a `rounded-md bg-accent` placeholder block.
 *
 * shadcn pulses it (`animate-pulse`); the runtime has no looping element
 * animation, so this ships static (a redraw timer in the library would
 * force repaints on every host mod — deliberately not done).
 *
 * Runtime facts baked in: an empty, fixed-size child of a fixed-height
 * flex column renders at zero size unless it opts out of flex sizing, so
 * the block carries `flex_none()`; `"100%"` maps to the `w_full()` method
 * (a bare percent string in `.w()` renders as zero in that same context).
 */
export function shadSkeleton(opts: SkeletonOptions): NativeElement {
  const t = tokens();
  let e = div().flex_none().bg(t.accent);
  if (opts.w === undefined || opts.w === "100%") e = e.w_full();
  else e = e.w(opts.w);
  e = e.h(opts.h ?? 16);
  e = (opts.circle ? e.rounded_full() : e.rounded_md());
  if (opts.id) e = e.id(opts.id);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}

// ----------------------------------------------------------------- Alert

export type AlertVariant = "default" | "destructive";

export interface AlertOptions {
  /** `default` or `destructive`; sets the alert's base text color, which an
   * `icon` child inherits (shadcn's `>svg:text-current`). */
  variant?: AlertVariant;
  /** Optional leading 16px icon element (shadcn places `>svg` in a 16px column). */
  icon?: Element;
  /** AlertTitle / AlertDescription elements (and anything else). */
  children: Element[];
  /** Optional element id. */
  id?: string;
}

/** shadcn Alert: `grid w-full rounded-lg border px-4 py-3 text-sm` on bg-card. */
export function shadAlert(opts: AlertOptions): NativeElement {
  const t = tokens();
  let e = v_flex()
    .w_full()
    .rounded_lg()
    .border(1)
    .border_color(t.border)
    .bg(t.card)
    .text_color((opts.variant ?? "default") === "destructive"
      ? t.destructive
      : t.card_foreground)
    .px(16)
    .py(12);

  let content: NativeElement = v_flex().flex_1().gap(2).children(opts.children);
  if (opts.icon) {
    content = h_flex()
      .items_start()
      .gap(12)
      .child(opts.icon)
      .child(content);
  }
  e = e.child(content);
  if (opts.id) e = e.id(opts.id);
  return e;
}

export interface AlertTitleOptions {
  /** Text title; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of the label. */
  child?: Element;
  /** Must match the enclosing Alert's variant so destructive colors apply. */
  variant?: AlertVariant;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

/** shadcn AlertTitle: `font-medium` (destructive alerts turn it destructive). */
export function shadAlertTitle(opts: AlertTitleOptions): NativeElement {
  const t = tokens();
  const fg: Color = (opts.variant ?? "default") === "destructive"
    ? t.destructive
    : t.card_foreground;
  let e = div()
    .text_sm()
    .font_medium()
    .text_color(fg)
    .child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  return e;
}

export interface AlertDescriptionOptions {
  /** Text; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of the label. */
  child?: Element;
  /** Must match the enclosing Alert's variant (destructive tints the text 90%). */
  variant?: AlertVariant;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

/** shadcn AlertDescription: `text-sm text-muted-foreground` (destructive: /90 destructive). */
export function shadAlertDescription(opts: AlertDescriptionOptions): NativeElement {
  const t = tokens();
  const fg: Color = (opts.variant ?? "default") === "destructive"
    ? with_alpha(t.destructive, 0.9)
    : t.muted_foreground;
  let e = div().text_sm().text_color(fg).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  return e;
}

// ----------------------------------------------------------- Breadcrumbs

export interface BreadcrumbItemOptions {
  /** Item text; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of the label. */
  child?: Element;
  /** Current-page item: `text-foreground`, not clickable (last item). */
  page?: boolean;
  /** Click handler for link items (wired on this element's div). */
  on_click?: (cx: Context) => void;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
  /** Optional element id. */
  id?: string;
}

/** shadcn BreadcrumbItem: `inline-flex items-center gap-1.5`, link-styled
 * (muted, hover foreground) unless `page`, in which case foreground. */
export function shadBreadcrumbItem(opts: BreadcrumbItemOptions): NativeElement {
  const t = tokens();
  const interactive = !opts.page && !!opts.on_click;
  let e = h_flex()
    .items_center()
    .gap(6)
    .text_sm()
    .text_color(opts.page ? t.foreground : t.muted_foreground)
    .child(opts.child ?? opts.label ?? "");

  if (opts.id) e = e.id(opts.id);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  // Runtime fact: hover style-states only apply to elements carrying a
  // role; "default_button" is the lightest role a hover-highlighted anchor
  // can take (click handlers fire on plain divs regardless).
  if (!opts.page) {
    e = e.role("default_button");
    if (interactive) {
      e = e
        .cursor_pointer()
        .on_click((_e, cx) => opts.on_click!(cx))
        .hover((s) => s.text_color(t.foreground));
    } else {
      // Non-clickable link item still hover-highlights like shadcn's anchor.
      e = e.hover((s) => s.text_color(t.foreground));
    }
  }
  return e;
}

export interface BreadcrumbSeparatorOptions {
  /** Custom separator content; default is a "›" chevron glyph. */
  child?: Element;
  /** Optional element id. */
  id?: string;
}

/** shadcn BreadcrumbSeparator: the `›` between items (muted). */
export function shadBreadcrumbSeparator(
  opts: BreadcrumbSeparatorOptions = {},
): NativeElement {
  const t = tokens();
  let e = div()
    .flex_none()
    .text_sm()
    .text_color(t.muted_foreground)
    .child(opts.child ?? "›");
  if (opts.id) e = e.id(opts.id);
  return e;
}

export interface BreadcrumbOptions {
  /** Alternating items and separators, e.g.
   * `[itemA, sep(), itemB, sep(), page]` (see `interleave` below). */
  children: Element[];
  /** Screen-reader label for the nav. */
  aria?: string;
  /** Optional element id. */
  id?: string;
}

/** shadcn Breadcrumb: the `ol` row — `flex items-center gap-1.5 text-sm text-muted-foreground`. */
export function shadBreadcrumb(opts: BreadcrumbOptions): NativeElement {
  let e = h_flex()
    .items_center()
    .gap(6)
    .text_sm()
    .text_color(tokens().muted_foreground)
    .children(opts.children)
    .accessibility_label(opts.aria ?? "breadcrumb");
  if (opts.id) e = e.id(opts.id);
  return e;
}

/** Convenience: `[a, sep, b, sep, …, page]` from item option lists.
 * The last entry is rendered as the current page unless it explicitly
 * sets `page: false`; separators are inserted automatically. */
export function interleaveBreadcrumbItems(
  items: BreadcrumbItemOptions[],
): Element[] {
  const out: Element[] = [];
  items.forEach((item, i) => {
    const isLast = i === items.length - 1;
    out.push(shadBreadcrumbItem(isLast && item.page !== false ? { ...item, page: true } : item));
    if (!isLast) out.push(shadBreadcrumbSeparator());
  });
  return out;
}

// ---------------------------------------------------------- AspectRatio

export interface AspectRatioOptions {
  /** Content width in px (the runtime offers no element measurement, so the
   * ratio is realized against a caller-given width, not the layout width). */
  width: number;
  /** Width ÷ height. Default 1 (square). Ignored when `height` is given. */
  ratio?: number;
  /** Explicit height in px; overrides `ratio`. */
  height?: number;
  /** Content element; size it to fill (e.g. `.size_full()`). */
  child: Element;
  /** Optional element id. */
  id?: string;
  /** Screen-reader label. */
  aria?: string;
}

/** shadcn AspectRatio: a box with the given width:height ratio that clips
 * its content. shadcn's is fully responsive (measures the parent); a mod
 * cannot measure elements, so the box is sized from `width` + `ratio`.
 * `flex_none()` keeps the fixed box from collapsing when it sits directly
 * in a fixed-height flex column. */
export function shadAspectRatio(opts: AspectRatioOptions): NativeElement {
  const ratio = opts.ratio ?? 1;
  const height = opts.height ?? Math.round(opts.width / ratio);
  let e = div()
    .flex_none()
    .w(opts.width)
    .h(height)
    .overflow_hidden()
    .child(opts.child);
  if (opts.id) e = e.id(opts.id);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}

// Re-exported so a bundled herdr-shadcn.js can theme itself (mini-demos).
export { tokens, with_alpha };
