// src/select.ts
import { Select, Popup, h_flex, v_flex } from "gpui-base";
import { div, svg } from "gpui-kit";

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

// src/select.ts
var HEIGHT = { sm: 32, default: 36 };
function shadSelect(opts) {
  const t = tokens();
  const size = opts.size ?? "default";
  const n = opts.options.length;
  const icons = opts.icons ?? {
    chevron: "herdr-shadcn-demo/chevron-down.svg",
    check: "herdr-shadcn-demo/check.svg"
  };
  const selectedIdx = opts.options.findIndex((o) => o.value === opts.value);
  const disabled = opts.disabled === true;
  let triggerFocused = false;
  try {
    triggerFocused = opts.trigger_focus.is_focused();
  } catch {
    triggerFocused = false;
  }
  const label = selectedIdx >= 0 ? opts.options[selectedIdx].label : opts.placeholder ?? "Select";
  const labelColor = selectedIdx >= 0 ? t.foreground : t.muted_foreground;
  let trigger = h_flex().id(`${opts.id}-trigger`).track_focus(opts.trigger_focus).h(HEIGHT[size]).when(opts.width !== void 0, (el) => el.w(opts.width)).when(opts.width === void 0, (el) => el.w_full()).px(12).gap(8).items_center().justify_between().rounded_md().border(1).border_color(triggerFocused || opts.open ? t.ring : t.input).bg(t.background).text_sm().child(div().text_color(labelColor).child(label)).child(svg(icons.chevron).size(16).flex_none().text_color(t.muted_foreground));
  if (!disabled) {
    trigger = trigger.cursor_pointer().hover((s) => s.border_color(t.ring)).on_mouse_down("left", (_e, cx) => {
      if (opts.open) {
        opts.on_open_change?.(false, cx);
      } else {
        let start = selectedIdx;
        if (start < 0) {
          start = opts.options.findIndex((o) => !o.disabled);
        }
        opts.on_highlight?.(start, cx);
        opts.on_open_change?.(true, cx);
      }
    });
  } else {
    trigger = trigger.opacity(0.5);
  }
  const rows = opts.options.map((o, i) => {
    const isSel = o.value === opts.value;
    const isHi = i === opts.highlighted;
    let row = h_flex().id(`${opts.id}-option-${i}`).role("list_box_option").aria_selected(isSel).set_position(i + 1, n).w_full().h(32).px(8).items_center().justify_between().rounded_sm().text_sm().text_color(isHi ? t.accent_foreground : t.popover_foreground).when(isHi, (el) => el.bg(t.accent).aria_active_descendant()).child(o.label).child(isSel ? svg(icons.check).size(16) : div().w(16));
    if (!o.disabled && !disabled) {
      row = row.cursor_pointer().hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_hover((hovered, cx) => {
        if (hovered && opts.open) opts.on_highlight?.(i, cx);
      }).on_click((_e, cx) => {
        opts.trigger_focus.focus();
        opts.on_change?.(o.value, cx);
        opts.on_open_change?.(false, cx);
      });
    } else {
      row = row.opacity(0.5);
    }
    return row;
  });
  const list = v_flex().id(`${opts.id}-list`).track_focus(opts.list_focus).role("list").w(opts.content_width ?? 240).p(4).gap(2).bg(t.popover).border(1).border_color(t.border).rounded_md().shadow_md().children(rows).on_mouse_down_out((_e, cx) => {
    if (opts.open) opts.on_open_change?.(false, cx);
  }).on_key_down((e, cx) => {
    const k = e.keystroke;
    if (k === "up" || k === "down") {
      const dir = k === "down" ? 1 : -1;
      let i = opts.highlighted;
      if (i < 0) i = dir === 1 ? -1 : n;
      let next = i;
      for (let step = 0; step < n; step++) {
        next = (next + dir + n) % n;
        if (!opts.options[next].disabled) break;
      }
      if (!opts.options[next].disabled) opts.on_highlight?.(next, cx);
      cx.stop_propagation();
    } else if (k === "enter" || k === "return") {
      const o = opts.options[opts.highlighted];
      if (o && !o.disabled) {
        opts.trigger_focus.focus();
        opts.on_change?.(o.value, cx);
        opts.on_open_change?.(false, cx);
      }
      cx.stop_propagation();
    } else if (k === "escape") {
      opts.on_dismiss?.(cx);
      opts.on_open_change?.(false, cx);
      cx.stop_propagation();
    }
  });
  return Select.new(opts.id).accessibility_label(opts.aria ?? label).disabled(disabled).open(opts.open).track_focus(opts.trigger_focus).content_focus_handle(opts.list_focus).on_open_change((open, cx) => {
    opts.on_open_change?.(open, cx);
  }).on_confirm((_e, cx) => {
    const o = opts.options[opts.highlighted];
    if (o && !o.disabled) {
      opts.trigger_focus.focus();
      opts.on_change?.(o.value, cx);
      opts.on_open_change?.(false, cx);
    }
  }).on_dismiss((_e, cx) => {
    opts.on_dismiss?.(cx);
    opts.on_open_change?.(false, cx);
  }).child(
    Popup.new(`${opts.id}-popup`, trigger).anchor("top_left").when(opts.open, (el) => el.content(list))
  );
}
export {
  shadSelect,
  tokens,
  with_alpha
};
