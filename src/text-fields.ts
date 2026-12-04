// herdr-shadcn text fields: Textarea, NumberInput and InputGroup —
// shadcn/ui's visual language over gpui-base's text-field frames.
//
// All three sit on retained state the mod creates once in `init`
// (TextareaState for the multi-line field, InputState for NumberInput and
// the InputGroup's editor) and owns. The frames here only draw; focus
// styling is opt-in through `focused`, because the element-level focus
// state does not reach inside an editor's own focus handle (see
// src/input.ts): a flag the mod owns is passed back on each render.
//
// Disabled fields render a STATIC lookalike (frame + the state's current
// value as plain text) instead of the editor. The runtime's editor frames
// do not honor `.disabled(true)`: a Textarea/Input/NumberInput editor keeps
// accepting focus and typing through a disabled frame (verified live — a
// disabled textarea's state changed under a pointer-only guard), and no
// pointer-events control exists to shield the editor. Not drawing the
// editor is the only honest way to block interaction, and it is also what
// shadcn's disabled fields look like: the value, dimmed, uneditable.

import { Input, NumberInput, Textarea, h_flex, v_flex } from "gpui-base";
import type { InputState, TextareaState } from "gpui-base";
import { div, svg } from "gpui-kit";
import type { Context, Element, NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

export { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Textarea — shadcn/ui textarea: border-input, rounded-md, px-3 py-2,
// text-sm, focus ring; height from the state's row count.
// ---------------------------------------------------------------------------

export interface TextareaOptions {
  /** Retained state created once in `init` via `TextareaState.new({...})`. */
  state: TextareaState;
  /** Shows this many rows (applied with `state.set_rows`); default is the
   *  row count the state was created with (the layout default is 1). */
  rows?: number;
  /** Whether the state currently holds focus (drives the focus ring). */
  focused?: boolean;
  /** shadcn's aria-invalid look: destructive border. */
  invalid?: boolean;
  disabled?: boolean;
  /** Screen-reader label. */
  aria?: string;
}

export function shadTextarea(opts: TextareaOptions): NativeElement {
  const t = tokens();
  if (opts.rows !== undefined) opts.state.set_rows(opts.rows);

  if (opts.disabled) {
    let s = div()
      .px(12)
      .py(8)
      .min_h(64)
      .rounded_md()
      .border(1)
      .border_color(opts.invalid ? t.destructive : t.input)
      .bg(t.background)
      .text_sm()
      .disabled(true)
      .opacity(0.5)
      .child(opts.state.value());
    if (opts.aria) s = s.accessibility_label(opts.aria);
    return s;
  }

  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;

  let e = Textarea.new(opts.state)
    .px(12)
    .py(8)
    .rounded_md()
    .border(1)
    .border_color(border)
    .bg(t.background)
    .text_sm();

  if (opts.aria) e = e.accessibility_label(opts.aria);

  return e
    .cursor_text()
    .hover((s) => s.border_color(opts.invalid ? t.destructive : t.ring));
}

// ---------------------------------------------------------------------------
// NumberInput — a spinbutton over an ordinary InputState. The numeric
// behavior (step/min/max) lives on the state; `on_step` REPLACES the
// built-in stepping entirely, so a handler must move the value itself.
// The step buttons are slot-replayed onto the base layer's own buttons:
// styles and children move over, but disabled/on_click there are ignored.
// ---------------------------------------------------------------------------

export interface NumberInputOptions {
  /** Retained state created once in `init` via `InputState.new({...})`. */
  state: InputState;
  /** Step/min/max applied to the state when given (state defaults: step 1,
   *  no bounds). Without an `on_step`, the frame steps and clamps itself. */
  step?: number;
  min?: number;
  max?: number;
  /** Whether the state currently holds focus (drives the focus ring). */
  focused?: boolean;
  /** shadcn's aria-invalid look: destructive border. */
  invalid?: boolean;
  disabled?: boolean;
  /** Screen-reader label. */
  aria?: string;
  /** Definite width; unset, the control sizes to its content (the frame
   *  does not expand inside a content-sized flex wrapper). */
  width?: number;
  /** svg paths for the two step buttons. `svg(path)` resolves against the
   *  app home, so a mod ships the icons under its own folder and passes
   *  `mods/<yourmod>/chevron-up.svg` style paths. Defaults follow the
   *  shipped demo mod's prefix. */
  icons?: { up: string; down: string };
  /**
   * Replaces the built-in stepping: nothing steps or clamps unless this
   * handler moves the value with `state.set_value(...)`. Both the step
   * buttons and the Up and Down keys report through it.
   */
  on_step?: (action: "increment" | "decrement", cx: Context) => void;
}

const DEFAULT_ICONS = {
  up: "mods/herdr-shadcn-demo/chevron-up.svg",
  down: "mods/herdr-shadcn-demo/chevron-down.svg",
};

export function shadNumberInput(opts: NumberInputOptions): NativeElement {
  const t = tokens();
  if (opts.step !== undefined) opts.state.set_step(opts.step);
  if (opts.min !== undefined) opts.state.set_min(opts.min);
  if (opts.max !== undefined) opts.state.set_max(opts.max);
  const icons = { ...DEFAULT_ICONS, ...opts.icons };

  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;

  if (opts.disabled) {
    let s = h_flex()
      .h(36)
      .px(12)
      .rounded_md()
      .border(1)
      .border_color(opts.invalid ? t.destructive : t.input)
      .bg(t.background)
      .text_sm()
      .items_center()
      .justify_between()
      .disabled(true)
      .opacity(0.5)
      .child(div().text_sm().child(opts.state.value()))
      .child(
        v_flex()
          .w(28)
          .items_center()
          .justify_center()
          .text_color(t.muted_foreground)
          .child(svg(icons.up).w(14).h(14))
          .child(svg(icons.down).w(14).h(14))
      );
    if (opts.width !== undefined) s = s.w(opts.width);
    if (opts.aria) s = s.accessibility_label(opts.aria);
    return s;
  }

  // The step-button slots are replayed, not rendered: give the base button
  // its size, hover and icon as children. Both stack at the right edge via
  // controls_right(), like shadcn's number field.
  const stepButton = (icon: string, label: string): Element =>
    h_flex()
      .w(28)
      .h(18)
      .items_center()
      .justify_center()
      .cursor_pointer()
      .text_color(t.muted_foreground)
      .accessibility_label(label)
      .child(svg(icon).w(14).h(14))
      .hover((s) => s.bg(t.accent).text_color(t.foreground))
      .active((s) => s.opacity(0.8));

  let e = NumberInput.new(opts.state)
    .h(36)
    .px(12)
    .rounded_md()
    .border(1)
    .border_color(border)
    .bg(t.background)
    .text_sm()
    .controls_right()
    .increment_button(stepButton(icons.up, "Increment"))
    .decrement_button(stepButton(icons.down, "Decrement"));

  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.on_step) e = e.on_step(opts.on_step);
  if (opts.width !== undefined) e = e.w(opts.width);

  // Note: state styles (.hover/.active) on a NumberInput are ignored by the
  // runtime (it logs a warning) — the frame border cannot react to hover;
  // the step buttons carry their own hover. Focus drives the border through
  // the `focused` flag like every text field here.
  return e.cursor_text();
}

// ---------------------------------------------------------------------------
// InputGroup — shadcn/ui input-group: one shared border (h-9, rounded-md,
// border-input) holding a borderless editor plus text/icon addons, like
// shadcn's "$ … .00" field. Addons are strings (muted text) or arbitrary
// elements (icons, buttons the caller styles).
// ---------------------------------------------------------------------------

export interface InputGroupOptions {
  /** Retained single-line state created once in `init`. (The group's editor
   *  is `Input.new`, which takes an InputState; a multi-line group would
   *  need the frame to accept a TextareaState, which it does not.) */
  state: InputState;
  /** Addons before the editor: strings become muted text addons; elements
   *  are placed as given (style them yourself). */
  start?: (string | Element)[];
  /** Addons after the editor. */
  end?: (string | Element)[];
  /** Whether the state currently holds focus (drives the group's ring). */
  focused?: boolean;
  /** shadcn's aria-invalid look: destructive border. */
  invalid?: boolean;
  disabled?: boolean;
  /** Screen-reader label for the group. */
  aria?: string;
  /** Definite width; unset, the group fills its container. */
  width?: number;
}

/** shadcn's InputGroupText: muted-foreground text addon. */
export function shadInputGroupText(text: string, side: "start" | "end" = "start"): NativeElement {
  const t = tokens();
  return div()
    .text_sm()
    .text_color(t.muted_foreground)
    .when(side === "start", (el) => el.pl(12).pr(4))
    .when(side === "end", (el) => el.pl(4).pr(12))
    .child(text);
}

export function shadInputGroup(opts: InputGroupOptions): NativeElement {
  const t = tokens();
  const border = opts.invalid ? t.destructive : opts.focused ? t.ring : t.input;

  let g = h_flex()
    .h(36)
    .items_center()
    .rounded_md()
    .border(1)
    .border_color(border)
    .bg(t.background)
    .role("group");
  if (opts.width !== undefined) g = g.w(opts.width);
  if (opts.aria) g = g.accessibility_label(opts.aria);

  for (const a of opts.start ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "start") : a);
  }

  if (opts.disabled) {
    // Static lookalike: the value as plain text, nothing to interact with.
    g = g
      .disabled(true)
      .opacity(0.5)
      .child(
        div()
          .text_sm()
          .px(opts.start ? 8 : 12)
          .pr(opts.end ? 8 : 12)
          .child(opts.state.value())
      );
  } else {
    // The editor carries no border of its own — the group frame is the only
    // border — and pads less on the side an addon sits on (shadcn's pl-2).
    g = g
      .cursor_text()
      .hover((s) => s.border_color(opts.invalid ? t.destructive : t.ring))
      .child(
        Input.new(opts.state)
          .h(36)
          .px(opts.start ? 8 : 12)
          .pr(opts.end ? 8 : 12)
          .text_sm()
      );
  }

  for (const a of opts.end ?? []) {
    g = g.child(typeof a === "string" ? shadInputGroupText(a, "end") : a);
  }

  return g;
}
