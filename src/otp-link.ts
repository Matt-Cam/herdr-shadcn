// herdr-shadcn InputOTP + Link: shadcn/ui's visual language on gpui-base's
// OtpInput (cells drawn by the shell, styled by us) and Link (external
// HTTP(S) target opened through the system browser).
//
// InputOTP: shadcn shows one bordered 36px cell per digit with the active
// cell ringed and a 1px blinking caret. The primitive draws the cells from
// the state every frame, so this factory only styles via the three templates
// (`cell_style` / `cell_active_style` / `caret_style`) — it never describes
// a cell, which would freeze it into the last render.
// The templates apply to every cell alike, so shadcn's joined-box look
// (border-l only on the first cell, rounded corners only on the outer ends)
// is not expressible; each cell gets its own full border and rounded_md.
// Grouping ("123 456") is not offered by the primitive either — see the
// skipped-features notes in reports/otp-link.md.
//
// Link: shadcn's typography link — `text-primary underline-offset-4
// hover:underline` — on the headless base Link, which owns the activation
// (open `href` in the system browser) and the focus/disabled/selected state.

import { Link, OtpInput } from "gpui-base";
import type { OtpState } from "gpui-base";
import { div } from "gpui-kit";
import type { Element, NativeElement } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

// Re-exported so a group bundle built from this file alone still carries the
// theme tokens for the demo mod (the index bundle exports them anyway).
export { tokens } from "./tokens";

export interface InputOTPOptions {
  /** Retained state created once in `init` via `OtpState.new(length, {...})`. */
  state: OtpState;
  /** Cell size in px (shadcn: h-9 w-9). */
  cellSize?: number;
  /** Gap between cells in px (shadcn: gap-2). */
  gap?: number;
  disabled?: boolean;
  /** Validation state: destructive cell borders instead of the ring. */
  invalid?: boolean;
  /** Screen-reader label for the whole code. */
  aria?: string;
}

export function shadInputOTP(opts: InputOTPOptions): NativeElement {
  const t = tokens();
  const size = opts.cellSize ?? 36;
  const invalid = opts.invalid === true;

  // shadcn's slot: border-input, dark:bg-input/30. `t.input` is the border
  // color; at 30% over the page it doubles as the cell fill in both themes.
  const edge = invalid ? t.destructive : t.input;

  let e = OtpInput.new(opts.state)
    .flex()
    .gap(opts.gap ?? 8)
    .cell_style((cell) =>
      cell
        .size(size)
        .flex()
        .items_center()
        .justify_center()
        .border(1)
        .border_color(edge)
        .rounded_md()
        .bg(with_alpha(t.input, 0.3))
        .text_sm()
        .text_color(t.foreground),
    )
    // The one cell the next digit lands in: shadcn rings it
    // (data-active: border-ring). Layered over cell_style, not replacing it.
    .cell_active_style((cell) => cell.border_color(invalid ? t.destructive : t.ring))
    // shadcn's caret: h-4 w-px bg-foreground, blinking on a native timer
    // the script never sees (no event for the blink). Note: not observable
    // in the Xvfb lane — see reports/otp-link.md.
    .caret_style((caret) => caret.w(1).h(16).bg(t.foreground));

  if (opts.disabled) {
    // shadcn dims the disabled input to half opacity and blocks the keyboard.
    e = e.disabled(true).opacity(0.5);
  }

  if (opts.aria) {
    // base's OtpInput has no accessibility_label builder (the call would be
    // dropped with a warning), so the label rides on a wrapping div — also
    // the a11y-correct place for a group of cells.
    return div().accessibility_label(opts.aria).child(e);
  }

  return e;
}

export interface LinkOptions {
  /** Component id, required by gpui-base (one per link). */
  id: string | number;
  /** Absolute http(s) target opened in the system browser on activation. */
  href: string;
  /** Text label; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  disabled?: boolean;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

export function shadLink(opts: LinkOptions): NativeElement {
  const t = tokens();

  // No text size set: shadcn's link inherits the surrounding text size.
  let e = Link.new(opts.id)
    .href(opts.href)
    .text_color(t.primary)
    .child(opts.child ?? opts.label ?? "");

  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);

  if (!opts.disabled) {
    // shadcn: hover:underline (underline-offset-4 is not expressible — see
    // the report).
    e = e.cursor_pointer().hover((s) => s.underline());
  } else {
    e = e.disabled(true).opacity(0.5);
  }

  return e;
}
