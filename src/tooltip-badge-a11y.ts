// herdr-shadcn Tooltip: shadcn/ui's tooltip on Herdr's own `.tooltip(text)`
// element method.
//
// The runtime already ships the whole mechanism: `.tooltip(label)` chained
// on an element shows the shell's own label — theme surface, border, radius
// and spacing, nothing of ours — after half a second of pointer rest,
// placed against the element and flipped and clamped to stay inside the
// window. That is what this factory exposes. The runtime takes a string,
// not an element, and offers no align, offset, side or delay; none is
// invented here (see reports/tooltip-badge-a11y.md for the gaps vs shadcn).
//
// One runtime rule shapes the API. `tooltip` is wired only on a plain
// `div`, `h_flex` or `v_flex` and on a `Button`; on any other component the
// call is accepted, the shell logs "`tooltip` is not wired on a …" and the
// label never shows. Elements expose no kind marker a script can read
// (verified live — every factory's object has the identical shape, own key
// `__id` and the same prototype; see the report's sweep), so a helper
// cannot tell which it was handed. shadTooltip therefore WRAPS by default:
// the given element goes inside a plain div that carries the hover, and
// the wrapped element is unchanged — its own press, toggle and styling all
// still work; only the hit region that shows the label is the wrapper.
// When the caller knows the element is a wired kind (a Button or a plain
// div/h_flex/v_flex) it can pass `direct: true` to chain the label on the
// element itself and skip the extra div.

import { div } from "gpui-kit";
import type { NativeElement } from "gpui-kit";

// Re-exported so the mini-demo bundle (which imports only this file) stays
// self-contained; drop these when index.ts exports them.
export { tokens, with_alpha } from "./tokens";

export interface TooltipOptions {
  /** The element to hang the tooltip on. Consumed: build it for this call. */
  child: NativeElement;
  /** The label, shown after half a second of pointer rest. A string — the
   *  shell's tooltip layer rebuilds from a string and takes no element. */
  text: string;
  /** Chain the label on `child` itself instead of wrapping it. Only honest
   *  when `child` is a plain `div`, `h_flex` or `v_flex`, or a `Button` —
   *  the kinds the shell wires `tooltip` on. On anything else the label
   *  never shows (the shell logs a warning), which is why wrapping is the
   *  default. */
  direct?: boolean;
  /** Screen-reader label for the element that carries the hover. A tooltip
   *  is for the pointer only — the shell never announces it — so name the
   *  element itself when its own content doesn't say what it does. Applied
   *  only when passed; an element's own label is never overwritten. */
  aria?: string;
}

/**
 * shadcn/ui's Tooltip: `child` is the trigger, `text` the content, and the
 * shell does the rest. By default the trigger sits inside a plain div that
 * carries the hover (correct for every kind); with `direct: true` the label
 * is chained on the trigger itself, which only shows for a plain div,
 * h_flex or v_flex, or a Button.
 */
export function shadTooltip(opts: TooltipOptions): NativeElement {
  const host: NativeElement = opts.direct
    ? opts.child
    : div().flex_none().child(opts.child);
  let e = host.tooltip(opts.text);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e;
}
