// src/text-fields.ts
import { Input, NumberInput, Textarea, h_flex, v_flex } from "gpui-base";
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

// src/text-fields.ts
function shadTextarea(opts) {
  const t = tokens();
  if (opts.rows !== void 0) opts.state.set_rows(opts.rows);
  if (opts.disabled) {
    let s = div().px(12).py(8).min_h(64).rounded_md().border(1).border_color(opts.invalid ? t.destructive : t.input).bg(t.background).text_sm().disabled(true).opacity(0.5).child(opts.state.value());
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
    let s = h_flex().h(36).px(12).rounded_md().border(1).border_color(opts.invalid ? t.destructive : t.input).bg(t.background).text_sm().items_center().justify_between().disabled(true).opacity(0.5).child(div().text_sm().child(opts.state.value())).child(
      v_flex().w(28).items_center().justify_center().text_color(t.muted_foreground).child(svg(icons.up).w(14).h(14)).child(svg(icons.down).w(14).h(14))
    );
    if (opts.width !== void 0) s = s.w(opts.width);
    if (opts.aria) s = s.accessibility_label(opts.aria);
    return s;
  }
  const stepButton = (icon, label) => h_flex().w(28).h(18).items_center().justify_center().cursor_pointer().text_color(t.muted_foreground).accessibility_label(label).child(svg(icon).w(14).h(14)).hover((s) => s.bg(t.accent).text_color(t.foreground)).active((s) => s.opacity(0.8));
  let e = NumberInput.new(opts.state).h(36).px(12).rounded_md().border(1).border_color(border).bg(t.background).text_sm().controls_right().increment_button(stepButton(icons.up, "Increment")).decrement_button(stepButton(icons.down, "Decrement"));
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.on_step) e = e.on_step(opts.on_step);
  if (opts.width !== void 0) e = e.w(opts.width);
  return e.cursor_text();
}
function shadInputGroupText(text, side = "start") {
  const t = tokens();
  return div().text_sm().text_color(t.muted_foreground).when(side === "start", (el) => el.pl(12).pr(4)).when(side === "end", (el) => el.pl(4).pr(12)).child(text);
}
function shadInputGroup(opts) {
  const t = tokens();
  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;
  let g = h_flex().h(36).items_center().rounded_md().border(1).border_color(border).bg(t.background).role("group");
  if (opts.width !== void 0) g = g.w(opts.width);
  if (opts.aria) g = g.accessibility_label(opts.aria);
  for (const a of opts.start ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "start") : a);
  }
  if (opts.disabled) {
    g = g.disabled(true).opacity(0.5).child(
      div().text_sm().px(opts.start ? 8 : 12).pr(opts.end ? 8 : 12).child(opts.state.value())
    );
  } else {
    g = g.cursor_text().hover((s) => s.border_color(opts.invalid ? t.destructive : t.ring)).child(
      Input.new(opts.state).h(36).px(opts.start ? 8 : 12).pr(opts.end ? 8 : 12).text_sm()
    );
  }
  for (const a of opts.end ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "end") : a);
  }
  return g;
}
export {
  shadInputGroup,
  shadInputGroupText,
  shadNumberInput,
  shadTextarea,
  tokens,
  with_alpha
};
