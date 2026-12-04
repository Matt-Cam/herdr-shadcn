// src/pagination-scroll.ts
import { Button, Pagination, Scrollbar, pagination_items, v_flex, h_flex } from "gpui-base";
import { div } from "gpui-kit";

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

// src/pagination-scroll.ts
function paginationButton(opts) {
  const t = tokens();
  let e = Button.new(opts.id).disabled(opts.disabled === true).selected(opts.active === true).h(36).gap_1().items_center().justify_center().rounded_md().text_sm().font_medium().text_color(t.foreground);
  if (opts.px !== void 0) {
    e = e.px(opts.px);
  } else {
    e = e.w(36);
  }
  if (opts.active === true) {
    e = e.bg(t.background).border(1).border_color(t.input);
  }
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label);
  }
  e = opts.children ? e.children(opts.children) : e.child(opts.label ?? "");
  if (opts.on_click) {
    e = e.on_click((_e, cx) => opts.on_click(cx));
  }
  if (!opts.disabled) {
    e = e.cursor_pointer().hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).active((s) => s.opacity(0.8)).focus((s) => s.border_color(t.ring).border(1));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}
function shadPaginationLink(opts) {
  return paginationButton(opts);
}
function shadPaginationEllipsis(opts = {}) {
  const t = tokens();
  return div().id(String(opts.id ?? "pagination-ellipsis")).flex().items_center().justify_center().w(36).h(36).text_color(t.muted_foreground).child(opts.icon ?? "\u2026");
}
function shadPaginationSibling(opts) {
  const target = opts.direction === "previous" ? opts.page - 1 : opts.page + 1;
  const disabled = target < 1 || target > opts.total_pages;
  const name = opts.direction === "previous" ? "Previous" : "Next";
  const icon = opts.icon ?? div().child(opts.direction === "previous" ? "\u2039" : "\u203A");
  return paginationButton({
    id: opts.id,
    px: 10,
    disabled,
    aria: `Go to ${opts.direction} page`,
    children: [
      icon,
      ...opts.label === false ? [] : [
        div().id(String(opts.id) + "-label").child(name)
      ]
    ],
    on_click: (cx) => opts.on_page_change?.(target, cx)
  });
}
function shadPaginationPrevious(opts) {
  return shadPaginationSibling({ ...opts, direction: "previous" });
}
function shadPaginationNext(opts) {
  return shadPaginationSibling({ ...opts, direction: "next" });
}
function shadPagination(opts) {
  const entries = pagination_items(
    opts.page,
    opts.total_pages,
    opts.visible_pages
  );
  const children = [
    shadPaginationPrevious({
      id: opts.id + "-previous",
      page: opts.page,
      total_pages: opts.total_pages,
      on_page_change: opts.on_page_change,
      label: opts.show_labels,
      icon: opts.icon_prev
    }),
    ...entries.map(
      (item) => item.ellipsis ? shadPaginationEllipsis({ id: opts.id + "-ellipsis" }) : shadPaginationLink({
        id: `${opts.id}-page-${item.page}`,
        label: String(item.page),
        active: item.page === opts.page,
        aria: `Page ${item.page}${item.page === opts.page ? " (current)" : ""}`,
        on_click: (cx) => opts.on_page_change?.(item.page, cx)
      })
    ),
    shadPaginationNext({
      id: opts.id + "-next",
      page: opts.page,
      total_pages: opts.total_pages,
      on_page_change: opts.on_page_change,
      label: opts.show_labels,
      icon: opts.icon_next
    })
  ];
  return Pagination.new(opts.id).accessibility_label(opts.aria ?? "Pagination").w_full().h_flex().items_center().justify_center().gap_1().children(children);
}
function shadScrollArea(opts) {
  const o = opts.orientation ?? "vertical";
  const kids = Array.isArray(opts.children) ? opts.children : [opts.children];
  let scroller = (o === "horizontal" ? h_flex() : v_flex()).id(opts.id).size_full().when(o === "vertical", (e) => e.overflow_y_scroll()).when(o === "horizontal", (e) => e.overflow_x_scroll()).when(o === "both", (e) => e.overflow_scroll());
  if (opts.handle) scroller = scroller.track_scroll(opts.handle);
  if (opts.on_scroll_wheel) {
    const h = opts.on_scroll_wheel;
    scroller = scroller.on_scroll_wheel((e, cx) => h(e, cx));
  }
  if (opts.aria) scroller = scroller.accessibility_label(opts.aria);
  scroller = scroller.children(kids);
  let root = v_flex().id(opts.id + "-scroll-area").relative().when(opts.height !== void 0, (e) => e.h(opts.height)).when(opts.height === void 0, (e) => e.flex_1().min_h(0)).when(opts.width !== void 0, (e) => e.w(opts.width)).when(opts.width === void 0, (e) => e.w_full());
  const mode = opts.scrollbar_mode ?? "hover";
  const bars = o === "vertical" ? [Scrollbar.vertical(opts.id)] : o === "horizontal" ? [Scrollbar.horizontal(opts.id)] : [Scrollbar.vertical(opts.id), Scrollbar.horizontal(opts.id)];
  let out = root.child(scroller);
  for (const b of bars) out = out.child(b.absolute().inset_0().mode(mode));
  return out;
}
export {
  shadPagination,
  shadPaginationEllipsis,
  shadPaginationLink,
  shadPaginationNext,
  shadPaginationPrevious,
  shadPaginationSibling,
  shadScrollArea,
  tokens,
  with_alpha
};
