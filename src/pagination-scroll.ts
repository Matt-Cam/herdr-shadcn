// herdr-shadcn Pagination + ScrollArea: shadcn/ui's visuals (new-york v4)
// on the gpui-base Pagination navigation landmark (with the base
// `pagination_items` window calculation) and the Scrollbar/ScrollHandle
// scroll machinery. Every color comes from tokens() at render time.
//
// shadcn source: registry/new-york-v4/ui/pagination.tsx
//   Pagination        nav, mx-auto flex w-full justify-center
//   (content)        flex row items-center gap-1
//   PaginationLink   buttonVariants ghost / outline when active, size icon
//                    (36px square), aria-current=page when active
//   Previous / Next  ghost, px-2.5, chevron icon + "Previous"/"Next" label
//   PaginationEllipsis size-9 flex center, aria-hidden "…" (MoreHorizontal)
//
// shadcn source: registry/new-york-v4/ui/scroll-area.tsx
//   ScrollArea  relative root; viewport size-full (the scrolling element)
//   ScrollBar   vertical w-2.5 along the right edge / horizontal h-2.5 along
//               the bottom; thumb rounded-full bg-border; radix default
//               visibility mode is "hover"
//
// Runtime notes: the Pagination primitive renders nothing on screen — it is
// the navigation landmark only; `pagination_items` is base's contribution
// (which numbers to show, gaps collapsed into ellipses) and is legal from
// render. A Scrollbar pairs BY NAME with the element that carries
// `.id(name)` + overflow_*_scroll (never overflow_*_scrollbar), and fills
// the element it is placed in — the documented placement is
// `.absolute().inset_0()` inside a `.relative()` parent. `scroll_to_item`
// addresses the scrolling element's zero-based DIRECT children, so content
// is mounted directly on the scroller (no wrapper element).

import { Button, Pagination, Scrollbar, pagination_items, v_flex, h_flex } from "gpui-base";
import type { ScrollHandle, ScrollbarMode } from "gpui-base";
import { div } from "gpui-kit";
import type { Context, Element, NativeElement, ScrollWheelEvent } from "gpui-kit";
import { tokens } from "./tokens";

// Re-exported so a group bundle built from this file alone still carries the
// theme tokens for the demo mod (the index bundle exports them anyway).
export { tokens } from "./tokens";
export { with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Pagination parts
//
// shadcn's PaginationContent/PaginationItem are a <ul>/<li> pair that only
// carries layout; here the row layout lives on the Pagination root
// (h_flex gap-1) and each link button is its own item.
// ---------------------------------------------------------------------------

export interface PaginationLinkOptions {
  /** Component id, required by gpui-base (one per button). */
  id: string | number;
  /** Button text (usually the page number). */
  label?: string;
  /** Extra content instead of (not beside) the label (icons). */
  children?: Element[];
  /** The current page: draws the outline (active) style + selected state. */
  active?: boolean;
  disabled?: boolean;
  /** Screen-reader label; defaults to the label. */
  aria?: string;
  /**
   * Horizontal padding in px. Omitted → a 36px square button (shadcn's
   * icon-sized link); provided → a text button (shadcn's Previous/Next shape).
   */
  px?: number;
  on_click?: (cx: Context) => void;
}

function paginationButton(opts: PaginationLinkOptions): NativeElement {
  const t = tokens();
  let e = Button.new(opts.id)
    .disabled(opts.disabled === true)
    .selected(opts.active === true)
    .h(36)
    .gap_1()
    .items_center()
    .justify_center()
    .rounded_md()
    .text_sm()
    .font_medium()
    .text_color(t.foreground);
  // shadcn sizes: icon = h-9 w-9 square; Previous/Next = px-2.5.
  if (opts.px !== undefined) {
    e = e.px(opts.px);
  } else {
    e = e.w(36);
  }
  // Active link = shadcn's outline variant; inactive = ghost (transparent).
  if (opts.active === true) {
    e = e.bg(t.background).border(1).border_color(t.input);
  }
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label!);
  }
  e = opts.children ? e.children(opts.children) : e.child(opts.label ?? "");
  if (opts.on_click) {
    // The handler gets its own cx (never the render pass's).
    e = e.on_click((_e, cx) => opts.on_click!(cx));
  }

  if (!opts.disabled) {
    e = e
      .cursor_pointer()
      .hover((s) => s.bg(t.accent).text_color(t.accent_foreground))
      .active((s) => s.opacity(0.8))
      .focus((s) => s.border_color(t.ring).border(1));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}

/** One page-number link: ghost button, outline + selected when active. */
export function shadPaginationLink(opts: PaginationLinkOptions): NativeElement {
  return paginationButton(opts);
}

/**
 * shadcn's PaginationEllipsis: a 36px muted "…" standing for the hidden
 * pages. aria-hidden in shadcn; base's entry names the inclusive range it
 * stands for, but shadcn's ellipsis is inert, so it stays inert here.
 */
export interface PaginationEllipsisOptions {
  id?: string | number;
  /** The "MoreHorizontal" icon; any svg(...) element. Default: text "…". */
  icon?: Element;
}

export function shadPaginationEllipsis(
  opts: PaginationEllipsisOptions = {},
): NativeElement {
  const t = tokens();
  return div()
    .id(String(opts.id ?? "pagination-ellipsis"))
    .flex()
    .items_center()
    .justify_center()
    .w(36)
    .h(36)
    .text_color(t.muted_foreground)
    .child(opts.icon ?? "…");
}

export type PaginationDirection = "previous" | "next";

export interface PaginationSiblingOptions {
  id: string | number;
  direction: PaginationDirection;
  /** Current page, 1-based (the mod owns it — Pagination is controlled). */
  page: number;
  total_pages: number;
  /** Receives the target page when the button is pressed. */
  on_page_change?: (page: number, cx: Context) => void;
  /** Show the "Previous"/"Next" text label beside the chevron. Default true. */
  label?: boolean;
  /** The chevron element, e.g. `svg("mods/<mod>/chevron-left.svg").size(16)`. */
  icon?: Element;
}

/**
 * shadcn's PaginationPrevious / PaginationNext in one factory: ghost button,
 * chevron + label, disabled (dimmed, blocks the press) at the ends.
 */
export function shadPaginationSibling(
  opts: PaginationSiblingOptions,
): NativeElement {
  const target =
    opts.direction === "previous" ? opts.page - 1 : opts.page + 1;
  const disabled = target < 1 || target > opts.total_pages;
  const name = opts.direction === "previous" ? "Previous" : "Next";
  // Text-glyph chevron fallback when no svg icon is supplied.
  const icon =
    opts.icon ??
    div().child(opts.direction === "previous" ? "‹" : "›");

  return paginationButton({
    id: opts.id,
    px: 10,
    disabled,
    aria: `Go to ${opts.direction} page`,
    children: [
      icon,
      ...(opts.label === false
        ? []
        : [
            div()
              .id(String(opts.id) + "-label")
              .child(name),
          ]),
    ],
    on_click: (cx) => opts.on_page_change?.(target, cx),
  });
}

/** shadcn's PaginationPrevious. */
export function shadPaginationPrevious(
  opts: Omit<PaginationSiblingOptions, "direction">,
): NativeElement {
  return shadPaginationSibling({ ...opts, direction: "previous" });
}

/** shadcn's PaginationNext. */
export function shadPaginationNext(
  opts: Omit<PaginationSiblingOptions, "direction">,
): NativeElement {
  return shadPaginationSibling({ ...opts, direction: "next" });
}

// ---------------------------------------------------------------------------
// Pagination — the composed nav: Previous + windowed page links + Next.
// ---------------------------------------------------------------------------

export interface PaginationOptions {
  /** Component id for the nav landmark (also prefixes the page buttons). */
  id: string;
  /** Current page, 1-based. Controlled: the mod stores it and passes it back. */
  page: number;
  total_pages: number;
  /** Window for `pagination_items`; default 7, clamped by base to >= 5. */
  visible_pages?: number;
  /** Fires with the pressed page (1-based); the mod updates its own state. */
  on_page_change?: (page: number, cx: Context) => void;
  /** "Previous"/"Next" labels beside the chevrons. Default true. */
  show_labels?: boolean;
  /** Chevron svgs, e.g. `svg("mods/<mod>/chevron-left.svg").size(16)`. */
  icon_prev?: Element;
  icon_next?: Element;
  /** Screen-reader name for the nav. Default "Pagination". */
  aria?: string;
}

export function shadPagination(opts: PaginationOptions): NativeElement {
  const entries = pagination_items(
    opts.page,
    opts.total_pages,
    opts.visible_pages,
  );
  const children: Element[] = [
    shadPaginationPrevious({
      id: opts.id + "-previous",
      page: opts.page,
      total_pages: opts.total_pages,
      on_page_change: opts.on_page_change,
      label: opts.show_labels,
      icon: opts.icon_prev,
    }),
    ...entries.map((item): Element =>
      item.ellipsis
        ? shadPaginationEllipsis({ id: opts.id + "-ellipsis" })
        : shadPaginationLink({
            id: `${opts.id}-page-${item.page}`,
            label: String(item.page),
            active: item.page === opts.page,
            aria: `Page ${item.page}${item.page === opts.page ? " (current)" : ""}`,
            on_click: (cx) => opts.on_page_change?.(item.page, cx),
          }),
    ),
    shadPaginationNext({
      id: opts.id + "-next",
      page: opts.page,
      total_pages: opts.total_pages,
      on_page_change: opts.on_page_change,
      label: opts.show_labels,
      icon: opts.icon_next,
    }),
  ];

  // shadcn: nav mx-auto flex w-full justify-center; content gap-1 centered.
  return Pagination.new(opts.id)
    .accessibility_label(opts.aria ?? "Pagination")
    .w_full()
    .h_flex()
    .items_center()
    .justify_center()
    .gap_1()
    .children(children);
}

// ---------------------------------------------------------------------------
// ScrollArea — relative root + named overflow viewport + matching Scrollbar.
//
// The children are mounted DIRECTLY on the scrolling element (shadcn's
// viewport): `scroll_to_item` and the ScrollHandle address the scroller's
// zero-based direct children, and a wrapper would break that addressing
// (the wrapper would be the only direct child).
// ---------------------------------------------------------------------------

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaOptions {
  /**
   * Name that pairs the scroller and its Scrollbar (also the scroller's
   * element id). One name per scroll area.
   */
  id: string;
  /** Content, mounted directly on the scrolling element. */
  children: Element | Element[];
  /** Which axes scroll and which bar(s) are drawn. Default "vertical". */
  orientation?: ScrollAreaOrientation;
  /**
   * Definite outer height in px. Omitted → the root flexes to fill its
   * container (`flex_1().min_h(0)`); a scrolling region needs one or the
   * other to lay out non-zero.
   */
  height?: number;
  /** Definite outer width in px. Omitted → `w_full()`. */
  width?: number;
  /**
   * When the bar shows itself: "scrolling" | "hover" | "always".
   * Default "hover" — radix's default, which shadcn inherits.
   */
  scrollbar_mode?: ScrollbarMode;
  /**
   * `ScrollHandle.new()` created in `init` — attaches with `track_scroll`
   * so the mod can drive the area (`scroll_to_item`) and read its position.
   */
  handle?: ScrollHandle;
  /** Fires on every wheel/trackpad notch over the area. */
  on_scroll_wheel?: (event: ScrollWheelEvent, cx: Context) => void;
  /** Screen-reader name for the scrolling region. */
  aria?: string;
}

export function shadScrollArea(opts: ScrollAreaOptions): NativeElement {
  const o = opts.orientation ?? "vertical";
  const kids = Array.isArray(opts.children) ? opts.children : [opts.children];

  // The scrolling element: named, overflowing on the chosen axes, laid out
  // as a column (vertical/both) or a row (horizontal) so the children stack
  // the way shadcn's viewport content flows. Verified live: the root must be
  // a flex container for `size_full()` to give the scroller the root's box
  // — inside a plain div it lays out content-sized, never scrolls, and the
  // paired Scrollbar reports "drives nothing".
  let scroller = (o === "horizontal" ? h_flex() : v_flex())
    .id(opts.id)
    .size_full()
    .when(o === "vertical", (e) => e.overflow_y_scroll())
    .when(o === "horizontal", (e) => e.overflow_x_scroll())
    .when(o === "both", (e) => e.overflow_scroll());
  if (opts.handle) scroller = scroller.track_scroll(opts.handle);
  if (opts.on_scroll_wheel) {
    const h = opts.on_scroll_wheel;
    scroller = scroller.on_scroll_wheel((e, cx) => h(e, cx));
  }
  if (opts.aria) scroller = scroller.accessibility_label(opts.aria);
  scroller = scroller.children(kids);

  let root = v_flex()
    .id(opts.id + "-scroll-area")
    .relative()
    .when(opts.height !== undefined, (e) => e.h(opts.height!))
    .when(opts.height === undefined, (e) => e.flex_1().min_h(0))
    .when(opts.width !== undefined, (e) => e.w(opts.width!))
    .when(opts.width === undefined, (e) => e.w_full());
  // The bars: matched by name to the scroller, each placed absolutely over
  // the root (it fills the root; base draws the thumb along the edge the
  // bar owns). Verified live: the both-axes `Scrollbar.new(id)` bar eats
  // every click in the pane (its hit area escapes its root) — for "both",
  // two single-axis bars with the same name stay contained and both drive
  // the scroller.
  const mode = opts.scrollbar_mode ?? "hover";
  const bars: NativeElement[] =
    o === "vertical"
      ? [Scrollbar.vertical(opts.id)]
      : o === "horizontal"
        ? [Scrollbar.horizontal(opts.id)]
        : [Scrollbar.vertical(opts.id), Scrollbar.horizontal(opts.id)];
  let out: NativeElement = root.child(scroller);
  for (const b of bars) out = out.child(b.absolute().inset_0().mode(mode));
  return out;
}
