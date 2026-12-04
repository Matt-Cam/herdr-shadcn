// src/toggle-controls.ts
import { Checkbox, Switch, Toggle, ToggleGroup, Radio, RadioGroup } from "gpui-base";
import { PathBuilder } from "gpui-kit";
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

// src/toggle-controls.ts
function luma(color) {
  const hex = String(color);
  const part = (i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return 0.299 * part(0) + 0.587 * part(1) + 0.114 * part(2);
}
function is_dark(t) {
  return luma(t.background) < luma(t.foreground);
}
function check_mark(color) {
  try {
    return window.paint_path(
      PathBuilder.stroke(1.5).move_to("83%", "25%").line_to("37.5%", "70.8%").line_to("16.7%", "50%").build(),
      color
    ).size(16);
  } catch {
    return div().size(16).flex().items_center().justify_center().text_color(color).child("\u2713");
  }
}
function shadCheckbox(opts) {
  const t = tokens();
  const dark = is_dark(t);
  const border = opts.checked ? t.primary : t.input;
  let bg = null;
  if (opts.checked) bg = t.primary;
  else if (dark) bg = with_alpha(t.input, 0.3);
  let e = Checkbox.new(opts.id).disabled(opts.disabled === true).checked(opts.checked).w(16).h(16).flex_none().flex().items_center().justify_center().rounded(4).border(1).border_color(border);
  if (bg !== null) e = e.bg(bg);
  if (opts.checked) e = e.child(check_mark(t.primary_foreground));
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((checked, cx) => opts.onChange(checked, cx));
  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  e = e.cursor_pointer();
  const box = e;
  if (!opts.label && !opts.child) return box;
  const label = opts.child ? opts.child : div().text_sm().child(opts.label ?? "");
  return div().id(`checkbox-row-${opts.id}`).flex().flex_row().items_center().gap(8).cursor_pointer().child(box).child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(!opts.checked, cx)));
}
function shadSwitch(opts) {
  const t = tokens();
  const dark = is_dark(t);
  const size = opts.size ?? "default";
  const dims = size === "sm" ? { w: 24, h: 14, thumb: 12 } : { w: 32, h: 18, thumb: 16 };
  const track = opts.checked ? t.primary : dark ? with_alpha(t.input, 0.8) : t.input;
  const thumb = dark ? opts.checked ? t.primary_foreground : t.foreground : t.background;
  let e = Switch.new(opts.id).disabled(opts.disabled === true).checked(opts.checked).flex().flex_none().items_center().w(dims.w).h(dims.h).p(1).rounded_full().bg(track).when(opts.checked, (s) => s.justify_end()).when(!opts.checked, (s) => s.justify_start()).child(div().size(dims.thumb).flex_none().rounded_full().bg(thumb));
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.onChange) e = e.on_change((checked, cx) => opts.onChange(checked, cx));
  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  return e.cursor_pointer();
}
var TOGGLE_H = { sm: 32, default: 36, lg: 40 };
var TOGGLE_MIN_W = { sm: 32, default: 36, lg: 40 };
var TOGGLE_PX = { sm: 6, default: 8, lg: 10 };
function toggle_item(id, pressed, opts) {
  const t = tokens();
  const variant = opts.variant ?? "default";
  const size = opts.size ?? "default";
  let e = Toggle.new(id).disabled(opts.disabled === true).pressed(pressed).flex().flex_none().items_center().justify_center().gap(8).h(TOGGLE_H[size]).min_w(TOGGLE_MIN_W[size]).px(TOGGLE_PX[size]).text_sm().font_medium().when(opts.corner === "all", (s) => s.rounded_md()).when(opts.corner === "left", (s) => s.rounded_l_md()).when(opts.corner === "right", (s) => s.rounded_r_md()).when(variant === "outline", (s) => s.border(1).border_color(t.input)).when(variant === "outline" && opts.border_left === false, (s) => s.border_l(0));
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((value, cx) => opts.onChange(value, cx));
  e = e.child(opts.child ?? opts.label ?? "");
  if (pressed) {
    e = e.bg(t.accent).text_color(t.accent_foreground);
  } else {
    e = e.text_color(t.foreground);
  }
  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  e = e.cursor_pointer();
  if (pressed) {
    if (variant === "outline") e = e.hover((s) => s.border_color(t.ring));
  } else {
    e = e.hover(
      (s) => variant === "outline" ? s.bg(t.accent).text_color(t.accent_foreground) : s.bg(t.muted).text_color(t.muted_foreground)
    );
  }
  return e.active((s) => s.opacity(0.8));
}
function shadToggle(opts) {
  return toggle_item(opts.id, opts.pressed, { ...opts, corner: "all" });
}
function shadToggleGroup(opts) {
  const multiple = opts.type === "multiple";
  const selected = opts.value == null ? [] : Array.isArray(opts.value) ? opts.value : [opts.value];
  const last = opts.items.length - 1;
  return ToggleGroup.new(opts.id).flex().flex_none().items_center().gap(opts.spacing ?? 0).when(opts.orientation === "vertical", (s) => s.flex_col()).when(opts.orientation !== "vertical", (s) => s.flex_row()).axis(opts.orientation ?? "horizontal").when(opts.aria, (s) => s.accessibility_label(opts.aria)).children(
    opts.items.map((item, i) => {
      const pressed = selected.includes(item.value);
      return toggle_item(`${opts.id}-${item.value}`, pressed, {
        variant: opts.variant,
        size: opts.size,
        disabled: opts.disabled === true || item.disabled === true,
        label: item.label,
        child: item.child,
        aria: item.label,
        onChange: (value, cx) => {
          if (!opts.onChange) return;
          if (multiple) {
            const set = value ? [...selected, item.value] : selected.filter((v) => v !== item.value);
            opts.onChange(set, cx);
          } else {
            opts.onChange(value ? item.value : null, cx);
          }
        },
        corner: (opts.spacing ?? 0) > 0 || last === 0 ? "all" : i === 0 ? "left" : i === last ? "right" : "none",
        border_left: i > 0 ? false : true
      });
    })
  );
}
function radio_item(id, checked, opts) {
  const t = tokens();
  const dark = is_dark(t);
  let e = Radio.new(id).disabled(opts.disabled === true).checked(checked).w(16).h(16).flex_none().flex().items_center().justify_center().rounded_full().border(1).border_color(checked ? t.primary : t.input).when(dark && !checked, (s) => s.bg(with_alpha(t.input, 0.3))).when(
    checked,
    (s) => s.child(div().size(8).flex_none().rounded_full().bg(t.primary))
  );
  if (opts.position && opts.total) e = e.set_position(opts.position, opts.total);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((value, cx) => opts.onChange(value, cx));
  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  e = e.cursor_pointer();
  const circle = e;
  if (!opts.label && !opts.child) return circle;
  const label = opts.child ? opts.child : div().text_sm().child(opts.label ?? "");
  return div().id(`radio-row-${opts.id}`).flex().flex_row().items_center().gap(8).cursor_pointer().child(circle).child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(true, cx)));
}
function shadRadio(opts) {
  return radio_item(opts.id, opts.checked, opts);
}
function shadRadioGroup(opts) {
  return RadioGroup.new(opts.id).flex().flex_none().gap(12).when(opts.orientation === "horizontal", (s) => s.flex_row()).when(opts.orientation !== "horizontal", (s) => s.flex_col()).axis(opts.orientation === "horizontal" ? "horizontal" : "vertical").when(opts.aria, (s) => s.accessibility_label(opts.aria)).children(
    opts.items.map(
      (item, i) => radio_item(`${opts.id}-${item.value}`, opts.value === item.value, {
        id: `${opts.id}-${item.value}`,
        checked: opts.value === item.value,
        disabled: opts.disabled === true || item.disabled === true,
        label: item.label,
        child: item.child,
        aria: item.label,
        position: i + 1,
        total: opts.items.length,
        onChange: (value, cx) => opts.onChange?.(item.value, cx)
      })
    )
  );
}
export {
  shadCheckbox,
  shadRadio,
  shadRadioGroup,
  shadSwitch,
  shadToggle,
  shadToggleGroup,
  tokens,
  with_alpha
};
