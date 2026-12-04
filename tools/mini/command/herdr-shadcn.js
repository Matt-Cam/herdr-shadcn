// src/command.ts
import { Input, InputState, h_flex, v_flex } from "gpui-base";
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

// src/command.ts
function newCommandState(cx, options = {}) {
  return {
    input: InputState.new({ placeholder: options.placeholder ?? "Type a command..." }),
    focus: cx.focus_handle(),
    highlight: 0,
    scroll: 0
  };
}
var ROW_H = 32;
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
  const search = h_flex().id(`command-${opts.id}-search`).h(36).px(8).items_center().gap(8).flex_none().border_b_1().border_color(t.border).child(
    opts.search_icon ?? div().w(16).flex_none().text_color(t.muted_foreground).child("\u2315")
  ).child(Input.new(st.input).flex_1().h_full().text_sm().cursor_text());
  const list_children = [];
  let prev_group = null;
  for (let i = 0; i < max_rows && start + i < filtered.length; i++) {
    const idx = start + i;
    const it = filtered[idx];
    if (it.group !== void 0 && it.group !== prev_group) {
      list_children.push(
        div().id(`command-${opts.id}-group-${it.group}`).px(8).py(6).text_xs().font_medium().text_color(t.muted_foreground).child(it.group)
      );
    }
    prev_group = it.group;
    const highlighted = idx === st.highlight;
    const disabled = it.disabled === true;
    let row = h_flex().id(`command-${opts.id}-item-${it.value}`).role("list_box_option").set_position(idx + 1, filtered.length).when(highlighted, (el) => el.aria_active_descendant()).h(ROW_H).px(8).items_center().gap(8).rounded_sm().text_sm().child(
      it.icon ?? div().w(16).flex_none().child("")
    ).child(div().flex_1().truncate().child(it.label));
    if (it.shortcut !== void 0) {
      row = row.child(
        div().ml_auto().text_xs().text_color(t.muted_foreground).child(it.shortcut)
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
      div().id(`command-${opts.id}-empty`).py(24).text_sm().text_color(t.muted_foreground).child(opts.empty_text ?? "No results found.")
    );
  }
  return v_flex().id(`command-${opts.id}`).track_focus(st.focus).w(width).flex_none().rounded_md().border_1().border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_sm().overflow_hidden().accessibility_label(opts.aria ?? "Command palette").on_key_down((e, cx) => {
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
    v_flex().id(`command-${opts.id}-list`).p(4).children(list_children)
  );
}
export {
  newCommandState,
  shadCommand,
  tokens,
  with_alpha
};
