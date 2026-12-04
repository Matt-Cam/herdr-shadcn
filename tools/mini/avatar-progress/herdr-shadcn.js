// src/avatar-progress.ts
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Progress,
  ProgressTrack,
  ProgressIndicator
} from "gpui-base";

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

// src/avatar-progress.ts
var AVATAR_PX = { sm: 24, default: 32, lg: 40 };
var AvatarImageCtor = AvatarImage;
function shadAvatarImage(opts) {
  let e = AvatarImageCtor.new(opts.path);
  if (opts.natural !== true) e = e.size_full();
  return e;
}
function shadAvatarFallback(opts) {
  const t = tokens();
  let e = AvatarFallback.new().size_full().flex().items_center().justify_center().rounded_full().bg(t.muted).text_color(t.muted_foreground);
  e = opts.textSize === "xs" ? e.text_xs() : e.text_sm();
  return e.child(opts.child);
}
function shadAvatar(opts) {
  const size = opts.size ?? "default";
  const px = AVATAR_PX[size];
  let fallback = null;
  if (opts.fallback !== void 0) {
    fallback = typeof opts.fallback === "string" ? shadAvatarFallback({
      child: opts.fallback,
      textSize: size === "sm" ? "xs" : "sm"
    }) : opts.fallback;
  }
  let root = Avatar.new().relative().flex().flex_none().overflow_hidden().rounded_full().w(px).h(px);
  if (opts.image !== void 0) root = root.image(shadAvatarImage({ path: opts.image }));
  if (fallback !== null) root = root.fallback(fallback);
  if (opts.child !== void 0) root = root.child(opts.child);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  return root;
}
function shadProgress(opts) {
  const t = tokens();
  const value = Math.max(0, Math.min(100, opts.value ?? 0));
  const height = opts.height ?? 8;
  const indicator = ProgressIndicator.new().h_full().w(`${value}%`).bg(t.primary).transition("width", { duration: 150 });
  const track = ProgressTrack.new().size_full().rounded_full().bg(with_alpha(t.primary, 0.2)).child(indicator);
  let root = Progress.new(opts.id).w_full().h(height).rounded_full().overflow_hidden().value(value).child(track);
  if (opts.aria) root = root.accessibility_label(opts.aria);
  return root;
}
export {
  shadAvatar,
  shadAvatarFallback,
  shadAvatarImage,
  shadProgress,
  tokens,
  with_alpha
};
