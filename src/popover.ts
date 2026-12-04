// herdr-shadcn Popover / HoverCard / Collapsible: shadcn/ui's anchored
// surfaces and disclosure gate on gpui-base's headless primitives.
//
// The primitives own the mechanics only: Popover owns the press, anchoring
// and dismissal (outside press, Escape) and is controlled like a Checkbox —
// read `open` in from your state, write it back from `onOpenChange`;
// HoverCard owns its own open state (nothing to control, only delays);
// Collapsible is a pure render gate — open state and the toggle control are
// the mod's (shadcn's is uncontrolled; we keep it controlled and document
// it, which is the honest mapping onto the primitive).
//
// Styling is ours: the trigger and the content are plain elements the mod
// builds. shadPopoverContent/shadHoverCardContent draw the shadcn surface
// (rounded-md border, bg-popover, p-4, shadow-md); the trigger is usually
// the app's own Button.

import { Popover, HoverCard, Collapsible, Button } from "gpui-base";
import type { Anchor, Color, Context, Element, MouseButton, NativeElement } from "gpui-kit";
import { div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { tokens, with_alpha } from "./tokens";

export { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Popover

export interface PopoverOptions {
  /** Component id, required by gpui-base (one per popover). */
  id: string | number;
  /** The element shown while the surface is closed; pressing it opens it. */
  trigger: Element;
  /** The surface contents, built with shadPopoverContent. */
  content: Element;
  /** Controlled open state. Passing it at all makes the popover controlled. */
  open?: boolean;
  /** Initial open state for uncontrolled use (ignored once controlled). */
  defaultOpen?: boolean;
  /** `handler(open, cx)` on trigger press, outside press or Escape. */
  onOpenChange?: (open: boolean, cx: Context) => void;
  /** Which corner of the surface is pinned to the trigger. Default top_left. */
  anchor?: Anchor;
  /** Whether pressing outside closes it. Default true. */
  overlayClosable?: boolean;
  /** Which pointer button opens it. Default "left". */
  mouseButton?: MouseButton;
}

export function shadPopover(opts: PopoverOptions): NativeElement {
  let e = Popover.new(opts.id).trigger(opts.trigger).content(opts.content);
  if (opts.open !== undefined) e = e.open(opts.open);
  if (opts.defaultOpen !== undefined) e = e.default_open(opts.defaultOpen);
  if (opts.anchor !== undefined) e = e.anchor(opts.anchor);
  if (opts.overlayClosable !== undefined) e = e.overlay_closable(opts.overlayClosable);
  if (opts.mouseButton !== undefined) e = e.mouse_button(opts.mouseButton);
  if (opts.onOpenChange) e = e.on_open_change(opts.onOpenChange);
  return e;
}

export interface PopoverContentOptions {
  id?: string;
  /** Surface width in px. Default 288 (shadcn w-72). */
  width?: number;
  /** Stack gap in px. shadcn has none (children carry their own margins);
   *  8 is the convenient default — pass 0 for exact fidelity. */
  gap?: number;
  children: (Element | string)[];
}

export function shadPopoverContent(opts: PopoverContentOptions): NativeElement {
  const t = tokens();
  return v_flex()
    .id(opts.id ?? "popover-content")
    .w(opts.width ?? 288)
    .gap(opts.gap ?? 8)
    .rounded_md()
    .border(1)
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .p(16)
    .shadow_md()
    .children(opts.children);
}

/** shadcn PopoverHeader: `flex flex-col gap-1 text-sm`. */
export function shadPopoverHeader(id?: string): NativeElement {
  return v_flex().id(id ?? "popover-header").gap(4).flex_none().text_sm();
}

/** shadcn PopoverTitle: `font-medium`, inherits the header's text-sm. */
export function shadPopoverTitle(text: string): NativeElement {
  const t = tokens();
  return div()
    .id("popover-title")
    .text_sm()
    .font_medium()
    .text_color(t.popover_foreground)
    .child(text);
}

/** shadcn PopoverDescription: `text-muted-foreground`. */
export function shadPopoverDescription(text: string): NativeElement {
  const t = tokens();
  return div()
    .id("popover-description")
    .text_sm()
    .text_color(t.muted_foreground)
    .child(text);
}

// ---------------------------------------------------------------------------
// HoverCard

export interface HoverCardOptions {
  /** Component id, required by gpui-base (one per hover card). */
  id: string | number;
  /** The element to rest the pointer on. */
  trigger: Element;
  /** The card contents, built with shadHoverCardContent. */
  content: Element;
  /** Which corner of the card is pinned to the trigger. Default top_center. */
  anchor?: Anchor;
  /** Pointer rest before the card appears, in ms. Default 700 (shadcn). */
  openDelay?: number;
  /** Wait after the pointer leaves trigger+card, in ms. Default 300. */
  closeDelay?: number;
}

export function shadHoverCard(opts: HoverCardOptions): NativeElement {
  let e = HoverCard.new(opts.id).trigger(opts.trigger).content(opts.content);
  if (opts.anchor !== undefined) e = e.anchor(opts.anchor);
  // shadcn's own defaults (700/300), not base's 600.
  if (opts.openDelay !== undefined) e = e.open_delay(opts.openDelay);
  if (opts.closeDelay !== undefined) e = e.close_delay(opts.closeDelay);
  return e;
}

export interface HoverCardContentOptions {
  id?: string;
  /** Card width in px. Default 256 (shadcn w-64). */
  width?: number;
  /** Stack gap in px; 8 by default, 0 for shadcn's exact no-gap block stack. */
  gap?: number;
  children: (Element | string)[];
}

export function shadHoverCardContent(opts: HoverCardContentOptions): NativeElement {
  const t = tokens();
  return v_flex()
    .id(opts.id ?? "hover-card-content")
    .w(opts.width ?? 256)
    .gap(opts.gap ?? 8)
    .rounded_md()
    .border(1)
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .p(16)
    .shadow_md()
    .children(opts.children);
}

// ---------------------------------------------------------------------------
// Collapsible

export interface CollapsibleOptions {
  id?: string;
  /** Whether the content slot renders. The mod owns this state. */
  open: boolean;
  /** Rendered only while `open` is true (shadcn CollapsibleContent). */
  content: Element;
  /** Always-rendered children (the header row and any first rows). */
  children?: (Element | string)[];
}

/** The gate. Render gating is all the primitive contributes; the open state,
 *  the toggle control (shadCollapsibleTrigger) and any transition are the
 *  mod's own, exactly as shadcn's demo composes them. */
export function shadCollapsible(opts: CollapsibleOptions): NativeElement {
  let e = Collapsible.new().open(opts.open).content(opts.content);
  if (opts.id) e = e.id(opts.id);
  if (opts.children) e = e.children(opts.children);
  return e;
}

export type CollapsibleTriggerVariant = "secondary" | "ghost" | "outline";
export type CollapsibleTriggerSize = "sm" | "default";

export interface CollapsibleTriggerOptions {
  /** Component id, required by gpui-base (one per trigger). */
  id: string | number;
  /** Text label; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  /** The mod's current open state, for the chevron direction. */
  open: boolean;
  /** `handler(nextOpen, cx)` — store it, `cx.notify()`, done. */
  onToggle: (open: boolean, cx: Context) => void;
  /** Button style. shadcn's docs demo uses secondary. Default secondary. */
  variant?: CollapsibleTriggerVariant;
  /** Default "default" (36px); "sm" is 32px, the docs demo's size. */
  size?: CollapsibleTriggerSize;
  /** Icon shown while open (chevron pointing down). */
  chevronDown?: Element;
  /** Icon shown while closed (chevron pointing right). */
  chevronRight?: Element;
  disabled?: boolean;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

const CT_HEIGHT: Record<CollapsibleTriggerSize, number> = { sm: 32, default: 36 };
const CT_PAD_X: Record<CollapsibleTriggerSize, number> = { sm: 12, default: 16 };

/** The toggle control: an activated, focused, disabled-capable Button the
 *  mod wires to its own open state. Chevron rotation does not exist in the
 *  runtime, so the chevron swaps between two icon elements instead. */
export function shadCollapsibleTrigger(opts: CollapsibleTriggerOptions): NativeElement {
  const variant = opts.variant ?? "secondary";
  const size = opts.size ?? "default";
  const t = tokens();

  const el = Button.new(opts.id).disabled(opts.disabled === true);

  let bg: Color | null = t.secondary;
  let fg: Color = t.secondary_foreground;
  let border: Color | null = null;
  let bgHover: Color | null = with_alpha(t.secondary, 0.8);
  let fgHover: Color | null = null;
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
  const hasLabel = opts.child !== undefined || opts.label !== undefined;

  let e = el
    .h(CT_HEIGHT[size])
    .px(CT_PAD_X[size])
    .gap(8)
    .items_center()
    .justify_center()
    .rounded_md()
    .text_sm()
    .font_medium()
    .text_color(fg);

  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);

  const kids: (Element | string)[] = [];
  if (opts.child !== undefined) kids.push(opts.child);
  else if (opts.label !== undefined) kids.push(opts.label);
  if (chevron !== null) kids.push(chevron);
  e = e.children(kids);

  if (!opts.disabled) {
    e = e
      .cursor_pointer()
      .hover((s) => {
        let h = s;
        if (bgHover !== null) h = h.bg(bgHover);
        if (fgHover !== null) h = h.text_color(fgHover);
        return h;
      })
      .active((s) => s.opacity(0.8))
      .focus((s) => s.border_color(t.ring).border(1))
      .on_click((_e, hcx) => opts.onToggle(!opts.open, hcx));
  } else {
    e = e.opacity(0.5);
  }

  return e;
}
