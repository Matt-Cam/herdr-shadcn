// herdr-shadcn Button: shadcn/ui's visual language on gpui-base's headless
// Button primitive (activation, focus, disabled, selected state).
//
// Ported from longbridge/gpui-component's Button (variants, sizes, hover
// dimming, pressed dimming, disabled at half opacity) with shadcn/ui's
// colors, radii and spacing.

import { Button } from "gpui-base";
import type { Color, Element, NativeElement } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

export type ButtonVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";
export type ButtonSize = "sm" | "default" | "lg" | "icon";

export interface ButtonOptions {
  /** Component id, required by gpui-base (one per button). */
  id: string | number;
  /** Text label; use `child` for arbitrary content (icons, spinners). */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
  /** Hover note, in Herdr's own tooltip style. */
  tooltip?: string;
}

const HEIGHT: Record<ButtonSize, number> = { sm: 32, default: 36, lg: 40, icon: 36 };
const PAD_X: Record<ButtonSize, number> = { sm: 12, default: 16, lg: 16, icon: 0 };

export function shadButton(opts: ButtonOptions): NativeElement {
  const variant = opts.variant ?? "default";
  const size = opts.size ?? "default";
  const t = tokens();

  const el = Button.new(opts.id).disabled(opts.disabled === true);

  let bg: Color | null = null;
  let fg: Color = t.foreground;
  let bgHover: Color | null = null;
  let fgHover: Color | null = null;
  let border: Color | null = null;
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

  let e = el
    .h(HEIGHT[size])
    .px(PAD_X[size])
    .gap(size === "icon" ? 0 : 8)
    .items_center()
    .justify_center()
    .rounded_md()
    .text_sm()
    .font_medium()
    .text_color(fg);

  if (size === "icon") e = e.w(HEIGHT[size]);
  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  if (underline) e = e.underline();
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  e = e.child(opts.child ?? opts.label ?? "");

  if (!opts.disabled) {
    e = e.cursor_pointer();
    const applyHover = (s: NativeElement): NativeElement => {
      let h = s;
      if (bgHover !== null) h = h.bg(bgHover);
      if (fgHover !== null) h = h.text_color(fgHover);
      return h;
    };
    e = e
      .hover((s) => applyHover(s))
      .active((s) => s.opacity(0.8))
      .focus((s) => s.border_color(t.ring).border(1));
  } else {
    e = e.opacity(0.5);
  }

  return e;
}
