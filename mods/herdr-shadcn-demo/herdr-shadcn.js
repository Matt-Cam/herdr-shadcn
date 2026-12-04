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

// src/badge.ts
import { div } from "gpui-kit";
function shadBadge(opts) {
  const t = tokens();
  const variant = opts.variant ?? "default";
  let bg = null;
  let fg = t.foreground;
  let border = null;
  switch (variant) {
    case "default":
      bg = t.primary;
      fg = t.primary_foreground;
      break;
    case "secondary":
      bg = t.secondary;
      fg = t.secondary_foreground;
      break;
    case "destructive":
      bg = t.destructive;
      fg = t.destructive_foreground;
      break;
    case "outline":
      bg = null;
      fg = t.foreground;
      border = t.input;
      break;
  }
  let e = div().id("badge-" + opts.label).flex().flex_none().items_center().gap(4).rounded_md().px(10).py(2).text_xs().font_semibold().text_color(fg).child(opts.label);
  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  return e;
}

// src/card.ts
import { div as div2 } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
function shadCard(opts = {}) {
  const t = tokens();
  return v_flex().id(opts.id ?? "card").gap(8).rounded_xl().border(1).border_color(t.border).bg(t.card).text_color(t.card_foreground).p(opts.padding === false ? 0 : 24).shadow_sm();
}
function shadCardHeader() {
  return v_flex().id("card-header").gap(2).flex_none();
}
function shadCardTitle(text) {
  const t = tokens();
  return div2().id("card-title").text_base().font_semibold().text_color(t.card_foreground).line_height(20).child(text);
}
function shadCardDescription(text) {
  const t = tokens();
  return div2().id("card-description").text_sm().text_color(t.muted_foreground).child(text);
}
function shadCardContent() {
  return v_flex().id("card-content").gap(8).pt(8).flex_1();
}
function shadCardFooter() {
  return h_flex().id("card-footer").gap(8).pt(8).flex_none().items_center();
}

// src/tabs.ts
import { Tabs, Tab } from "gpui-base";
function shadTabs(opts) {
  const t = tokens();
  return Tabs.new(opts.id).flex().flex_none().items_center().gap(2).rounded_md().bg(t.muted).p(4).children(
    opts.items.map(
      (label, i) => Tab.new(i).selected(opts.selected === i).set_position(i + 1, opts.items.length).flex_none().px(12).py(5).rounded_sm().text_sm().font_medium().text_color(opts.selected === i ? t.foreground : t.muted_foreground).when(opts.selected === i, (el) => el.bg(t.background)).cursor_pointer().hover(
        (s) => s.text_color(t.foreground).when(opts.selected !== i, (e) => e.bg(t.accent))
      ).on_click((_e, hcx) => opts.onSelect(i, hcx)).child(label)
    )
  );
}

// src/input.ts
import { Input } from "gpui-base";
function shadInput(opts) {
  const t = tokens();
  let e = Input.new(opts.state).h(36).px(12).rounded_md().border(1).border_color(opts.focused ? t.ring : t.input).bg(t.background).text_sm();
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (!opts.disabled) {
    e = e.cursor_text().hover((s) => s.border_color(t.ring));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}

// src/toggle-controls.ts
import { Checkbox, Switch, Toggle, ToggleGroup, Radio, RadioGroup } from "gpui-base";
import { PathBuilder } from "gpui-kit";
import { div as div3 } from "gpui-kit";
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
    return div3().size(16).flex().items_center().justify_center().text_color(color).child("\u2713");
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
  const label = opts.child ? opts.child : div3().text_sm().child(opts.label ?? "");
  return div3().id(`checkbox-row-${opts.id}`).flex().flex_row().items_center().gap(8).cursor_pointer().child(box).child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(!opts.checked, cx)));
}
function shadSwitch(opts) {
  const t = tokens();
  const dark = is_dark(t);
  const size = opts.size ?? "default";
  const dims = size === "sm" ? { w: 24, h: 14, thumb: 12 } : { w: 32, h: 18, thumb: 16 };
  const track = opts.checked ? t.primary : dark ? with_alpha(t.input, 0.8) : t.input;
  const thumb = dark ? opts.checked ? t.primary_foreground : t.foreground : t.background;
  let e = Switch.new(opts.id).disabled(opts.disabled === true).checked(opts.checked).flex().flex_none().items_center().w(dims.w).h(dims.h).p(1).rounded_full().bg(track).when(opts.checked, (s) => s.justify_end()).when(!opts.checked, (s) => s.justify_start()).child(div3().size(dims.thumb).flex_none().rounded_full().bg(thumb));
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
    (s) => s.child(div3().size(8).flex_none().rounded_full().bg(t.primary))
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
  const label = opts.child ? opts.child : div3().text_sm().child(opts.label ?? "");
  return div3().id(`radio-row-${opts.id}`).flex().flex_row().items_center().gap(8).cursor_pointer().child(circle).child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(true, cx)));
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

// src/select.ts
import { Select, Popup, h_flex as h_flex2, v_flex as v_flex2 } from "gpui-base";
import { div as div4, svg } from "gpui-kit";
var HEIGHT2 = { sm: 32, default: 36 };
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
  let trigger = h_flex2().id(`${opts.id}-trigger`).track_focus(opts.trigger_focus).h(HEIGHT2[size]).when(opts.width !== void 0, (el) => el.w(opts.width)).when(opts.width === void 0, (el) => el.w_full()).px(12).gap(8).items_center().justify_between().rounded_md().border(1).border_color(triggerFocused || opts.open ? t.ring : t.input).bg(t.background).text_sm().child(div4().text_color(labelColor).child(label)).child(svg(icons.chevron).size(16).flex_none().text_color(t.muted_foreground));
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
    let row = h_flex2().id(`${opts.id}-option-${i}`).role("list_box_option").aria_selected(isSel).set_position(i + 1, n).w_full().h(32).px(8).items_center().justify_between().rounded_sm().text_sm().text_color(isHi ? t.accent_foreground : t.popover_foreground).when(isHi, (el) => el.bg(t.accent).aria_active_descendant()).child(o.label).child(isSel ? svg(icons.check).size(16) : div4().w(16));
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
  const list = v_flex2().id(`${opts.id}-list`).track_focus(opts.list_focus).role("list").w(opts.content_width ?? 240).p(4).gap(2).bg(t.popover).border(1).border_color(t.border).rounded_md().shadow_md().children(rows).on_mouse_down_out((_e, cx) => {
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

// src/combobox.ts
import { Combobox, InputState, Popup as Popup2, Input as Input2, h_flex as h_flex3, v_flex as v_flex3 } from "gpui-base";
import { div as div5 } from "gpui-kit";
function newComboboxState(cx, options = {}) {
  return {
    input: InputState.new({ placeholder: options.placeholder ?? "Search..." }),
    trigger_focus: cx.focus_handle(),
    list_focus: cx.focus_handle(),
    open: false,
    selected: null,
    highlight: 0,
    scroll: 0,
    pressClosedAt: 0
  };
}
var ROW_H = 32;
function shadCombobox(opts) {
  const t = tokens();
  const st = opts.state;
  const width = opts.width ?? 220;
  const max_rows = opts.max_rows ?? 8;
  const query = st.input.value().toLowerCase();
  const filtered = opts.items.filter(
    (it) => it.label.toLowerCase().includes(query) || it.value.toLowerCase().includes(query)
  );
  if (st.highlight >= filtered.length) st.highlight = Math.max(0, filtered.length - 1);
  const choose = (value, cx) => {
    if (!st.open && st.selected === value) return;
    st.selected = value;
    st.highlight = 0;
    st.scroll = 0;
    st.input.set_value("");
    opts.on_select(value, cx);
    setOpen(false, cx);
  };
  const setOpen = (open, cx) => {
    if (st.open === open && !open) return;
    st.open = open;
    if (open) {
      st.input.focus();
      cx.timer.after(150, () => st.input.focus());
    } else {
      st.input.set_value("");
    }
    cx.notify();
    opts.on_open_change?.(open, cx);
  };
  const chosen = opts.items.find((it) => it.value === st.selected)?.label ?? st.selected;
  const label = chosen ?? opts.placeholder ?? "Select...";
  const chevron = opts.chevron ?? div5().w(16).flex_none().text_color(t.muted_foreground).child("\u2304");
  const check = opts.check_icon ?? div5().w(16).flex_none().text_color(t.foreground).child("\u2713");
  let trigger = h_flex3().id(`combobox-${opts.id}-trigger`).track_focus(st.trigger_focus).w(width).h(36).px(12).gap(8).items_center().flex_none().rounded_md().border_1().border_color(t.input).bg(t.background).text_sm().cursor_pointer().accessibility_label(opts.aria ?? label).child(
    div5().flex_1().truncate().text_color(chosen ? t.foreground : t.muted_foreground).child(label)
  ).child(chevron);
  if (opts.disabled === true) {
    trigger = trigger.opacity(0.5);
  } else {
    trigger = trigger.hover((s) => s.border_color(t.ring)).focus((s) => s.border_color(t.ring)).on_click((_e, cx) => {
      if (Date.now() - st.pressClosedAt < 400) return;
      setOpen(!st.open, cx);
    });
  }
  const search_row = h_flex3().id(`combobox-${opts.id}-search`).h(36).px(8).mb(2).items_center().gap(8).flex_none().rounded_md().border_1().border_color(t.input).bg(t.background).child(
    opts.search_icon ?? div5().w(16).flex_none().text_color(t.muted_foreground).child("\u2315")
  ).child(Input2.new(st.input).flex_1().h_full().text_sm().cursor_text());
  let start = Math.max(0, Math.min(st.scroll, filtered.length - 1));
  if (st.highlight < start) start = st.highlight;
  if (st.highlight >= start + max_rows) start = st.highlight - max_rows + 1;
  start = Math.max(0, Math.min(start, Math.max(0, filtered.length - max_rows)));
  st.scroll = start;
  const window_rows = filtered.slice(start, start + max_rows);
  const rows = window_rows.map((it, i) => {
    const idx = start + i;
    const selected = st.selected === it.value;
    const highlighted = idx === st.highlight;
    let row = h_flex3().id(`combobox-${opts.id}-option-${it.value}`).role("list_box_option").set_position(idx + 1, filtered.length).aria_selected(selected).when(highlighted, (el) => el.aria_active_descendant()).h(ROW_H).px(8).items_center().gap(8).rounded_sm().text_sm().cursor_pointer().text_color(t.popover_foreground).when(highlighted, (el) => el.bg(t.accent).text_color(t.accent_foreground)).hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_click((_e, cx) => choose(it.value, cx)).child(div5().flex_1().truncate().child(it.label));
    if (selected) row = row.child(check);
    return row;
  });
  const empty = filtered.length === 0 ? div5().id(`combobox-${opts.id}-empty`).px(8).py(6).text_sm().text_color(t.muted_foreground).child("No results found.") : null;
  const content = v_flex3().id(`combobox-${opts.id}-content`).track_focus(st.list_focus).w(width).p(4).gap(4).rounded_md().border_1().border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().on_key_down((e, cx) => {
    const k = e.key;
    if (k === "down" || k === "up") {
      if (filtered.length === 0) return;
      const dir = k === "down" ? 1 : -1;
      st.highlight = (st.highlight + dir + filtered.length) % filtered.length;
      cx.stop_propagation();
      cx.notify();
    } else if (k === "enter" || k === "return") {
      const it = filtered[st.highlight];
      if (!it) return;
      cx.stop_propagation();
      choose(it.value, cx);
    }
  }).on_scroll_wheel((e, cx) => {
    if (filtered.length <= max_rows) return;
    st.scroll = Math.max(
      0,
      Math.min(st.scroll + (e.delta.y < 0 ? 1 : -1), filtered.length - max_rows)
    );
    cx.notify();
  }).on_mouse_down_out((e, cx) => {
    const b = e.bounds;
    const lp = e.local_position;
    if (b && lp && lp.x >= 0 && lp.y >= 0 && lp.x <= b.width && lp.y <= b.height) {
      return;
    }
    st.pressClosedAt = Date.now();
    setOpen(false, cx);
  }).child(search_row).when(empty !== null, (el) => el.child(empty)).children(rows);
  return Combobox.new(opts.id).disabled(opts.disabled === true).open(opts.disabled === true ? false : st.open).track_focus(st.trigger_focus).content_focus_handle(st.list_focus).on_open_change((open, cx) => {
    if (opts.disabled === true) return;
    setOpen(open, cx);
  }).on_confirm((_e, cx) => {
    const it = filtered[st.highlight];
    if (it) choose(it.value, cx);
  }).child(
    Popup2.new(`combobox-${opts.id}-popup`, trigger).anchor("top_left").when(opts.disabled !== true && st.open, (el) => el.content(content))
  );
}

// src/command.ts
import { Input as Input3, InputState as InputState2, h_flex as h_flex4, v_flex as v_flex4 } from "gpui-base";
import { div as div6 } from "gpui-kit";
function newCommandState(cx, options = {}) {
  return {
    input: InputState2.new({ placeholder: options.placeholder ?? "Type a command..." }),
    focus: cx.focus_handle(),
    highlight: 0,
    scroll: 0
  };
}
var ROW_H2 = 32;
function shadCommand(opts) {
  const t = tokens();
  const st = opts.state;
  const width = opts.width ?? 320;
  const max_rows = opts.max_rows ?? 8;
  const query = st.input.value().toLowerCase();
  const filtered = opts.items.filter(
    (it) => it.label.toLowerCase().includes(query) || it.value.toLowerCase().includes(query)
  );
  if (st.highlight >= filtered.length) {
    st.highlight = Math.max(0, filtered.length - 1);
  }
  const run = (idx, cx) => {
    const it = filtered[idx];
    if (!it || it.disabled === true) return;
    opts.on_select(it.value, cx);
  };
  let start = Math.max(0, Math.min(st.scroll, filtered.length - 1));
  if (st.highlight < start) start = st.highlight;
  if (st.highlight >= start + max_rows) start = st.highlight - max_rows + 1;
  start = Math.max(0, Math.min(start, Math.max(0, filtered.length - max_rows)));
  st.scroll = start;
  const search = h_flex4().id(`command-${opts.id}-search`).h(36).px(8).items_center().gap(8).flex_none().border_b_1().border_color(t.border).child(
    opts.search_icon ?? div6().w(16).flex_none().text_color(t.muted_foreground).child("\u2315")
  ).child(Input3.new(st.input).flex_1().h_full().text_sm().cursor_text());
  const list_children = [];
  let prev_group = null;
  for (let i = 0; i < max_rows && start + i < filtered.length; i++) {
    const idx = start + i;
    const it = filtered[idx];
    if (it.group !== void 0 && it.group !== prev_group) {
      list_children.push(
        div6().id(`command-${opts.id}-group-${it.group}`).px(8).py(6).text_xs().font_medium().text_color(t.muted_foreground).child(it.group)
      );
    }
    prev_group = it.group;
    const highlighted = idx === st.highlight;
    const disabled = it.disabled === true;
    let row = h_flex4().id(`command-${opts.id}-item-${it.value}`).role("list_box_option").set_position(idx + 1, filtered.length).when(highlighted, (el) => el.aria_active_descendant()).h(ROW_H2).px(8).items_center().gap(8).rounded_sm().text_sm().child(
      it.icon ?? div6().w(16).flex_none().child("")
    ).child(div6().flex_1().truncate().child(it.label));
    if (it.shortcut !== void 0) {
      row = row.child(
        div6().ml_auto().text_xs().text_color(t.muted_foreground).child(it.shortcut)
      );
    }
    if (disabled) {
      row = row.opacity(0.5);
    } else {
      row = row.cursor_pointer().text_color(t.popover_foreground).when(highlighted, (el) => el.bg(t.accent).text_color(t.accent_foreground)).hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_click((_e, cx) => {
        st.highlight = idx;
        run(idx, cx);
      });
    }
    list_children.push(row);
  }
  if (filtered.length === 0) {
    list_children.push(
      div6().id(`command-${opts.id}-empty`).py(24).text_sm().text_color(t.muted_foreground).child(opts.empty_text ?? "No results found.")
    );
  }
  return v_flex4().id(`command-${opts.id}`).track_focus(st.focus).w(width).flex_none().rounded_md().border_1().border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_sm().overflow_hidden().accessibility_label(opts.aria ?? "Command palette").on_key_down((e, cx) => {
    const k = e.key;
    if (k === "down" || k === "up") {
      if (filtered.length === 0) return;
      const dir = k === "down" ? 1 : -1;
      let next = st.highlight;
      for (let step = 0; step < filtered.length; step++) {
        next = (next + dir + filtered.length) % filtered.length;
        if (filtered[next].disabled !== true) break;
      }
      st.highlight = next;
      cx.stop_propagation();
      cx.notify();
    } else if (k === "enter" || k === "return") {
      const it = filtered[st.highlight];
      if (!it || it.disabled === true) return;
      cx.stop_propagation();
      run(st.highlight, cx);
    }
  }).on_scroll_wheel((e, cx) => {
    if (filtered.length <= max_rows) return;
    const next = Math.max(
      0,
      Math.min(st.scroll + (e.delta.y < 0 ? 1 : -1), filtered.length - max_rows)
    );
    if (next === st.scroll) return;
    st.scroll = next;
    cx.stop_propagation();
    cx.notify();
  }).child(search).child(
    v_flex4().id(`command-${opts.id}-list`).p(4).children(list_children)
  );
}

// src/popover.ts
import { Popover, HoverCard, Collapsible, Button as Button2 } from "gpui-base";
import { div as div7 } from "gpui-kit";
import { v_flex as v_flex5 } from "gpui-base";
function shadPopover(opts) {
  let e = Popover.new(opts.id).trigger(opts.trigger).content(opts.content);
  if (opts.open !== void 0) e = e.open(opts.open);
  if (opts.defaultOpen !== void 0) e = e.default_open(opts.defaultOpen);
  if (opts.anchor !== void 0) e = e.anchor(opts.anchor);
  if (opts.overlayClosable !== void 0) e = e.overlay_closable(opts.overlayClosable);
  if (opts.mouseButton !== void 0) e = e.mouse_button(opts.mouseButton);
  if (opts.onOpenChange) e = e.on_open_change(opts.onOpenChange);
  return e;
}
function shadPopoverContent(opts) {
  const t = tokens();
  return v_flex5().id(opts.id ?? "popover-content").w(opts.width ?? 288).gap(opts.gap ?? 8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).p(16).shadow_md().children(opts.children);
}
function shadPopoverHeader(id) {
  return v_flex5().id(id ?? "popover-header").gap(4).flex_none().text_sm();
}
function shadPopoverTitle(text) {
  const t = tokens();
  return div7().id("popover-title").text_sm().font_medium().text_color(t.popover_foreground).child(text);
}
function shadPopoverDescription(text) {
  const t = tokens();
  return div7().id("popover-description").text_sm().text_color(t.muted_foreground).child(text);
}
function shadHoverCard(opts) {
  let e = HoverCard.new(opts.id).trigger(opts.trigger).content(opts.content);
  if (opts.anchor !== void 0) e = e.anchor(opts.anchor);
  if (opts.openDelay !== void 0) e = e.open_delay(opts.openDelay);
  if (opts.closeDelay !== void 0) e = e.close_delay(opts.closeDelay);
  return e;
}
function shadHoverCardContent(opts) {
  const t = tokens();
  return v_flex5().id(opts.id ?? "hover-card-content").w(opts.width ?? 256).gap(opts.gap ?? 8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).p(16).shadow_md().children(opts.children);
}
function shadCollapsible(opts) {
  let e = Collapsible.new().open(opts.open).content(opts.content);
  if (opts.id) e = e.id(opts.id);
  if (opts.children) e = e.children(opts.children);
  return e;
}
var CT_HEIGHT = { sm: 32, default: 36 };
var CT_PAD_X = { sm: 12, default: 16 };
function shadCollapsibleTrigger(opts) {
  const variant = opts.variant ?? "secondary";
  const size = opts.size ?? "default";
  const t = tokens();
  const el = Button2.new(opts.id).disabled(opts.disabled === true);
  let bg = t.secondary;
  let fg = t.secondary_foreground;
  let border = null;
  let bgHover = with_alpha(t.secondary, 0.8);
  let fgHover = null;
  if (variant === "ghost") {
    bg = null;
    fg = t.foreground;
    bgHover = t.accent;
    fgHover = t.accent_foreground;
  } else if (variant === "outline") {
    bg = t.background;
    fg = t.foreground;
    border = t.input;
    bgHover = t.accent;
    fgHover = t.accent_foreground;
  }
  const chevron = (opts.open ? opts.chevronDown : opts.chevronRight) ?? null;
  const hasLabel = opts.child !== void 0 || opts.label !== void 0;
  let e = el.h(CT_HEIGHT[size]).px(CT_PAD_X[size]).gap(8).items_center().justify_center().rounded_md().text_sm().font_medium().text_color(fg);
  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  const kids = [];
  if (opts.child !== void 0) kids.push(opts.child);
  else if (opts.label !== void 0) kids.push(opts.label);
  if (chevron !== null) kids.push(chevron);
  e = e.children(kids);
  if (!opts.disabled) {
    e = e.cursor_pointer().hover((s) => {
      let h = s;
      if (bgHover !== null) h = h.bg(bgHover);
      if (fgHover !== null) h = h.text_color(fgHover);
      return h;
    }).active((s) => s.opacity(0.8)).focus((s) => s.border_color(t.ring).border(1)).on_click((_e, hcx) => opts.onToggle(!opts.open, hcx));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}

// src/accordion.ts
import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionPanel
} from "gpui-base";
import { div as div8 } from "gpui-kit";
function shadAccordion(opts) {
  return Accordion.new(opts.id).flex().flex_col().children(opts.children);
}
var AccordionHeaderCtor = AccordionHeader;
function shadAccordionItem(opts) {
  const t = tokens();
  const item = AccordionItem.new().flex().flex_col().when(opts.last !== true, (el) => el.border_b(1).border_color(t.border)).open(opts.open).disabled(opts.disabled === true).header(AccordionHeaderCtor.new(opts.trigger).aria_level(opts.level ?? 3)).panel(opts.content);
  return item;
}
function shadAccordionTrigger(opts) {
  const t = tokens();
  const chevron = opts.open ? opts.iconOpen ?? opts.icon : opts.icon;
  const dim = opts.disabled === true;
  let e = AccordionTrigger.new(opts.id).flex().flex_row().flex_1().items_start().justify_between().gap(16).py(16).rounded_md().text_left().text_sm().font_medium().text_color(t.foreground);
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label);
  }
  const label = opts.child ?? div8().id(`acc-trigger-${opts.id}-label`).child(opts.label ?? "");
  e = e.child(
    label.when(!dim, (el) => el.hover((s) => s.underline())).when(dim, (el) => el.text_color(with_alpha(t.foreground, 0.5)))
  );
  if (chevron) {
    e = e.child(dim ? chevron.text_color(with_alpha(t.muted_foreground, 0.5)) : chevron);
  }
  e = e.on_change((open, hcx) => opts.onToggle(open, hcx));
  if (!dim) e = e.cursor_pointer();
  return e;
}
function shadAccordionContent(opts) {
  return AccordionPanel.new().keep_mounted(opts.keepMounted === true).pb(16).text_sm().child(opts.child);
}

// src/menus.ts
import { div as div9, svg as svg2 } from "gpui-kit";
import { h_flex as h_flex5, v_flex as v_flex6, Popover as Popover2 } from "gpui-base";
function isSelectableRow(it) {
  const kind = it.kind ?? "item";
  return kind !== "label" && kind !== "separator" && it.disabled !== true;
}
function checkedBox(t, checked, path, rowId) {
  let box = h_flex5().id(`${rowId}-box`).w(14).h(14).flex_none().rounded(4).border(1).border_color(checked ? t.primary : t.input);
  if (checked) {
    box = box.bg(t.primary).items_center().justify_center().child(svg2(path).size(12).flex_none().text_color(t.primary_foreground));
  }
  return box;
}
function radioMark(t, checked, rowId) {
  let dot = h_flex5().id(`${rowId}-dot`).w(14).h(14).flex_none().rounded_full().border(1).border_color(checked ? t.primary : t.input).items_center().justify_center();
  if (checked) {
    dot = dot.child(
      div9().id(`${rowId}-dot-on`).w(6).h(6).flex_none().rounded_full().bg(t.primary)
    );
  }
  return dot;
}
function buildRow(o, it, i) {
  const t = tokens();
  const kind = it.kind ?? "item";
  const rowId = `${o.id}-row-${i}`;
  if (kind === "separator") {
    return div9().id(rowId).h(1).my(4).flex_none().bg(t.border);
  }
  if (kind === "label") {
    return div9().id(rowId).px(8).py(6).text_sm().font_medium().child(it.label ?? "");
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
      h_flex5().id(`${rowId}-icon`).w(16).h(16).flex_none().child(it.icon)
    );
  }
  children.push(div9().id(`${rowId}-label`).flex_1().child(it.label ?? ""));
  if (it.shortcut) {
    children.push(
      div9().id(`${rowId}-shortcut`).flex_none().text_xs().text_color(t.muted_foreground).child(it.shortcut)
    );
  }
  let row = h_flex5().id(rowId).px(8).py(6).gap(8).items_center().rounded_sm().text_sm().role(
    kind === "checkbox" ? "menu_item_check_box" : kind === "radio" ? "menu_item_radio" : "menu_item"
  ).accessibility_label(it.label ?? "").text_color(it.destructive ? t.destructive : t.popover_foreground).children(children);
  if (!selectable) {
    return row.disabled(true).opacity(0.5);
  }
  return row.cursor_pointer().hover((s) => s.bg(restBg).text_color(restFg)).when(highlighted, (el) => el.bg(restBg).text_color(restFg)).on_click((_e, cx) => o.onActivate(i, cx));
}
function buildSurface(o) {
  const t = tokens();
  let root = v_flex6().id(`${o.id}-content`).min_w(128).p(4).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().role("menu").accessibility_label(o.aria ?? "Menu").children(o.items.map((it, i) => buildRow(o, it, i)));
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
  return Popover2.new(opts.id).open(opts.open === true).on_open_change((open, cx) => opts.onOpenChange(open, cx)).anchor(opts.anchor ?? "bottom_left").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(trigger).content(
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
  return Popover2.new(opts.id).open(opts.open === true).on_open_change((open, cx) => opts.onOpenChange(open, cx)).anchor(opts.anchor ?? "top_left").mouse_button("right").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(opts.trigger).content(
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
  return h_flex5().id(String(opts.id)).flex_none().items_center().gap(2).p(4).role("menu_bar").accessibility_label(opts.aria ?? "Menubar").children(
    opts.menus.map((menu, i) => {
      const open = opts.openIndex === i;
      const onActivate = (row, cx) => {
        opts.onOpenChange(i, false, cx);
        menu.items[row].onSelect?.(cx);
      };
      const trigger = h_flex5().id(`${opts.id}-trigger-${i}`).flex_none().px(8).py(4).rounded_sm().text_sm().font_medium().text_color(open ? t.accent_foreground : t.foreground).when(open, (el) => el.bg(t.accent)).cursor_pointer().hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_hover((hovered, cx) => {
        if (hovered && opts.openIndex >= 0 && opts.openIndex !== i) {
          opts.onOpenChange(i, true, cx);
        }
      }).child(menu.label);
      return Popover2.new(`${opts.id}-menu-${i}`).open(open).on_open_change((o, cx) => opts.onOpenChange(i, o, cx)).anchor("bottom_left").when(!!opts.focus, (el) => el.track_focus(opts.focus)).trigger(trigger).content(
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

// src/overlays.ts
import { div as div10 } from "gpui-kit";
import { h_flex as h_flex6, v_flex as v_flex7 } from "gpui-base";
import { openOverlay, closeOverlay } from "herdr";
function closeAction(opts) {
  return (cx) => {
    if (opts.onClose) opts.onClose(cx);
    else if (opts.overlay) closeOverlay(opts.overlay);
  };
}
function overlayEscape(opts) {
  return (e, cx) => {
    if (e.key === "escape") {
      closeAction(opts)(cx);
      cx.stop_propagation();
    }
  };
}
function DialogClose(opts) {
  const t = tokens();
  return h_flex6().id(opts.id ?? "dialog-close").absolute().top(16).right(16).size(28).flex_none().items_center().justify_center().rounded_sm().text_size(16).text_color(t.foreground).opacity(0.7).accessibility_label("Close").cursor_pointer().hover((s) => s.opacity(1).bg(t.accent)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => closeAction(opts)(cx)).child("\u2715");
}
function DialogTitle(title) {
  return div10().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}
function DialogDescription(description) {
  return div10().text_sm().text_color(tokens().muted_foreground).child(description);
}
function DialogHeader(opts) {
  return v_flex7().gap(8).flex_none().when(Boolean(opts.title), (el) => el.child(DialogTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(DialogDescription(opts.description)));
}
function DialogFooter(footer) {
  return h_flex6().flex_none().gap(8).justify_end().children(footer);
}
function Dialog(opts) {
  const t = tokens();
  return v_flex7().id("dialog-content").relative().w_full().gap(16).p(24).rounded_lg().border_1().border_color(t.border).bg(t.background).shadow_lg().when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).on_key_down(overlayEscape(opts)).child(DialogHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(DialogFooter(opts.footer))).when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose(opts)));
}
function AlertDialog(opts) {
  const destructive = opts.destructive ?? true;
  const cancel = shadButton({
    id: opts.cancelId ?? "alert-cancel",
    label: opts.cancelLabel ?? "Cancel",
    variant: "outline"
  }).on_click((_e, cx) => {
    if (opts.onCancel) opts.onCancel(cx);
    if (opts.closeOnCancel ?? true) closeAction(opts)(cx);
  });
  const action = shadButton({
    id: opts.actionId ?? "alert-action",
    label: opts.actionLabel ?? "Continue",
    variant: destructive ? "destructive" : "default"
  }).on_click((_e, cx) => {
    if (opts.onAction) opts.onAction(cx);
    if (opts.closeOnAction ?? true) closeAction(opts)(cx);
  });
  return Dialog({
    title: opts.title,
    description: opts.description,
    children: opts.children,
    showClose: false,
    // shadcn's AlertDialog has no ✕: pick a button.
    aria: opts.aria ?? opts.title,
    overlay: opts.overlay,
    onClose: opts.onClose,
    footer: [cancel, action]
  });
}
function SheetTitle(title) {
  return div10().font_semibold().text_color(tokens().foreground).child(title);
}
function SheetDescription(description) {
  return div10().text_sm().text_color(tokens().muted_foreground).child(description);
}
function SheetHeader(opts) {
  return v_flex7().flex_none().p(16).gap(6).when(Boolean(opts.title), (el) => el.child(SheetTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(SheetDescription(opts.description)));
}
function SheetFooter(footer) {
  return h_flex6().mt_auto().flex_none().p(16).gap(8).children(footer);
}
function Scrim(close, id, cross) {
  return (cross === "h" ? div10().h_full() : div10().w_full()).id(id).flex_1().min_w(0).min_h(0).bg(with_alpha("#000000", 0.5)).accessibility_label("Close").on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => close(cx));
}
function Sheet(opts) {
  const t = tokens();
  const side = opts.side ?? "right";
  const thickness = opts.size ?? 384;
  const close = closeAction(opts);
  const vertical = side === "left" || side === "right";
  const panel = (vertical ? v_flex7().h_full() : v_flex7()).id(`sheet-panel-${side}`).relative().flex_none().gap(16).bg(t.background).shadow_lg().when(vertical, (el) => el.w(thickness)).when(!vertical, (el) => el.h(thickness).w_full()).when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).when(side === "right", (el) => el.border_l_1().border_color(t.border)).when(side === "left", (el) => el.border_r_1().border_color(t.border)).when(side === "top", (el) => el.border_b_1().border_color(t.border)).when(side === "bottom", (el) => el.border_t_1().border_color(t.border)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_key_down(overlayEscape(opts)).child(SheetHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(SheetFooter(opts.footer))).when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));
  const layer = (vertical ? h_flex6().size_full() : v_flex7().size_full()).id(`sheet-${side}`);
  if (opts.scrim === false) {
    return layer.child(panel);
  }
  const scrim = Scrim(close, `sheet-scrim-${side}`, vertical ? "h" : "w");
  const ordered = side === "left" || side === "top" ? [panel, scrim] : [scrim, panel];
  return layer.children(ordered);
}
function DrawerTitle(title) {
  return div10().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}
function DrawerDescription(description) {
  return div10().text_sm().text_color(tokens().muted_foreground).child(description);
}
function DrawerHeader(opts) {
  return v_flex7().flex_none().p(16).gap(6).items_center().when(Boolean(opts.title), (el) => el.child(DrawerTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(DrawerDescription(opts.description)));
}
function DrawerFooter(footer) {
  return v_flex7().mt_auto().flex_none().p(16).gap(8).children(footer);
}
function Drawer(opts) {
  const t = tokens();
  const close = closeAction(opts);
  const height = opts.size ?? 320;
  const panel = v_flex7().id("drawer-panel").relative().flex_none().w_full().h(height).bg(t.background).rounded_t_lg().border_t_1().border_color(t.border).shadow_lg().when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_key_down(overlayEscape(opts)).when(opts.showHandle ?? true, (el) => el.child(div10().id("drawer-handle").mt(14).mx_auto().w(100).h(8).flex_none().rounded_full().bg(t.muted))).child(DrawerHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(DrawerFooter(opts.footer))).when((opts.showClose ?? false) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));
  const layer = v_flex7().id("drawer-layer").size_full();
  if (opts.scrim === false) return layer.child(panel);
  return layer.child(Scrim(close, "drawer-scrim", "w")).child(panel);
}
function openDialog(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: spec.kind ?? "dialog",
    frame: "none",
    ...spec.width !== void 0 ? { width: spec.width } : {},
    ...spec.height !== void 0 ? { height: spec.height } : {},
    ...spec.modal !== void 0 ? { modal: spec.modal } : {},
    ...spec.key !== void 0 ? { key: spec.key } : {},
    ...spec.keep !== void 0 ? { keep: spec.keep } : {},
    ...spec.at !== void 0 ? { at: spec.at } : {},
    ...spec.props !== void 0 ? { props: spec.props } : {}
  });
}
function openSheet(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...spec.key !== void 0 ? { key: spec.key } : {},
    props: {
      ...spec.props ?? {},
      side: spec.side ?? "right",
      sheetSize: spec.size ?? 384
    }
  });
}
function openDrawer(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...spec.key !== void 0 ? { key: spec.key } : {},
    props: {
      ...spec.props ?? {},
      drawerSize: spec.size ?? 320
    }
  });
}
function closeDialog(id) {
  return closeOverlay(id);
}

// src/table.ts
import { div as div11 } from "gpui-kit";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption
} from "gpui-base";
function shadTable(opts) {
  const root = Table.new(opts.id).w_full().text_sm().when(opts.aria, (e) => e.accessibility_label(opts.aria));
  const el = root.flex().flex_col().children(opts.children);
  return div11().id(opts.id + "-container").w_full().overflow_x_scroll().child(el);
}
function shadTableHeader(opts) {
  return TableHeader.new(opts.id).flex().flex_col().children(opts.children);
}
function shadTableBody(opts) {
  return TableBody.new(opts.id).flex().flex_col().children(opts.children);
}
function shadTableRow(opts) {
  const t = tokens();
  const el = TableRow.new(opts.id, opts.row_index).flex().flex_row().items_center().when(opts.bordered !== false, (e) => e.border_b(1).border_color(t.border)).when(opts.selected === true, (e) => e.bg(t.muted)).children(opts.children);
  if (opts.hoverable !== false && opts.selected !== true) {
    return el.hover((s) => s.bg(with_alpha(t.muted, 0.5)));
  }
  return el;
}
function applyCellStyle(el, s) {
  let e = el.flex().items_center().when(s.width !== void 0, (x) => x.w(s.width).flex_none());
  if (s.width === void 0) e = e.flex_grow(s.grow ?? 1).flex_basis(0);
  if (s.align === "right") return e.justify_end();
  if (s.align === "center") return e.justify_center();
  return e.justify_start();
}
function shadTableHead(opts) {
  const t = tokens();
  const el = applyCellStyle(TableHead.new(opts.id, opts.column_index), opts).h_10().px_2().text_sm().font_medium().text_color(t.foreground).when(
    opts.aria ?? opts.label,
    (e) => e.accessibility_label(opts.aria ?? opts.label)
  );
  return el.child(opts.child ?? opts.label ?? "");
}
function shadTableCell(opts) {
  const t = tokens();
  const el = applyCellStyle(TableCell.new(opts.id, opts.column_index), opts).p_2().text_sm().text_color(t.foreground).when(
    opts.aria ?? opts.label,
    (e) => e.accessibility_label(opts.aria ?? opts.label)
  );
  return el.child(opts.child ?? opts.label ?? "");
}
function shadTableCaption(opts) {
  const t = tokens();
  return TableCaption.new(opts.id ?? "table-caption").mt_4().text_sm().text_color(t.muted_foreground).child(opts.text);
}
function shadDataTable(opts) {
  const t = tokens();
  const clickable = opts.onRowClick !== void 0;
  const headerRow = shadTableRow({
    id: opts.id + "-header-row",
    row_index: 1,
    hoverable: false,
    children: opts.columns.map(
      (col, i) => shadTableHead({
        id: `${opts.id}-head-${col.key}`,
        column_index: i + 1,
        label: col.header,
        align: col.align,
        width: col.width,
        grow: col.grow
      })
    )
  });
  const bodyRows = opts.rows.map((row, r) => {
    const last = r === opts.rows.length - 1;
    const selected = row["selected"] === true;
    const cells = opts.columns.map((col, i) => {
      const value = row[col.key];
      const label = typeof value === "string" ? value : void 0;
      const cell = shadTableCell({
        id: `${opts.id}-cell-${r}-${col.key}`,
        column_index: i + 1,
        // No text child here in the clickable case — the hit-area div below
        // carries the value, otherwise the cell renders it twice.
        label: clickable ? void 0 : label,
        child: clickable || typeof value === "string" ? void 0 : value,
        aria: label,
        align: col.align,
        width: col.width,
        grow: col.grow
      });
      if (!clickable) return cell;
      const hit = div11().id(`${opts.id}-hit-${r}-${col.key}`).flex().items_center().w_full().h_full().px_2().py_2().cursor_pointer().when(col.align === "right", (x) => x.justify_end()).when(col.align === "center", (x) => x.justify_center()).on_click((_e, cx) => opts.onRowClick(row, r, cx)).child(value);
      return cell.p(0).child(hit);
    });
    const rowEl = shadTableRow({
      id: `${opts.id}-row-${r}`,
      row_index: r + 1,
      bordered: !last,
      selected,
      children: cells
    });
    if (opts.zebra === true && r % 2 === 1 && !selected) {
      return rowEl.bg(with_alpha(t.muted, 0.34));
    }
    return rowEl;
  });
  return shadTable({
    id: opts.id,
    aria: opts.aria ?? opts.caption,
    children: [
      shadTableHeader({ id: opts.id + "-header", children: [headerRow] }),
      shadTableBody({ id: opts.id + "-body", children: bodyRows }),
      ...opts.caption ? [shadTableCaption({ text: opts.caption })] : []
    ]
  });
}

// src/pagination-scroll.ts
import { Button as Button3, Pagination, Scrollbar, pagination_items, v_flex as v_flex8, h_flex as h_flex7 } from "gpui-base";
import { div as div12 } from "gpui-kit";
function paginationButton(opts) {
  const t = tokens();
  let e = Button3.new(opts.id).disabled(opts.disabled === true).selected(opts.active === true).h(36).gap_1().items_center().justify_center().rounded_md().text_sm().font_medium().text_color(t.foreground);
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
  return div12().id(String(opts.id ?? "pagination-ellipsis")).flex().items_center().justify_center().w(36).h(36).text_color(t.muted_foreground).child(opts.icon ?? "\u2026");
}
function shadPaginationSibling(opts) {
  const target = opts.direction === "previous" ? opts.page - 1 : opts.page + 1;
  const disabled = target < 1 || target > opts.total_pages;
  const name = opts.direction === "previous" ? "Previous" : "Next";
  const icon = opts.icon ?? div12().child(opts.direction === "previous" ? "\u2039" : "\u203A");
  return paginationButton({
    id: opts.id,
    px: 10,
    disabled,
    aria: `Go to ${opts.direction} page`,
    children: [
      icon,
      ...opts.label === false ? [] : [
        div12().id(String(opts.id) + "-label").child(name)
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
  let scroller = (o === "horizontal" ? h_flex7() : v_flex8()).id(opts.id).size_full().when(o === "vertical", (e) => e.overflow_y_scroll()).when(o === "horizontal", (e) => e.overflow_x_scroll()).when(o === "both", (e) => e.overflow_scroll());
  if (opts.handle) scroller = scroller.track_scroll(opts.handle);
  if (opts.on_scroll_wheel) {
    const h = opts.on_scroll_wheel;
    scroller = scroller.on_scroll_wheel((e, cx) => h(e, cx));
  }
  if (opts.aria) scroller = scroller.accessibility_label(opts.aria);
  scroller = scroller.children(kids);
  let root = v_flex8().id(opts.id + "-scroll-area").relative().when(opts.height !== void 0, (e) => e.h(opts.height)).when(opts.height === void 0, (e) => e.flex_1().min_h(0)).when(opts.width !== void 0, (e) => e.w(opts.width)).when(opts.width === void 0, (e) => e.w_full());
  const mode = opts.scrollbar_mode ?? "hover";
  const bars = o === "vertical" ? [Scrollbar.vertical(opts.id)] : o === "horizontal" ? [Scrollbar.horizontal(opts.id)] : [Scrollbar.vertical(opts.id), Scrollbar.horizontal(opts.id)];
  let out = root.child(scroller);
  for (const b of bars) out = out.child(b.absolute().inset_0().mode(mode));
  return out;
}

// src/avatar-progress.ts
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Progress,
  ProgressTrack,
  ProgressIndicator
} from "gpui-base";
var AVATAR_PX = { sm: 24, default: 32, lg: 40 };
var AvatarImageCtor = AvatarImage;
function shadAvatarImage(opts) {
  let e = AvatarImageCtor.new(opts.path);
  if (opts.natural !== true) e = e.size_full();
  return e;
}
function shadAvatarFallback(opts) {
  const t = tokens();
  let e = AvatarFallback.new().size_full().flex().items_center().justify_center().rounded_full().bg(t.muted).text_color(t.muted_foreground);
  e = opts.textSize === "xs" ? e.text_xs() : e.text_sm();
  return e.child(opts.child);
}
function shadAvatar(opts) {
  const size = opts.size ?? "default";
  const px = AVATAR_PX[size];
  let fallback = null;
  if (opts.fallback !== void 0) {
    fallback = typeof opts.fallback === "string" ? shadAvatarFallback({
      child: opts.fallback,
      textSize: size === "sm" ? "xs" : "sm"
    }) : opts.fallback;
  }
  let root = Avatar.new().relative().flex().flex_none().overflow_hidden().rounded_full().w(px).h(px);
  if (opts.image !== void 0) root = root.image(shadAvatarImage({ path: opts.image }));
  if (fallback !== null) root = root.fallback(fallback);
  if (opts.child !== void 0) root = root.child(opts.child);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  return root;
}
function shadProgress(opts) {
  const t = tokens();
  const value = Math.max(0, Math.min(100, opts.value ?? 0));
  const height = opts.height ?? 8;
  const indicator = ProgressIndicator.new().h_full().w(`${value}%`).bg(t.primary).transition("width", { duration: 150 });
  const track = ProgressTrack.new().size_full().rounded_full().bg(with_alpha(t.primary, 0.2)).child(indicator);
  let root = Progress.new(opts.id).w_full().h(height).rounded_full().overflow_hidden().value(value).child(track);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  return root;
}

// src/extras.ts
import { div as div13, PathBuilder as PathBuilder2 } from "gpui-kit";
import { checking } from "herdr";
import { h_flex as h_flex8, v_flex as v_flex9, Scrollbar as Scrollbar2 } from "gpui-base";
var PLOT_HEIGHT = 200;
function gridRules(t) {
  const line = with_alpha(t.border, 0.6);
  return [25, 50, 75].map(
    (pct) => div13().absolute().left(0).right(0).top(`${pct}%`).h(1).bg(line)
  );
}
function chartSummary(kind, data) {
  const points = data.map((d) => `${d.label} ${d.value}`).join(", ");
  return `${kind} chart. ${points}`;
}
function chartHeader(t, title, description) {
  const out = [];
  if (title) out.push(div13().id("chart-title").text_sm().font_medium().child(title));
  if (description)
    out.push(
      div13().id("chart-description").text_sm().text_color(t.muted_foreground).child(description)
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
    const bar = div13().id(`${id}-bar-${i}`).h(px).bg(color).rounded_t(4).accessibility_label(`${d.label}: ${d.value}`).tooltip(`${d.label}: ${d.value}`).hover((s) => s.opacity(0.8));
    if (opts.showValues !== true)
      return bar.flex_1();
    return v_flex9().id(`${id}-col-${i}`).flex_1().h(height).justify_end().gap(4).children([
      div13().id(`${id}-value-${i}`).text_xs().text_center().text_color(t.muted_foreground).child(String(d.value)),
      bar.self_stretch()
    ]);
  });
  plotChildren.push(...bars);
  const body = [
    h_flex8().id(`${id}-plot`).relative().items_end().gap(12).h(height).border_b(1).border_color(t.border).children(plotChildren),
    h_flex8().id(`${id}-x`).gap(12).mt(6).children(
      opts.data.map(
        (d, i) => div13().id(`${id}-label-${i}`).flex_1().text_center().text_xs().text_color(t.muted_foreground).child(d.label)
      )
    )
  ];
  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex9().id(id).gap(8).rounded_xl().border(1).border_color(t.border).bg(t.card).text_color(t.card_foreground).p(24).accessibility_label(opts.aria ?? chartSummary("Bar", opts.data));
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
    let pb = PathBuilder2.stroke(2);
    pb = pb.move_to(xAt(0), yAt(values[0]));
    for (let i = 1; i < n; i++) pb = pb.line_to(xAt(i), yAt(values[i]));
    plotChildren.push(
      window.paint_path(pb.build(), color).absolute().top(0).left(0).w(w).h(h)
    );
  }
  if (opts.showDots !== false) {
    for (let i = 0; i < n; i++) {
      plotChildren.push(
        div13().id(`${id}-dot-${i}`).absolute().left(xAt(i) - 4).top(yAt(values[i]) - 4).w(8).h(8).rounded_full().bg(t.background).border(1).border_color(color).cursor_pointer().accessibility_label(`${opts.data[i].label}: ${values[i]}`).tooltip(`${opts.data[i].label}: ${values[i]}`)
      );
    }
  }
  const body = [
    div13().id(`${id}-plot`).relative().w(w).h(h).border_b(1).border_color(t.border).children(plotChildren),
    h_flex8().id(`${id}-x`).relative().h(16).mt(6).w(w).children(
      opts.data.map(
        (d, i) => div13().id(`${id}-label-${i}`).absolute().left(Math.max(0, xAt(i) - 20)).w(40).text_center().text_xs().text_color(t.muted_foreground).child(d.label)
      )
    )
  ];
  const header = chartHeader(t, opts.title, opts.description);
  const chart = v_flex9().id(id).gap(8).rounded_xl().border(1).border_color(t.border).bg(t.card).text_color(t.card_foreground).p(24).accessibility_label(opts.aria ?? chartSummary("Line", opts.data));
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
  const glyph = (text) => div13().text_lg().line_height(1).child(text);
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
  const row = h_flex8().id(id).overflow_x_scroll().track_scroll(opts.handle).gap(gap).items_center().py(4).accessibility_label(opts.aria ?? "carousel").children(
    opts.children.map(
      (item, i) => div13().id(`${id}-slide-${i}`).w(itemWidth).flex_none().child(item)
    )
  );
  const viewport = v_flex9().id(`${id}-viewport`).relative().flex_1().min_w(0).child(row);
  if (opts.scrollbar !== false)
    viewport.child(
      Scrollbar2.horizontal(id).absolute().inset_0().mode(opts.scrollbarMode ?? "always")
    );
  return h_flex8().id(`${id}-root`).gap(8).items_center().children([prev, viewport, next]);
}

// src/navigation.ts
import { div as div14 } from "gpui-kit";
import { h_flex as h_flex9, v_flex as v_flex10, Popover as Popover3 } from "gpui-base";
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
      h_flex9().id(`${id}-icon`).w(16).h(16).flex_none().items_center().child(link.icon)
    );
  }
  kids.push(div14().id(`${id}-title`).font_medium().child(link.title));
  if (link.description) {
    kids.push(
      div14().id(`${id}-desc`).text_sm().text_color(t.muted_foreground).child(link.description)
    );
  }
  let item = v_flex10().id(id).flex_none().w(208).gap(4).px(8).py(8).rounded_sm().text_sm().role("default_button").accessibility_label(link.title).text_color(t.popover_foreground).children(kids);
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
      v_flex10().id(`${id}-col-${c}`).flex_none().gap(8).children(
        slice.map((l, i) => buildLinkPanelItem(`${id}-link-${c}-${i}`, l))
      )
    );
  }
  return h_flex9().id(`${id}-content`).flex_none().gap(8).p(8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().role("menu").accessibility_label(aria ?? "Navigation menu panel").children(cols);
}
function shadNavigationMenu(opts) {
  const t = tokens();
  return h_flex9().id(String(opts.id)).flex_none().items_center().gap(4).p(4).role("navigation").accessibility_label(opts.aria ?? "Navigation menu").children(
    opts.items.map((entry, i) => {
      const itemId = `${opts.id}-item-${i}`;
      if (entry.kind === "link") {
        const surf2 = triggerSurface(t, false, entry.active === true);
        const hoverFg = t.accent_foreground;
        let link = h_flex9().id(itemId).flex_none().h(TRIGGER_H).px(TRIGGER_PX).items_center().rounded_md().text_sm().font_medium().role("default_button").accessibility_label(entry.aria ?? entry.label ?? "Navigation link").text_color(surf2.fg).bg(surf2.bg).child(entry.child ?? entry.label ?? "");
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
          h_flex9().id(`${itemId}-chev`).w(12).h(12).flex_none().child(chevron)
        );
      }
      let trigger = h_flex9().id(itemId).flex_none().h(TRIGGER_H).px(TRIGGER_PX).gap(4).items_center().rounded_md().text_sm().font_medium().role("default_button").accessibility_label(entry.aria ?? entry.label).text_color(surf.fg).bg(surf.bg).children(kids);
      const columns = entry.columns ?? (entry.links.length > 3 ? 2 : 1);
      if (entry.disabled === true) {
        return trigger.disabled(true).opacity(0.5);
      }
      trigger = trigger.cursor_pointer().hover(
        (s) => open ? s.bg(t.accent) : s.bg(t.accent).text_color(t.accent_foreground)
      );
      return Popover3.new(itemId).open(open).on_open_change((o, cx) => entry.onOpenChange(o, cx)).anchor(entry.anchor ?? "top_left").trigger(trigger).content(buildPanel(itemId, entry.links, columns, entry.aria));
    })
  );
}
function shadTableOfContents(opts) {
  const t = tokens();
  return v_flex10().id(String(opts.id)).flex_none().gap(2).role("doc_toc").accessibility_label(opts.aria ?? "Table of contents").children(
    opts.items.map((item, i) => {
      const active = opts.active === i;
      const indent = (item.level ?? 1) - 1;
      let row = h_flex9().id(`${opts.id}-item-${i}`).flex_none().px(8 + indent * 16).py(4).items_center().rounded_sm().text_sm().role("default_button").accessibility_label(item.label).text_color(active ? t.foreground : t.muted_foreground).when(active, (el) => el.font_medium()).child(item.label);
      row = row.cursor_pointer().hover((s) => s.text_color(t.foreground));
      return row.on_click((_e, cx) => {
        const child = opts.scroll?.childIndices?.[i] ?? i;
        if (opts.scroll) opts.scroll.handle.scroll_to_item(child);
        opts.onSelect?.(i, cx);
      });
    })
  );
}

// src/text-fields.ts
import { Input as Input4, NumberInput, Textarea, h_flex as h_flex10, v_flex as v_flex11 } from "gpui-base";
import { div as div15, svg as svg3 } from "gpui-kit";
function shadTextarea(opts) {
  const t = tokens();
  if (opts.rows !== void 0) opts.state.set_rows(opts.rows);
  if (opts.disabled) {
    let s = div15().px(12).py(8).min_h(64).rounded_md().border(1).border_color(opts.invalid ? t.destructive : t.input).bg(t.background).text_sm().disabled(true).opacity(0.5).child(opts.state.value());
    if (opts.aria) s = s.accessibility_label(opts.aria);
    return s;
  }
  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;
  let e = Textarea.new(opts.state).px(12).py(8).rounded_md().border(1).border_color(border).bg(t.background).text_sm();
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e.cursor_text().hover((s) => s.border_color(opts.invalid ? t.destructive : t.ring));
}
var DEFAULT_ICONS = {
  up: "mods/herdr-shadcn-demo/chevron-up.svg",
  down: "mods/herdr-shadcn-demo/chevron-down.svg"
};
function shadNumberInput(opts) {
  const t = tokens();
  if (opts.step !== void 0) opts.state.set_step(opts.step);
  if (opts.min !== void 0) opts.state.set_min(opts.min);
  if (opts.max !== void 0) opts.state.set_max(opts.max);
  const icons = { ...DEFAULT_ICONS, ...opts.icons };
  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;
  if (opts.disabled) {
    let s = h_flex10().h(36).px(12).rounded_md().border(1).border_color(opts.invalid ? t.destructive : t.input).bg(t.background).text_sm().items_center().justify_between().disabled(true).opacity(0.5).child(div15().text_sm().child(opts.state.value())).child(
      v_flex11().w(28).items_center().justify_center().text_color(t.muted_foreground).child(svg3(icons.up).w(14).h(14)).child(svg3(icons.down).w(14).h(14))
    );
    if (opts.width !== void 0) s = s.w(opts.width);
    if (opts.aria) s = s.accessibility_label(opts.aria);
    return s;
  }
  const stepButton = (icon, label) => h_flex10().w(28).h(18).items_center().justify_center().cursor_pointer().text_color(t.muted_foreground).accessibility_label(label).child(svg3(icon).w(14).h(14)).hover((s) => s.bg(t.accent).text_color(t.foreground)).active((s) => s.opacity(0.8));
  let e = NumberInput.new(opts.state).h(36).px(12).rounded_md().border(1).border_color(border).bg(t.background).text_sm().controls_right().increment_button(stepButton(icons.up, "Increment")).decrement_button(stepButton(icons.down, "Decrement"));
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.on_step) e = e.on_step(opts.on_step);
  if (opts.width !== void 0) e = e.w(opts.width);
  return e.cursor_text();
}
function shadInputGroupText(text, side = "start") {
  const t = tokens();
  return div15().text_sm().text_color(t.muted_foreground).when(side === "start", (el) => el.pl(12).pr(4)).when(side === "end", (el) => el.pl(4).pr(12)).child(text);
}
function shadInputGroup(opts) {
  const t = tokens();
  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;
  let g = h_flex10().h(36).items_center().rounded_md().border(1).border_color(border).bg(t.background).role("group");
  if (opts.width !== void 0) g = g.w(opts.width);
  if (opts.aria) g = g.accessibility_label(opts.aria);
  for (const a of opts.start ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "start") : a);
  }
  if (opts.disabled) {
    g = g.disabled(true).opacity(0.5).child(
      div15().text_sm().px(opts.start ? 8 : 12).pr(opts.end ? 8 : 12).child(opts.state.value())
    );
  } else {
    g = g.cursor_text().hover((s) => s.border_color(opts.invalid ? t.destructive : t.ring)).child(
      Input4.new(opts.state).h(36).px(opts.start ? 8 : 12).pr(opts.end ? 8 : 12).text_sm()
    );
  }
  for (const a of opts.end ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "end") : a);
  }
  return g;
}

// src/otp-link.ts
import { Link, OtpInput } from "gpui-base";
import { div as div16 } from "gpui-kit";
function shadInputOTP(opts) {
  const t = tokens();
  const size = opts.cellSize ?? 36;
  const invalid = opts.invalid === true;
  const edge = invalid ? t.destructive : t.input;
  let e = OtpInput.new(opts.state).flex().gap(opts.gap ?? 8).cell_style(
    (cell) => cell.size(size).flex().items_center().justify_center().border(1).border_color(edge).rounded_md().bg(with_alpha(t.input, 0.3)).text_sm().text_color(t.foreground)
  ).cell_active_style((cell) => cell.border_color(invalid ? t.destructive : t.ring)).caret_style((caret) => caret.w(1).h(16).bg(t.foreground));
  if (opts.disabled) {
    e = e.disabled(true).opacity(0.5);
  }
  if (opts.aria) {
    return div16().accessibility_label(opts.aria).child(e);
  }
  return e;
}
function shadLink(opts) {
  const t = tokens();
  let e = Link.new(opts.id).href(opts.href).text_color(t.primary).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (!opts.disabled) {
    e = e.cursor_pointer().hover((s) => s.underline());
  } else {
    e = e.disabled(true).opacity(0.5);
  }
  return e;
}

// src/calendar.ts
import { DatePicker, Popup as Popup3, h_flex as h_flex11, v_flex as v_flex12 } from "gpui-base";
import { div as div17, svg as svg4 } from "gpui-kit";
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
var WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function format_date(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function twoDigits(n) {
  return String(n).padStart(2, "0");
}
var CELL = 32;
var WEEK_GAP = 8;
function shadCalendar(opts) {
  const t = tokens();
  const state = opts.state;
  const calDisabled = opts.disabled === true;
  const outsideHidden = opts.show_outside_days === false;
  const disabledDates = opts.disabled_dates ?? [];
  const value = state.value();
  let selSingle = null;
  let selStart = null;
  let selEnd = null;
  if (typeof value === "string") {
    selSingle = value;
  } else if (Array.isArray(value)) {
    selStart = value[0];
    selEnd = value[1];
  }
  const month = state.month();
  const year = state.year();
  const prefix = `${year}-${twoDigits(month)}`;
  const today = state.today();
  const caption = `${MONTHS[month - 1]} ${year}`;
  const grid = state.month_days()[0];
  let weekStarts = 0;
  const first = new Date(grid[0][0]);
  if (!Number.isNaN(first.getTime())) weekStarts = first.getDay();
  const weekdayLabels = WEEKDAYS.slice(weekStarts).concat(WEEKDAYS.slice(0, weekStarts));
  const kindOf = (day) => {
    if (selSingle !== null && day === selSingle) return "selected";
    if (selStart !== null && day === selStart) return "start";
    if (selEnd !== null && day === selEnd) return "end";
    if (selStart !== null && selEnd !== null && day > selStart && day < selEnd) {
      return "middle";
    }
    return "none";
  };
  const dayCell = (day) => {
    const outside = day.slice(0, 7) !== prefix;
    const kind = kindOf(day);
    const isToday = day === today;
    const dayDisabled = calDisabled || disabledDates.includes(day);
    let bg = null;
    let fg = t.foreground;
    if (kind === "selected" || kind === "start" || kind === "end") {
      bg = t.primary;
      fg = t.primary_foreground;
    } else if (kind === "middle") {
      bg = t.accent;
      fg = t.accent_foreground;
    } else if (isToday) {
      bg = t.accent;
      fg = t.accent_foreground;
    } else if (outside) {
      fg = t.muted_foreground;
    }
    let e = div17().id(`${opts.id}-day-${day}`).w(CELL).h(CELL).flex_none().items_center().justify_center().rounded_md().text_sm().font_normal().text_color(fg).child(String(Number(day.slice(8)))).accessibility_label(`${MONTHS[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}, ${day.slice(0, 4)}`).when(kind === "start", (el) => el.rounded_r(0)).when(kind === "end", (el) => el.rounded_l(0)).when(kind === "middle", (el) => el.rounded_l(0).rounded_r(0)).when(kind === "none" || outside, (el) => el.aria_selected(false)).when(kind !== "none", (el) => el.aria_selected(true).role("list_box_option")).when(isToday && kind === "none", (el) => el.accessibility_label(`Today, ${day}`));
    if (bg !== null) e = e.bg(bg);
    if (dayDisabled) {
      return e.text_color(t.muted_foreground).opacity(0.5);
    }
    const hoverBg = bg === t.primary ? with_alpha(t.primary, 0.9) : t.accent;
    const hoverFg = bg === t.primary ? t.primary_foreground : t.accent_foreground;
    return e.cursor_pointer().hover((s) => s.bg(hoverBg).text_color(hoverFg)).on_click((_e, cx) => {
      state.set_value(day);
      opts.on_change?.(day, cx);
      cx.notify();
    });
  };
  const navButton = (id, iconPath, forward) => {
    let e = h_flex11().id(id).absolute().top(0).when(forward, (el) => el.right(0)).when(!forward, (el) => el.left(0)).w(CELL).h(CELL).items_center().justify_center().rounded_md().flex_none().accessibility_label(forward ? "Next month" : "Previous month").child(svg4(iconPath).size(16).flex_none());
    if (calDisabled) return e.opacity(0.5);
    return e.cursor_pointer().hover((s) => s.bg(t.accent)).on_click((_e, cx) => {
      if (forward) state.next_month();
      else state.prev_month();
      opts.on_navigate?.(state.year(), state.month(), cx);
      cx.notify();
    });
  };
  const chevronLeft = opts.chevron_left ?? "herdr-shadcn-demo/chevron-left.svg";
  const chevronRight = opts.chevron_right ?? "herdr-shadcn-demo/chevron-right.svg";
  const weekdays = h_flex11().id(`${opts.id}-weekdays`).flex_none().w_full().h(24).items_center().children(
    weekdayLabels.map(
      (label, i) => div17().id(`${opts.id}-weekday-${i}`).w(CELL).flex_none().items_center().justify_center().text_xs().font_normal().text_color(t.muted_foreground).child(label)
    )
  );
  const weeks = v_flex12().id(`${opts.id}-weeks`).flex_none().gap(WEEK_GAP).children(
    grid.map(
      (week, r) => h_flex11().id(`${opts.id}-week-${r}`).flex_none().children(
        week.map(
          (day) => outsideHidden && day.slice(0, 7) !== prefix ? div17().id(`${opts.id}-empty-${day}`).w(CELL).h(CELL).flex_none() : dayCell(day)
        )
      )
    )
  );
  const monthEl = v_flex12().id(`${opts.id}-month`).w(CELL * 7).flex_none().gap(WEEK_GAP).children([
    h_flex11().id(`${opts.id}-header`).relative().w_full().h(CELL).flex_none().children([
      div17().id(`${opts.id}-caption`).absolute().left(0).top(0).w_full().h(CELL).items_center().justify_center().text_sm().font_medium().text_color(t.foreground).child(caption),
      navButton(`${opts.id}-prev`, chevronLeft, false),
      navButton(`${opts.id}-next`, chevronRight, true)
    ]),
    weekdays,
    weeks
  ]);
  return v_flex12().id(`${opts.id}`).accessibility_label(opts.aria ?? "Calendar").w(CELL * 7 + 24).flex_none().p(12).rounded_md().bg(opts.popover === true ? t.popover : t.background).child(monthEl);
}
function shadDatePicker(opts) {
  const t = tokens();
  const state = opts.state;
  const width = opts.width ?? 240;
  const placeholder = opts.placeholder ?? "Pick a date";
  const disabled = opts.disabled === true;
  const value = state.value();
  const selected = typeof value === "string" ? value : null;
  const label = selected !== null ? (opts.format ?? format_date)(selected) : placeholder;
  const labelColor = selected !== null ? t.foreground : t.muted_foreground;
  let triggerFocused = false;
  try {
    triggerFocused = opts.trigger_focus.is_focused();
  } catch {
    triggerFocused = false;
  }
  const icon = svg4(opts.calendar_icon ?? "herdr-shadcn-demo/calendar.svg").size(16);
  let trigger = h_flex11().id(`${opts.id}-trigger`).track_focus(opts.trigger_focus).w(width).h(36).px(12).gap(8).items_center().rounded_md().border(1).border_color(triggerFocused || opts.open ? t.ring : t.input).bg(t.background).child(icon.flex_none().text_color(t.muted_foreground)).child(div17().text_sm().text_color(labelColor).child(label)).accessibility_label(opts.aria ?? label);
  if (!disabled) {
    trigger = trigger.cursor_pointer().hover((s) => s.border_color(t.ring)).on_mouse_down("left", (_e, cx) => {
      opts.on_open_change?.(!opts.open, cx);
      cx.notify();
    });
  } else {
    trigger = trigger.opacity(0.5);
  }
  const surface = v_flex12().id(`${opts.id}-content`).w(CELL * 7 + 24).flex_none().p(0).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().child(
    shadCalendar({
      id: `${opts.id}-calendar`,
      state,
      popover: true,
      chevron_left: opts.chevron_left,
      chevron_right: opts.chevron_right,
      on_change: (day, cx) => {
        opts.trigger_focus.focus();
        opts.on_change?.(day, cx);
        opts.on_open_change?.(false, cx);
        cx.notify();
      },
      on_navigate: (y, m, cx) => {
        opts.on_navigate?.(y, m, cx);
      },
      aria: opts.aria ?? label
    })
  ).on_mouse_down_out((_e, cx) => {
    if (opts.open) opts.on_open_change?.(false, cx);
  }).on_key_down((e, cx) => {
    if (e.keystroke === "escape") {
      opts.on_dismiss?.(cx);
      opts.on_open_change?.(false, cx);
      cx.stop_propagation();
    }
  });
  return DatePicker.new(opts.id, opts.trigger_focus).disabled(disabled).open(opts.open).on_open_change((open, cx) => {
    opts.on_open_change?.(open, cx);
  }).child(
    Popup3.new(`${opts.id}-popup`, trigger).anchor("top_left").when(opts.open, (el) => el.content(surface))
  );
}

// src/slider.ts
import { Slider, SliderTrack, SliderIndicator, SliderThumb } from "gpui-base";
function shadSlider(opts) {
  const t = tokens();
  const vertical = opts.orientation === "vertical";
  const disabled = opts.disabled === true;
  const thumbD = opts.thumbSize ?? 16;
  const groove = opts.trackHeight ?? 6;
  const isRange = Array.isArray(opts.state.value());
  const thumb = (start) => {
    let e = SliderThumb.new(opts.state).id(start ? "slider-thumb-start" : "slider-thumb-end").size(thumbD).rounded(thumbD / 2).border(2).border_color(t.primary).bg(t.background);
    e = vertical ? e.mt(-thumbD / 2) : e.ml(-thumbD / 2);
    if (vertical) e = e.axis("vertical");
    if (!disabled) e = e.hover((s) => s.border_color(t.ring));
    return e;
  };
  let indicator = SliderIndicator.new(opts.state).relative().rounded(groove / 2).bg(t.muted).range_style((fill) => {
    fill.rounded(groove / 2).bg(t.primary);
  });
  indicator = vertical ? indicator.h_full().w(groove).axis("vertical") : indicator.w_full().h(groove);
  indicator = indicator.child(thumb(false));
  if (isRange) indicator = indicator.child(thumb(true));
  let track = SliderTrack.new(opts.state).flex().items_center();
  if (disabled) track = track.disabled(true);
  track = vertical ? track.h_full().w(thumbD + 8).axis("vertical").child(indicator) : track.w_full().h(thumbD + 8).child(indicator);
  let root = Slider.new(opts.state).child(track);
  root = vertical ? root.h(opts.verticalHeight ?? 176).w(thumbD + 8) : root.w_full().h(thumbD + 8);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  if (opts.tooltip) root = root.tooltip(opts.tooltip);
  if (disabled) {
    root = root.disabled(true).opacity(0.5);
  }
  return root;
}

// src/form-toast.ts
import { h_flex as h_flex12, v_flex as v_flex13 } from "gpui-base";
import { div as div18 } from "gpui-kit";
import { notify } from "herdr";
function newForm(initial) {
  return { values: { ...initial ?? {} }, errors: {} };
}
function formValue(form, key) {
  return form.values[key];
}
function setFormValue(form, key, value, cx) {
  form.values[key] = value;
  cx.notify();
}
function setFormError(form, key, message, cx) {
  form.errors[key] = message;
  cx.notify();
}
function formError(form, key) {
  return form.errors[key] ?? null;
}
function div_text(s) {
  return div18().child(s);
}
function shadForm(opts) {
  let e = v_flex13().id(opts.id).gap(opts.gap ?? 16);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e.children(opts.children ?? []);
}
function shadFormField(opts) {
  const error = Boolean(opts.message);
  const controls = Array.isArray(opts.children) ? opts.children : [opts.children];
  const parts = [];
  if (opts.label !== void 0) {
    parts.push(
      shadFormLabel({
        label: opts.label,
        error,
        required: opts.required,
        aria: opts.aria ? opts.aria + " label" : void 0
      })
    );
  }
  parts.push(...controls);
  if (opts.description !== void 0) {
    parts.push(shadFormDescription({ text: opts.description }));
  }
  if (opts.message) {
    parts.push(shadFormMessage({ message: opts.message }));
  }
  return v_flex13().id(opts.id).gap(8).when(Boolean(opts.message), (el) => el.accessibility_label((opts.aria ?? opts.label ?? "form field") + " invalid")).children(parts);
}
function shadFormLabel(opts) {
  const t = tokens();
  let e = (opts.required ? h_flex12().gap(2).children([
    opts.child ?? div_text(opts.label ?? ""),
    div_text(" *")
  ]) : opts.child ?? div_text(opts.label ?? "")).text_sm().font_medium().text_color(opts.error ? t.destructive : t.foreground);
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label);
  }
  return e;
}
function shadFormDescription(opts) {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.text ?? "")).text_sm().text_color(t.muted_foreground);
  if (opts.aria ?? opts.text) e = e.accessibility_label(opts.aria ?? opts.text);
  return e;
}
function shadFormMessage(opts) {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.message ?? "")).text_sm().font_medium().text_color(t.destructive);
  if (opts.aria ?? opts.message) {
    e = e.accessibility_label(opts.aria ?? opts.message);
  }
  return e;
}
function shadToast(n) {
  return notify({
    title: n.title,
    body: n.body,
    level: n.level,
    timeout: n.timeout,
    icon: n.icon,
    action: n.action
  });
}

// src/styled-basics.ts
import { div as div19 } from "gpui-kit";
import { h_flex as h_flex13, v_flex as v_flex14 } from "gpui-base";
function shadLabel(opts) {
  let e = h_flex13().items_center().gap(8).text_sm().font_medium().text_color(tokens().foreground).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.id("label-" + (opts.aria ?? opts.label));
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadSeparator(opts) {
  const o = opts.orientation ?? "horizontal";
  let e = div19().flex_none().bg(tokens().border);
  if (o === "horizontal") e = e.h_px().w_full();
  else e = e.w_px().h_full();
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadSkeleton(opts) {
  const t = tokens();
  let e = div19().flex_none().bg(t.accent);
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
  let e = v_flex14().w_full().rounded_lg().border(1).border_color(t.border).bg(t.card).text_color((opts.variant ?? "default") === "destructive" ? t.destructive : t.card_foreground).px(16).py(12);
  let content = v_flex14().flex_1().gap(2).children(opts.children);
  if (opts.icon) {
    content = h_flex13().items_start().gap(12).child(opts.icon).child(content);
  }
  e = e.child(content);
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadAlertTitle(opts) {
  const t = tokens();
  const fg = (opts.variant ?? "default") === "destructive" ? t.destructive : t.card_foreground;
  let e = div19().text_sm().font_medium().text_color(fg).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadAlertDescription(opts) {
  const t = tokens();
  const fg = (opts.variant ?? "default") === "destructive" ? with_alpha(t.destructive, 0.9) : t.muted_foreground;
  let e = div19().text_sm().text_color(fg).child(opts.child ?? opts.label ?? "");
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  return e;
}
function shadBreadcrumbItem(opts) {
  const t = tokens();
  const interactive = !opts.page && !!opts.on_click;
  let e = h_flex13().items_center().gap(6).text_sm().text_color(opts.page ? t.foreground : t.muted_foreground).child(opts.child ?? opts.label ?? "");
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
  let e = div19().flex_none().text_sm().text_color(t.muted_foreground).child(opts.child ?? "\u203A");
  if (opts.id) e = e.id(opts.id);
  return e;
}
function shadBreadcrumb(opts) {
  let e = h_flex13().items_center().gap(6).text_sm().text_color(tokens().muted_foreground).children(opts.children).accessibility_label(opts.aria ?? "breadcrumb");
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
  let e = div19().flex_none().w(opts.width).h(height).overflow_hidden().child(opts.child);
  if (opts.id) e = e.id(opts.id);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}

// src/tooltip-badge-a11y.ts
import { div as div20 } from "gpui-kit";
function shadTooltip(opts) {
  const host = opts.direct ? opts.child : div20().flex_none().child(opts.child);
  let e = host.tooltip(opts.text);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}
export {
  shadAccordion as Accordion,
  shadAccordionContent as AccordionContent,
  shadAccordionItem as AccordionItem,
  shadAccordionTrigger as AccordionTrigger,
  shadAlert as Alert,
  shadAlertDescription as AlertDescription,
  AlertDialog,
  shadAlertTitle as AlertTitle,
  shadAspectRatio as AspectRatio,
  shadAvatar as Avatar,
  shadAvatarFallback as AvatarFallback,
  shadAvatarImage as AvatarImage,
  shadBadge as Badge,
  shadBarChart as BarChart,
  shadBreadcrumb as Breadcrumb,
  shadBreadcrumbItem as BreadcrumbItem,
  shadBreadcrumbSeparator as BreadcrumbSeparator,
  shadButton as Button,
  shadCalendar as Calendar,
  shadCard as Card,
  shadCardContent as CardContent,
  shadCardDescription as CardDescription,
  shadCardFooter as CardFooter,
  shadCardHeader as CardHeader,
  shadCardTitle as CardTitle,
  shadCarousel as Carousel,
  shadCheckbox as Checkbox,
  shadCollapsible as Collapsible,
  shadCollapsibleTrigger as CollapsibleTrigger,
  shadCombobox as Combobox,
  shadCommand as Command,
  shadContextMenu as ContextMenu,
  shadDataTable as DataTable,
  shadDatePicker as DatePicker,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  shadDropdownMenu as DropdownMenu,
  shadForm as Form,
  shadFormDescription as FormDescription,
  shadFormField as FormField,
  shadFormLabel as FormLabel,
  shadFormMessage as FormMessage,
  shadHoverCard as HoverCard,
  shadHoverCardContent as HoverCardContent,
  shadInput as Input,
  shadInputGroup as InputGroup,
  shadInputGroupText as InputGroupText,
  shadInputOTP as InputOTP,
  shadLabel as Label,
  shadLineChart as LineChart,
  shadLink as Link,
  shadMenubar as Menubar,
  shadNavigationMenu as NavigationMenu,
  shadNumberInput as NumberInput,
  shadPagination as Pagination,
  shadPaginationEllipsis as PaginationEllipsis,
  shadPaginationLink as PaginationLink,
  shadPaginationNext as PaginationNext,
  shadPaginationPrevious as PaginationPrevious,
  shadPaginationSibling as PaginationSibling,
  shadPopover as Popover,
  shadPopoverContent as PopoverContent,
  shadPopoverDescription as PopoverDescription,
  shadPopoverHeader as PopoverHeader,
  shadPopoverTitle as PopoverTitle,
  shadProgress as Progress,
  shadRadio as Radio,
  shadRadioGroup as RadioGroup,
  shadScrollArea as ScrollArea,
  shadSelect as Select,
  shadSeparator as Separator,
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  shadSkeleton as Skeleton,
  shadSlider as Slider,
  shadSwitch as Switch,
  shadTable as Table,
  shadTableBody as TableBody,
  shadTableCaption as TableCaption,
  shadTableCell as TableCell,
  shadTableHead as TableHead,
  shadTableHeader as TableHeader,
  shadTableOfContents as TableOfContents,
  shadTableRow as TableRow,
  shadTabs as Tabs,
  shadTextarea as Textarea,
  shadToast as Toast,
  shadToggle as Toggle,
  shadToggleGroup as ToggleGroup,
  shadTooltip as Tooltip,
  closeDialog,
  formError,
  formValue,
  format_date,
  interleaveBreadcrumbItems,
  newComboboxState,
  newCommandState,
  newForm,
  openDialog,
  openDrawer,
  openSheet,
  overlayEscape,
  setFormError,
  setFormValue,
  tokens,
  with_alpha
};
