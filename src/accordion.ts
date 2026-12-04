// herdr-shadcn Accordion: shadcn/ui's vertical disclosure list on gpui-base's
// headless Accordion primitives (group landmark, item, header, trigger,
// panel). The primitives announce the group/heading/expanded-state tree but
// draw nothing — this file adds shadcn's borders, spacing, typography and
// chevron placement. Open state is controlled: the mod stores it and passes
// it back in, exactly like gpui-base's Tabs/Tab.

import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionPanel,
} from "gpui-base";
import type { Context, Element, NativeElement } from "gpui-kit";
import { div } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

// Re-exported so a mini-demo bundling only this file can read the palette.
export { tokens, with_alpha } from "./tokens";

/** `cx` passed to event handlers; never retain one past the handler. */
export type HandlerCx = Context;

export interface AccordionOptions {
  /** Component id (one per accordion group). */
  id: string | number;
  /** The accordion's items, built with `shadAccordionItem`. */
  children: Element[];
}

/** The group root: a plain column of items (shadcn's has no own styling). */
export function shadAccordion(opts: AccordionOptions): NativeElement {
  return Accordion.new(opts.id)
    .flex()
    .flex_col()
    .children(opts.children);
}

export interface AccordionItemOptions {
  /** Whether this item is open — the panel renders only while true. */
  open: boolean;
  /** The item's trigger, built with `shadAccordionTrigger`. */
  trigger: NativeElement;
  /** The item's panel, built with `shadAccordionContent`. */
  content: NativeElement;
  /** Blocks the trigger underneath (shadcn disabled:opacity-50). */
  disabled?: boolean;
  /** Screen-reader heading level (default 3). Announces; sizes nothing. */
  level?: number;
  /** True for the final item: drops its bottom border (last:border-b-0). */
  last?: boolean;
}

// The d.ts types AccordionHeader as a construct signature, but the runtime
// (like every other component here) exposes a `new` property; the docs'
// own example calls `.new`.
const AccordionHeaderCtor = AccordionHeader as unknown as {
  new: (trigger: Element) => Element;
};

/** One item: trigger wrapped in its heading, panel in the revealed region. */
export function shadAccordionItem(opts: AccordionItemOptions): NativeElement {
  const t = tokens();
  const item = AccordionItem.new()
    .flex()
    .flex_col()
    .when(opts.last !== true, (el) => el.border_b(1).border_color(t.border))
    .open(opts.open)
    .disabled(opts.disabled === true)
    .header(AccordionHeaderCtor.new(opts.trigger).aria_level(opts.level ?? 3))
    .panel(opts.content);
  return item;
}

export interface AccordionTriggerOptions {
  /** Component id (one per trigger button). */
  id: string | number;
  /** Text label; use `child` for arbitrary label content. */
  label?: string;
  /** Arbitrary label content instead of (not beside) the label. */
  child?: Element;
  /** Whether the owning item is open — picks the open-state chevron. */
  open: boolean;
  /**
   * Called with the item's NEW open state when the trigger is pressed
   * (gpui-base reports it; without a handler nothing can open). Store the
   * value and `cx.notify()`. The single/multiple-open policy is the mod's:
   * close siblings here for single-type accordions.
   */
  onToggle: (open: boolean, cx: HandlerCx) => void;
  /** Chevron element shown while shut (e.g. `svg("mods/<mod>/chevron-down.svg")`). */
  icon?: Element;
  /** Chevron shown while open; defaults to `icon` (shadcn rotates 180°). */
  iconOpen?: Element;
  /** Dimmed styling; the owning item blocks the interaction regardless. */
  disabled?: boolean;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

/** The disclosure button: label left, chevron right, underline on hover. */
export function shadAccordionTrigger(opts: AccordionTriggerOptions): NativeElement {
  const t = tokens();
  const chevron = opts.open ? (opts.iconOpen ?? opts.icon) : opts.icon;
  const dim = opts.disabled === true;

  let e = AccordionTrigger.new(opts.id)
    .flex()
    .flex_row()
    .flex_1()
    .items_start()
    .justify_between()
    .gap(16)
    .py(16)
    .rounded_md()
    .text_left()
    .text_sm()
    .font_medium()
    .text_color(t.foreground);

  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label!);
  }
  // The shell rebuilds the trigger from its description, so state styles
  // (hover/active) and even element opacity chained on it are ignored — and
  // opacity on the label/chevron children is ignored too. The hover
  // underline lives on the label element; the disabled dim is painted as a
  // 50%-alpha text color (with_alpha) on the label and chevron instead.
  const label = opts.child ?? div().id(`acc-trigger-${opts.id}-label`).child(opts.label ?? "");
  e = e.child(
    label
      .when(!dim, (el) => el.hover((s) => s.underline()))
      .when(dim, (el) => el.text_color(with_alpha(t.foreground, 0.5))),
  );
  if (chevron) {
    e = e.child(dim ? chevron.text_color(with_alpha(t.muted_foreground, 0.5)) : chevron);
  }
  e = e.on_change((open, hcx) => opts.onToggle(open, hcx));

  if (!dim) e = e.cursor_pointer();
  return e;
}

export interface AccordionContentOptions {
  /** The panel's contents (text or element). */
  child: Element | string;
  /** Panel stays mounted while shut, keeping scroll/caret state. */
  keepMounted?: boolean;
}

/** The revealed region; out of the tree entirely while its item is shut. */
export function shadAccordionContent(opts: AccordionContentOptions): NativeElement {
  return AccordionPanel.new()
    .keep_mounted(opts.keepMounted === true)
    .pb(16)
    .text_sm()
    .child(opts.child);
}
