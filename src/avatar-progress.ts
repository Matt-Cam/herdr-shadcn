// herdr-shadcn Avatar + Progress: shadcn/ui's visuals (new-york v4) on the
// gpui-base headless primitives.
//
// shadcn source: registry/new-york-v4/ui/avatar.tsx
//   Avatar          relative flex size-8 shrink-0 overflow-hidden rounded-full
//                   (data-size=sm: size-6, data-size=lg: size-10)
//   AvatarImage     aspect-square size-full
//   AvatarFallback  flex size-full items-center justify-center rounded-full
//                   bg-muted text-sm text-muted-foreground (sm: text-xs)
// shadcn source: registry/new-york-v4/ui/progress.tsx
//   Progress        relative h-2 w-full overflow-hidden rounded-full bg-primary/20
//   (indicator)     h-full w-full flex-1 bg-primary, sized from the value
//
// Runtime notes: Avatar renders its image slot OR its fallback slot, never
// both — but it picks by SLOT PRESENCE, not by load success: an image path
// that does not resolve draws nothing and never hands the circle to the
// fallback (verified live), so pass `image` only for assets that exist and
// always pass a `fallback` for the no-image case. The picture (w, h,
// rounded_full, overflow_hidden) is the caller's to style on the root;
// ordinary children stack AFTER the winning slot (below it, unclipped).
// Progress is the announcement only: the visible bar is a ProgressTrack
// (the groove, bg-primary/20) holding a ProgressIndicator whose width is
// the same percentage announced by the root — verified live for 0/25/40/50/
// 75/100. No events on either family; tab_index is not honoured on progress
// parts.

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Progress,
  ProgressTrack,
  ProgressIndicator,
} from "gpui-base";
import type { Element, Length, NativeElement } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

// Re-exported so a group bundle built from this file alone still carries the
// theme tokens for the demo mod (the index bundle exports them anyway).
export { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Avatar family
// ---------------------------------------------------------------------------

export type AvatarSize = "sm" | "default" | "lg";

/** shadcn's size-6 / size-8 / size-10 avatar diameters in px. */
const AVATAR_PX: Record<AvatarSize, number> = { sm: 24, default: 32, lg: 40 };

export interface AvatarImageOptions {
  /** Path to the picture, the same kind image() takes ("mods/<mod>/ada.png"). */
  path: string;
  /**
   * Draw at the avatar's natural size instead of filling it. shadcn sizes
   * the image to the whole avatar (aspect-square size-full); leave unset.
   */
  natural?: boolean;
}

// The d.ts types AvatarImage as a construct signature, but the runtime
// (like every other component here, verified against AccordionHeader in the
// accordion group) exposes a `new` property; the d.ts' own example calls `.new`.
const AvatarImageCtor = AvatarImage as unknown as {
  new: (path: string) => Element;
};

/**
 * The image slot. A picture from the application's own directory; give it
 * `natural: true` only when the avatar root is not clipping it to its size.
 */
export function shadAvatarImage(opts: AvatarImageOptions): Element {
  let e = AvatarImageCtor.new(opts.path);
  if (opts.natural !== true) e = e.size_full();
  return e;
}

export interface AvatarFallbackOptions {
  /** Initials, an icon element or any standing-in content. */
  child: Element | string;
  /** shadcn uses text-xs inside a size-6 (sm) avatar, text-sm otherwise. */
  textSize?: "xs" | "sm";
}

/** The fallback slot: a full-size muted circle holding the initials. */
export function shadAvatarFallback(opts: AvatarFallbackOptions): Element {
  const t = tokens();
  let e = AvatarFallback.new()
    .size_full()
    .flex()
    .items_center()
    .justify_center()
    .rounded_full()
    .bg(t.muted)
    .text_color(t.muted_foreground);
  e = opts.textSize === "xs" ? e.text_xs() : e.text_sm();
  return e.child(opts.child);
}

export interface AvatarOptions {
  /** Path of the avatar's picture; omit to always show the fallback. */
  image?: string;
  /**
   * What shows when there is no picture: a string (initials) or an element
   * built with `shadAvatarFallback`. Shown whenever `image` is omitted —
   * but NOT when `image`'s path fails to load (the primitive picks the slot
   * by presence, not by load success; a missing path draws nothing), so
   * pass `image` only for assets that exist.
   */
  fallback?: Element | string;
  /**
   * Child drawn after the winning slot — below the picture in the
   * primitive's own stacking, outside the round mask (verified live), not
   * clipped to the circle. A status dot or badge goes here.
   */
  child?: Element;
  size?: AvatarSize;
  /** Screen-reader label for the avatar. */
  aria?: string;
}

/** The avatar root: a round, overflow-clipped box holding image or fallback. */
export function shadAvatar(opts: AvatarOptions): NativeElement {
  const size = opts.size ?? "default";
  const px = AVATAR_PX[size];

  let fallback: Element | null = null;
  if (opts.fallback !== undefined) {
    fallback =
      typeof opts.fallback === "string"
        ? shadAvatarFallback({
            child: opts.fallback,
            textSize: size === "sm" ? "xs" : "sm",
          })
        : opts.fallback;
  }

  let root = Avatar.new()
    .relative()
    .flex()
    .flex_none()
    .overflow_hidden()
    .rounded_full()
    .w(px)
    .h(px);

  if (opts.image !== undefined) root = root.image(shadAvatarImage({ path: opts.image }));
  if (fallback !== null) root = root.fallback(fallback);
  if (opts.child !== undefined) root = root.child(opts.child);
  if (opts.aria) root = root.accessibility_label(opts.aria);

  return root;
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

export interface ProgressOptions {
  /** Component id, required by gpui-base (one per progress bar). */
  id: string | number;
  /** Percentage done, 0..100 (clamped); the announced value and the fill width. */
  value?: number;
  /** Groove thickness in px (shadcn: h-2 = 8). */
  height?: number;
  /** Screen-reader label for the whole bar. */
  aria?: string;
}

/** A rounded groove with a bg-primary fill as wide as the value's percent. */
export function shadProgress(opts: ProgressOptions): NativeElement {
  const t = tokens();
  const value = Math.max(0, Math.min(100, opts.value ?? 0));
  const height = opts.height ?? 8;

  // The fill: as wide as the announced percentage, sliding between values.
  const indicator = ProgressIndicator.new()
    .h_full()
    .w(`${value}%` as Length)
    .bg(t.primary)
    .transition("width", { duration: 150 });

  // The groove: the unfilled part of the bar (shadcn bg-primary/20).
  const track = ProgressTrack.new()
    .size_full()
    .rounded_full()
    .bg(with_alpha(t.primary, 0.2))
    .child(indicator);

  let root = Progress.new(opts.id)
    .w_full()
    .h(height)
    .rounded_full()
    .overflow_hidden()
    .value(value)
    .child(track);

  if (opts.aria) root = root.accessibility_label(opts.aria);

  return root;
}
