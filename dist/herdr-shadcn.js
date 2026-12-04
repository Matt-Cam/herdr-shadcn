// src/button.ts
import { Button } from "gpui-base";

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
export {
  shadBadge as Badge,
  shadButton as Button,
  shadCard as Card,
  shadCardContent as CardContent,
  shadCardDescription as CardDescription,
  shadCardFooter as CardFooter,
  shadCardHeader as CardHeader,
  shadCardTitle as CardTitle,
  shadInput as Input,
  shadTabs as Tabs,
  tokens,
  with_alpha
};
