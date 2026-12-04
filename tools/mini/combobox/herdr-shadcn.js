// src/combobox.ts
import { Combobox, InputState, Popup, Input, h_flex, v_flex } from "gpui-base";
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

// src/combobox.ts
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
  const chevron = opts.chevron ?? div().w(16).flex_none().text_color(t.muted_foreground).child("\u2304");
  const check = opts.check_icon ?? div().w(16).flex_none().text_color(t.foreground).child("\u2713");
  let trigger = h_flex().id(`combobox-${opts.id}-trigger`).track_focus(st.trigger_focus).w(width).h(36).px(12).gap(8).items_center().flex_none().rounded_md().border_1().border_color(t.input).bg(t.background).text_sm().cursor_pointer().accessibility_label(opts.aria ?? label).child(
    div().flex_1().truncate().text_color(chosen ? t.foreground : t.muted_foreground).child(label)
  ).child(chevron);
  if (opts.disabled === true) {
    trigger = trigger.opacity(0.5);
  } else {
    trigger = trigger.hover((s) => s.border_color(t.ring)).focus((s) => s.border_color(t.ring)).on_click((_e, cx) => {
      if (Date.now() - st.pressClosedAt < 400) return;
      setOpen(!st.open, cx);
    });
  }
  const search_row = h_flex().id(`combobox-${opts.id}-search`).h(36).px(8).mb(2).items_center().gap(8).flex_none().rounded_md().border_1().border_color(t.input).bg(t.background).child(
    opts.search_icon ?? div().w(16).flex_none().text_color(t.muted_foreground).child("\u2315")
  ).child(Input.new(st.input).flex_1().h_full().text_sm().cursor_text());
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
    let row = h_flex().id(`combobox-${opts.id}-option-${it.value}`).role("list_box_option").set_position(idx + 1, filtered.length).aria_selected(selected).when(highlighted, (el) => el.aria_active_descendant()).h(ROW_H).px(8).items_center().gap(8).rounded_sm().text_sm().cursor_pointer().text_color(t.popover_foreground).when(highlighted, (el) => el.bg(t.accent).text_color(t.accent_foreground)).hover((s) => s.bg(t.accent).text_color(t.accent_foreground)).on_click((_e, cx) => choose(it.value, cx)).child(div().flex_1().truncate().child(it.label));
    if (selected) row = row.child(check);
    return row;
  });
  const empty = filtered.length === 0 ? div().id(`combobox-${opts.id}-empty`).px(8).py(6).text_sm().text_color(t.muted_foreground).child("No results found.") : null;
  const content = v_flex().id(`combobox-${opts.id}-content`).track_focus(st.list_focus).w(width).p(4).gap(4).rounded_md().border_1().border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().on_key_down((e, cx) => {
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
    Popup.new(`combobox-${opts.id}-popup`, trigger).anchor("top_left").when(opts.disabled !== true && st.open, (el) => el.content(content))
  );
}
export {
  newComboboxState,
  shadCombobox,
  tokens,
  with_alpha
};
