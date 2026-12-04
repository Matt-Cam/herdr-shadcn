// src/menus.ts
import { div, svg } from "gpui-kit";
import { h_flex, v_flex, Popover } from "gpui-base";

// src/button.ts
import { Button } from "gpui-base";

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

// src/menus.ts
function isSelectableRow(it) {
  const kind = it.kind ?? "item";
  return kind !== "label" && kind !== "separator" && it.disabled !== true;
}
function checkedBox(t, checked, path, rowId) {
  let box = h_flex().id(`${rowId}-box`).w(14).h(14).flex_none().rounded(4).border(1).border_color(checked ? t.primary : t.input);
  if (checked) {
    box = box.bg(t.primary).items_center().justify_center().child(svg(path).size(12).flex_none().text_color(t.primary_foreground));
  }
  return box;
}
function radioMark(t, checked, rowId) {
  let dot = h_flex().id(`${rowId}-dot`).w(14).h(14).flex_none().rounded_full().border(1).border_color(checked ? t.primary : t.input).items_center().justify_center();
  if (checked) {
    dot = dot.child(
      div().id(`${rowId}-dot-on`).w(6).h(6).flex_none().rounded_full().bg(t.primary)
    );
  }
  return dot;
}
function buildRow(o, it, i) {
  const t = tokens();
  const kind = it.kind ?? "item";
  const rowId = `${o.id}-row-${i}`;
  if (kind === "separator") {
    return div().id(rowId).h(1).my(4).flex_none().bg(t.border);
  }
  if (kind === "label") {
    return div().id(rowId).px(8).py(6).text_sm().font_medium().child(it.label ?? "");
  }
  const selectable = isSelectableRow(it);
  const highlighted = selectable && (o.highlight ?? -1) === i;
  const restBg = it.destructive ? with_alpha(t.destructive, 0.1) : t.accent;
  const restFg = it.destructive ? t.destructive : t.accent_foreground;
  const children = [];
  if (kind === "checkbox") {
    children.push(checkedBox(t, it.checked === true, o.checkSvg, rowId));
  } else if (kind === "radio") {
    children.push(radioMark(t, it.checked === true, rowId));
  } else if (it.icon) {
    children.push(
      h_flex().id(`${rowId}-icon`).w(16).h(16).flex_none().child(it.icon)
    );
  }
  children.push(div().id(`${rowId}-label`).flex_1().child(it.label ?? ""));
  if (it.shortcut) {
    children.push(
      div().id(`${rowId}-shortcut`).flex_none().text_xs().text_color(t.muted_foreground).child(it.shortcut)
    );
  }
  let row = h_flex().id(rowId).px(8).py(6).gap(8).items_center().rounded_sm().text_sm().role(
    kind === "checkbox" ? "menu_item_check_box" : kind === "radio" ? "menu_item_radio" : "menu_item"
  ).accessibility_label(it.label ?? "").text_color(it.destructive ? t.destructive : t.popover_foreground).children(children);
  if (!selectable) {
    return row.disabled(true).opacity(0.5);
  }
  return row.cursor_pointer().hover((s) => s.bg(restBg).text_color(restFg)).when(highlighted, (el) => el.bg(restBg).text_color(restFg)).on_click((_e, cx) => o.onActivate(i, cx));
}
function buildSurface(o) {
  const t = tokens();
  let root = v_flex().id(`${o.id}-content`).min_w(128).p(4).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().role("menu").accessibility_label(o.aria ?? "Menu").children(o.items.map((it, i) => buildRow(o, it, i)));
  if (o.focus) {
    root = root.track_focus(o.focus);
    if (o.onHighlight) {
      const sel = [];
      o.items.forEach((it, i) => {
        if (isSelectableRow(it)) sel.push(i);
      });
      root = root.on_key_down((e, cx) => {
        const cur = o.highlight ?? -1;
        const pos = sel.indexOf(cur);
        if (e.key === "down" && sel.length > 0) {
          o.onHighlight(sel[pos < 0 ? 0 : Math.min(pos + 1, sel.length - 1)], cx);
        } else if (e.key === "up" && sel.length > 0) {
          o.onHighlight(sel[pos < 0 ? sel.length - 1 : Math.max(pos - 1, 0)], cx);
        } else if ((e.key === "enter" || e.key === "return") && cur >= 0) {
          o.onActivate(cur, cx);
        }
      });
    }
  }
  return root;
}
function shadDropdownMenu(opts) {
  const onActivate = (i, cx) => {
    opts.onOpenChange(false, cx);
    opts.items[i].onSelect?.(cx);
  };
  const trigger = opts.trigger ?? shadButton({
    id: `${opts.id}-trigger`,
    label: opts.triggerLabel ?? "Open",
    variant: "outline"
  });
  return Popover.new(opts.id).open(opts.open === true).on_open_change((open, cx) => opts.onOpenChange(open, cx)).anchor(opts.anchor ?? "bottom_left").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(trigger).content(
    buildSurface({
      id: opts.id,
      items: opts.items,
      focus: opts.focus,
      highlight: opts.highlight,
      onHighlight: opts.onHighlight,
      onActivate,
      checkSvg: opts.checkSvg ?? "check.svg",
      aria: opts.aria
    })
  );
}
function shadContextMenu(opts) {
  const onActivate = (i, cx) => {
    opts.onOpenChange(false, cx);
    opts.items[i].onSelect?.(cx);
  };
  return Popover.new(opts.id).open(opts.open === true).on_open_change((open, cx) => opts.onOpenChange(open, cx)).anchor(opts.anchor ?? "top_left").mouse_button("right").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(opts.trigger).content(
    buildSurface({
      id: opts.id,
      items: opts.items,
      focus: opts.focus,
      highlight: opts.highlight,
      onHighlight: opts.onHighlight,
      onActivate,
      checkSvg: opts.checkSvg ?? "check.svg",
      aria: opts.aria
    })
  );
}
function shadMenubar(opts) {
  const t = tokens();
  return h_flex().id(String(opts.id)).flex_none().items_center().gap(2).p(4).role("menu_bar").accessibility_label(opts.aria ?? "Menubar").children(
    opts.menus.map((menu, i) => {
      const open = opts.openIndex === i;
      const onActivate = (row, cx) => {
        opts.onOpenChange(i, false, cx);
        menu.items[row].onSelect?.(cx);
      };
      const trigger = h_flex().id(`${opts.id}-trigger-${i}`).flex_none().px(8).py(4).rounded_sm().text_sm().font_medium().text_color(open ? t.accent_foreground : t.foreground).when(open, (el) => el.bg(t.accent)).cursor_pointer().hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_hover((hovered, cx) => {
        if (hovered && opts.openIndex >= 0 && opts.openIndex !== i) {
          opts.onOpenChange(i, true, cx);
        }
      }).child(menu.label);
      return Popover.new(`${opts.id}-menu-${i}`).open(open).on_open_change((o, cx) => opts.onOpenChange(i, o, cx)).anchor("bottom_left").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(trigger).content(
        buildSurface({
          id: `${opts.id}-menu-${i}`,
          items: menu.items,
          focus: open ? opts.focus : void 0,
          highlight: open ? opts.highlight : void 0,
          onHighlight: opts.onHighlight,
          onActivate,
          checkSvg: opts.checkSvg ?? "check.svg",
          aria: menu.label
        })
      );
    })
  );
}
export {
  shadContextMenu as ContextMenu,
  shadDropdownMenu as DropdownMenu,
  shadMenubar as Menubar,
  shadContextMenu,
  shadDropdownMenu,
  shadMenubar,
  tokens,
  with_alpha
};
