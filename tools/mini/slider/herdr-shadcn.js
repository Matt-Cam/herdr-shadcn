// src/slider.ts
import { Slider, SliderTrack, SliderIndicator, SliderThumb } from "gpui-base";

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

// src/slider.ts
function shadSlider(opts) {
  const t = tokens();
  const vertical = opts.orientation === "vertical";
  const disabled = opts.disabled === true;
  const thumbD = opts.thumbSize ?? 16;
  const groove = opts.trackHeight ?? 6;
  const isRange = Array.isArray(opts.state.value());
  const thumb = (start) => {
    let e = SliderThumb.new(opts.state).id(start ? "slider-thumb-start" : "slider-thumb-end").size(thumbD).rounded(thumbD / 2).border(2).border_color(t.primary).bg(t.background);
    e = vertical ? e.mt(-thumbD / 2) : e.ml(-thumbD / 2);
    if (vertical) e = e.axis("vertical");
    if (!disabled) e = e.hover((s) => s.border_color(t.ring));
    return e;
  };
  let indicator = SliderIndicator.new(opts.state).relative().rounded(groove / 2).bg(t.muted).range_style((fill) => {
    fill.rounded(groove / 2).bg(t.primary);
  });
  indicator = vertical ? indicator.h_full().w(groove).axis("vertical") : indicator.w_full().h(groove);
  indicator = indicator.child(thumb(false));
  if (isRange) indicator = indicator.child(thumb(true));
  let track = SliderTrack.new(opts.state).flex().items_center();
  if (disabled) track = track.disabled(true);
  track = vertical ? track.h_full().w(thumbD + 8).axis("vertical").child(indicator) : track.w_full().h(thumbD + 8).child(indicator);
  let root = Slider.new(opts.state).child(track);
  root = vertical ? root.h(opts.verticalHeight ?? 176).w(thumbD + 8) : root.w_full().h(thumbD + 8);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  if (opts.tooltip) root = root.tooltip(opts.tooltip);
  if (disabled) {
    root = root.disabled(true).opacity(0.5);
  }
  return root;
}
export {
  shadSlider,
  tokens
};
