// herdr-shadcn Badge: shadcn/ui's small status label (default, secondary,
// destructive, outline). Ported from gpui-component's Tag look with
// shadcn/ui's colors, radius and spacing. Non-interactive: a styled label.

import { div } from "gpui-kit";
import type { Color } from "gpui-kit";
import { tokens } from "./tokens";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export interface BadgeOptions {
  label: string;
  variant?: BadgeVariant;
}

export function shadBadge(opts: BadgeOptions) {
  const t = tokens();
  const variant = opts.variant ?? "default";

  let bg: Color | null = null;
  let fg: Color = t.foreground;
  let border: Color | null = null;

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

  let e = div()
    .id("badge-" + opts.label)
    .flex()
    .flex_none()
    .items_center()
    .gap(4)
    .rounded_md()
    .px(10)
    .py(2)
    .text_xs()
    .font_semibold()
    .text_color(fg)
    .child(opts.label);

  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  return e;
}
