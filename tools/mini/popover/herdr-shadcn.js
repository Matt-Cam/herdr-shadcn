// src/popover.ts
import { Popover, HoverCard, Collapsible, Button } from "gpui-base";
import { div } from "gpui-kit";
import { v_flex } from "gpui-base";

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

// src/popover.ts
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
  return v_flex().id(opts.id ?? "popover-content").w(opts.width ?? 288).gap(opts.gap ?? 8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).p(16).shadow_md().children(opts.children);
}
function shadPopoverHeader(id) {
  return v_flex().id(id ?? "popover-header").gap(4).flex_none().text_sm();
}
function shadPopoverTitle(text) {
  const t = tokens();
  return div().id("popover-title").text_sm().font_medium().text_color(t.popover_foreground).child(text);
}
function shadPopoverDescription(text) {
  const t = tokens();
  return div().id("popover-description").text_sm().text_color(t.muted_foreground).child(text);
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
  return v_flex().id(opts.id ?? "hover-card-content").w(opts.width ?? 256).gap(opts.gap ?? 8).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).p(16).shadow_md().children(opts.children);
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
  const el = Button.new(opts.id).disabled(opts.disabled === true);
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
export {
  shadCollapsible,
  shadCollapsibleTrigger,
  shadHoverCard,
  shadHoverCardContent,
  shadPopover,
  shadPopoverContent,
  shadPopoverDescription,
  shadPopoverHeader,
  shadPopoverTitle,
  tokens,
  with_alpha
};
