// src/otp-link.ts
import { Link, OtpInput } from "gpui-base";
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

// src/otp-link.ts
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
    return div().accessibility_label(opts.aria).child(e);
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
export {
  shadInputOTP,
  shadLink,
  tokens
};
