// src/accordion.ts
import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionPanel
} from "gpui-base";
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

// src/accordion.ts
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
  const label = opts.child ?? div().id(`acc-trigger-${opts.id}-label`).child(opts.label ?? "");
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
export {
  shadAccordion,
  shadAccordionContent,
  shadAccordionItem,
  shadAccordionTrigger,
  tokens,
  with_alpha
};
