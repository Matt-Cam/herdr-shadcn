// herdr-shadcn: shadcn/ui color tokens resolved from the active Herdr theme.
//
// Every component reads its colors through `tokens()` at render time, so
// light and dark themes both hold and nothing is hardcoded. A Herdr theme
// that defines the shadcn names directly (as the themes/ files here do)
// is used as-is; under any stock Herdr theme (graphite, ink, moss, paper)
// each name falls back to the closest Herdr token so the components stay
// legible everywhere.

import { theme } from "herdr";
import type { Color } from "gpui-kit";

export interface ShadcnTokens {
  background: Color;
  foreground: Color;
  card: Color;
  card_foreground: Color;
  popover: Color;
  popover_foreground: Color;
  primary: Color;
  primary_foreground: Color;
  secondary: Color;
  secondary_foreground: Color;
  muted: Color;
  muted_foreground: Color;
  accent: Color;
  accent_foreground: Color;
  destructive: Color;
  destructive_foreground: Color;
  border: Color;
  input: Color;
  ring: Color;
}

export function tokens(): ShadcnTokens {
  const t = theme() as Record<string, Color>;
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
    ring: t.ring,
  };
}

// shadcn writes `bg-primary/90`; the runtime paints `#rrggbbaa`, so an
// alpha is appended and the renderer composites it over the real backdrop.
export function with_alpha(color: string, alpha: number): Color {
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");
  return (color.length === 9 ? color.slice(0, 7) : color) + a as Color;
}
