// herdr-shadcn Input: shadcn/ui's single-line text field around gpui-base's
// Input frame + retained InputState. The mod creates the state in `init`
// (never in render) and owns the value; this factory draws the frame.
//
// The element-level focus style state does not reach inside an Input's own
// editor handle, so the focus ring is opt-in: track focus with the state's
// own on("focus"/"blur") events and pass `focused` on the next render.

import { Input } from "gpui-base";
import type { InputState } from "gpui-base";
import type { NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

export interface InputOptions {
  /** Retained state created once in `init` via `InputState.new({...})`. */
  state: InputState;
  /** Whether the state currently holds focus (drives the focus ring). */
  focused?: boolean;
  disabled?: boolean;
  /** Screen-reader label (the placeholder doubles as one on real screens). */
  aria?: string;
}

export function shadInput(opts: InputOptions): NativeElement {
  const t = tokens();
  let e = Input.new(opts.state)
    .h(36)
    .px(12)
    .rounded_md()
    .border(1)
    .border_color(opts.focused ? t.ring : t.input)
    .bg(t.background)
    .text_sm();

  if (opts.aria) e = e.accessibility_label(opts.aria);

  if (!opts.disabled) {
    e = e
      .cursor_text()
      .hover((s) => s.border_color(t.ring));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}
