// src/navigation.ts
import { div } from "gpui-kit";
import { h_flex, v_flex, Popover } from "gpui-base";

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

// src/navigation.ts
var TRIGGER_H = 36;
var TRIGGER_PX = 16;
function triggerSurface(t, open, active) {
  return {
    bg: open || active ? with_alpha(t.accent, 0.5) : t.background,
    fg: open || active ? t.accent_foreground : t.foreground
  };
}
function buildLinkPanelItem(id, link) {
  const t = tokens();
  const kids = [];
  if (link.icon) {
    kids.push(
      h_flex().id(`${id}-icon`).w(16).h(16).flex_none().items_center().child(link.icon)
    );
  }
  kids.push(div().id(`${id}-title`).font_medium().child(link.title));
  if (link.description) {
    kids.push(
      div().id(`${id}-desc`).text_sm().text_color(t.muted_foreground).child(link.description)
    );
  }
  let item = v_flex().id(id).flex_none().w(208).gap(4).px(8).py(8).rounded_sm().text_sm().role("default_button").accessibility_label(link.title).text_color(t.popover_foreground).children(kids);
  item = item.cursor_pointer().hover((s) => s.bg(t.accent));
  if (link.onSelect) {
    item = item.on_click((_e, cx) => link.onSelect(cx));
  }
  return item;
}
function buildPanel(id, links, columns, aria) {
  const t = tokens();
  const cols = [];
  const width = Math.ceil(links.length / columns);
  for (let c = 0; c < columns; c++) {
    const slice = links.slice(c * width, (c + 1) * width);
    if (slice.length === 0) continue;
    cols.push(
      v_flex().id(`${id}-col-${c}`).flex_none().gap(8).children(
        slice.map((l, i) => buildLinkPanelItem(`${id}-link-${c}-${i}`, l))
      )
    );
  }
  return h_flex().id(`${id}-content`).flex_none().gap(8).p(8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().role("menu").accessibility_label(aria ?? "Navigation menu panel").children(cols);
}
function shadNavigationMenu(opts) {
  const t = tokens();
  return h_flex().id(String(opts.id)).flex_none().items_center().gap(4).p(4).role("navigation").accessibility_label(opts.aria ?? "Navigation menu").children(
    opts.items.map((entry, i) => {
      const itemId = `${opts.id}-item-${i}`;
      if (entry.kind === "link") {
        const surf2 = triggerSurface(t, false, entry.active === true);
        const hoverFg = t.accent_foreground;
        let link = h_flex().id(itemId).flex_none().h(TRIGGER_H).px(TRIGGER_PX).items_center().rounded_md().text_sm().font_medium().role("default_button").accessibility_label(entry.aria ?? entry.label ?? "Navigation link").text_color(surf2.fg).bg(surf2.bg).child(entry.child ?? entry.label ?? "");
        if (entry.disabled === true) {
          return link.disabled(true).opacity(0.5);
        }
        return link.cursor_pointer().hover((s) => s.bg(t.accent).text_color(hoverFg)).on_click((_e, cx) => entry.onSelect?.(cx));
      }
      const open = entry.open === true;
      const chevron = (open ? entry.chevronOpen ?? entry.chevron : entry.chevron) ?? null;
      const surf = triggerSurface(t, open, false);
      const kids = [entry.label];
      if (chevron) {
        kids.push(
          h_flex().id(`${itemId}-chev`).w(12).h(12).flex_none().child(chevron)
        );
      }
      let trigger = h_flex().id(itemId).flex_none().h(TRIGGER_H).px(TRIGGER_PX).gap(4).items_center().rounded_md().text_sm().font_medium().role("default_button").accessibility_label(entry.aria ?? entry.label).text_color(surf.fg).bg(surf.bg).children(kids);
      const columns = entry.columns ?? (entry.links.length > 3 ? 2 : 1);
      if (entry.disabled === true) {
        return trigger.disabled(true).opacity(0.5);
      }
      trigger = trigger.cursor_pointer().hover(
        (s) => open ? s.bg(t.accent) : s.bg(t.accent).text_color(t.accent_foreground)
      );
      return Popover.new(itemId).open(open).on_open_change((o, cx) => entry.onOpenChange(o, cx)).anchor(entry.anchor ?? "top_left").trigger(trigger).content(buildPanel(itemId, entry.links, columns, entry.aria));
    })
  );
}
function shadTableOfContents(opts) {
  const t = tokens();
  return v_flex().id(String(opts.id)).flex_none().gap(2).role("doc_toc").accessibility_label(opts.aria ?? "Table of contents").children(
    opts.items.map((item, i) => {
      const active = opts.active === i;
      const indent = (item.level ?? 1) - 1;
      let row = h_flex().id(`${opts.id}-item-${i}`).flex_none().px(8 + indent * 16).py(4).items_center().rounded_sm().text_sm().role("default_button").accessibility_label(item.label).text_color(active ? t.foreground : t.muted_foreground).when(active, (el) => el.font_medium()).child(item.label);
      row = row.cursor_pointer().hover((s) => s.text_color(t.foreground));
      return row.on_click((_e, cx) => {
        const child = opts.scroll?.childIndices?.[i] ?? i;
        if (opts.scroll) opts.scroll.handle.scroll_to_item(child);
        opts.onSelect?.(i, cx);
      });
    })
  );
}
export {
  shadNavigationMenu as NavigationMenu,
  shadTableOfContents as TableOfContents,
  shadNavigationMenu,
  shadTableOfContents,
  tokens,
  with_alpha
};
