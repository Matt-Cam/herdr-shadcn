// herdr-shadcn Slider: shadcn/ui's slider on gpui-base's four-part Slider
// primitive (root announces the value, the track takes the press/drag, the
// indicator records the travel geometry and draws the groove + fill, the
// thumb is the knob). The shell positions the fill and the thumb from the
// state on every frame, so this factory only styles — it never computes
// positions.
//
// The mod creates the retained `SliderState` once in `init` (never in
// `render`) and owns the value; a drag writes straight into the state.

import { Slider, SliderTrack, SliderIndicator, SliderThumb } from "gpui-base";
import type { SliderState } from "gpui-base";
import type { NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

// Re-exported so a group bundle built from this file alone still carries the
// theme tokens for the demo mod (the index bundle exports them anyway).
export { tokens } from "./tokens";

export type SliderOrientation = "horizontal" | "vertical";

export interface SliderOptions {
  /** Retained state created once in `init` via `SliderState.new({...})`. */
  state: SliderState;
  orientation?: SliderOrientation;
  /** Thumb diameter in px (shadcn: 16). */
  thumbSize?: number;
  /** Groove thickness in px (shadcn: 6). */
  trackHeight?: number;
  /** Height of a vertical slider (shadcn min-height: 176). */
  verticalHeight?: number;
  disabled?: boolean;
  /** Screen-reader label for the whole slider. */
  aria?: string;
  /** Hover note on the root. */
  tooltip?: string;
}

// A range slider (state created with a tuple value) draws two thumbs: the
// one at `start` and the default end one. Whether the state holds a tuple is
// decided at render time from the state itself, exactly like shadcn reads
// `value.length` — a state created with a number never grows a second thumb.
export function shadSlider(opts: SliderOptions): NativeElement {
  const t = tokens();
  const vertical = opts.orientation === "vertical";
  const disabled = opts.disabled === true;
  const thumbD = opts.thumbSize ?? 16;
  const groove = opts.trackHeight ?? 6;
  const isRange = Array.isArray(opts.state.value());

  const thumb = (start: boolean): NativeElement => {
    let e = SliderThumb.new(opts.state)
      .id(start ? "slider-thumb-start" : "slider-thumb-end")
      .size(thumbD)
      .rounded(thumbD / 2)
      .border(2)
      .border_color(t.primary)
      .bg(t.background);
    // Reference pattern from the primitive: the shell drops the thumb at
    // the value point; the negative margin centers its box on it.
    e = vertical ? e.mt(-thumbD / 2) : e.ml(-thumbD / 2);
    if (vertical) e = e.axis("vertical");
    if (!disabled) e = e.hover((s) => s.border_color(t.ring));
    return e;
  };

  // The groove doubles as the geometry recorder: it must span the whole
  // travel of the slider, so it is always the full track, never sized to
  // the value. `range_style` is the fill (bg-primary); where it sits comes
  // from the state every frame.
  let indicator = SliderIndicator.new(opts.state)
    .relative()
    .rounded(groove / 2)
    .bg(t.muted)
    .range_style((fill) => {
      fill.rounded(groove / 2).bg(t.primary);
    });
  indicator = vertical ? indicator.h_full().w(groove).axis("vertical") : indicator.w_full().h(groove);
  indicator = indicator.child(thumb(false));
  if (isRange) indicator = indicator.child(thumb(true));

  let track = SliderTrack.new(opts.state).flex().items_center();
  if (disabled) track = track.disabled(true);
  track = vertical
    ? track.h_full().w(thumbD + 8).axis("vertical").child(indicator)
    : track.w_full().h(thumbD + 8).child(indicator);

  let root = Slider.new(opts.state).child(track);
  root = vertical
    ? root.h(opts.verticalHeight ?? 176).w(thumbD + 8)
    : root.w_full().h(thumbD + 8);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  if (opts.tooltip) root = root.tooltip(opts.tooltip);

  if (disabled) {
    // shadcn dims a disabled slider to half opacity and blocks the pointer;
    // `disabled(true)` on the track keeps the drag from writing the state.
    root = root.disabled(true).opacity(0.5);
  }

  return root;
}
