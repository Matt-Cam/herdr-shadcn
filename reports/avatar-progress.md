# Group report — avatar-progress

Component: **Avatar / AvatarImage / AvatarFallback** and **Progress**
(src/avatar-progress.ts, factories `shadAvatar`, `shadAvatarImage`,
`shadAvatarFallback`, `shadProgress`).
Group demo: `tools/mini/avatar-progress/` (mod.json, main.js, avatar.png,
avatar.svg placeholder assets, herdr-shadcn.js bundle).
Validation lane: lane 6 (stopped + released), home `/tmp/hs-val-avatar-progress`
(left in place; `data/results.json` holds the three interaction passes +
`done: true`). Shots: `/tmp/ap-*.png`, `/tmp/ap2-*.png`, `/tmp/ap3-*.png`,
`/tmp/ap-reload*.png`.

Built on gpui-base's headless primitives: `Avatar` (renders its `image` slot
OR its `fallback` slot, never both), `AvatarImage` (a picture from the app
directory), `AvatarFallback` (plain box), `Progress` (the announcement),
`ProgressTrack` (the groove), `ProgressIndicator` (the fill). Every color
from `tokens()`; nothing hardcoded.

Headless check: `herdr-app check` → **check passed** (run twice: initial
build and final build after the doc corrections; the only WARN is the
skeleton's known benign init-time `readTextFile` scheduler note).

## Status summary

| Component | Status |
| --- | --- |
| Avatar | passed |
| AvatarImage | passed |
| AvatarFallback | passed |
| Progress | passed |

## Avatar — PASSED

shadcn/ui v4 avatar: `relative flex size-8 shrink-0 overflow-hidden
rounded-full` with `data-size=sm: size-6` (24px) and `data-size=lg: size-10`
(40px); fallback `flex size-full items-center justify-center rounded-full
bg-muted text-sm text-muted-foreground` (text-xs inside a sm avatar).

### Feature checklist (verified without eyes, shots + `px.py`)

| Feature | How verified |
|---|---|
| Structure passes check | `herdr-app check` → `check passed` on the copied mod folder |
| Image renders, sizes sm/default/lg (24/32/40 px) | dark shot `/tmp/ap-dark1.png` y=200 runs: teal `#14b8a6` circles at x 293-317 (24), 333-364 (32), 381-419 (40) |
| Circle is clipped (rounded_full + overflow_hidden) | corner pixels of every avatar bounding box are the window bg `#09090b` (px `runs` on the rows above); the square png renders as a circle |
| Fallback renders as muted circle with initials | dark y=296 runs: `#27272a` circles 293-317 / 333-364 / 381-421 with initials glyph pixels inside; light: `#f4f4f5` circle (vertical cut x=300, y 286-308) |
| Fallback text sizes (xs for sm) | initials glyphs present in all three circles in both themes (subpixel-AA pixels inside each `#27272a`/`#f4f4f5` circle) |
| Runtime swap image ↔ fallback | "Use initials" button (xdotool click at screen 551,580): teal circle → muted circle (`px.py find` #27272a present / #14b8a6 `none` in the toggle row) + `results.json` `"avatar-fallback-toggle": true` |
| Child (status dot) renders after the winning slot | green `#22c55e` 10px dot at x 294-302, y 576-584 — stacked BELOW the 32px avatar (y 544-574), outside the round mask (the primitive stacks slot then children; it is not clipped by `overflow_hidden`) |
| Svg asset paths work in `AvatarImage`/`image()` | `avatar.svg` (`#eab308`) renders as a yellow circle, dark y 457-489 and light y 457-489 — svg is a valid image-slot path kind |
| Both themes | dark (above) and light (`appearance:"light"`): image/fallback/svg rows re-verified in `/tmp/ap-light.png` + `/tmp/ap-light-top.png` |

### Skipped features (with reasons + needed API)

- **Fallback on image load failure** (shadcn/radix semantics: the fallback
  shows when `src` fails to load). NOT BUILDABLE with the real API: the
  primitive picks the slot by **presence**, not by load success. Verified
  live: an avatar whose `image` path does not resolve renders **nothing**
  (no pixels in its box, dark shot y 360-440 all `#09090b`; lane app log
  shows `asset 'mods/avatar-progress/nope.png' was not found` +
  `Failed to load asset`). The demo keeps this row so the report can point
  at it. Needed Herdr API: an `on_error`/load-failure signal on
  `AvatarImage`, or `Avatar` testing asset existence before choosing the
  slot. Workaround for mods: pass `image` only for assets that exist.
- **AvatarGroup / AvatarBadge** (shadcn v4 also ships these): not in this
  group's assigned components, so not built. Both are plain divs a mod can
  compose from `shadAvatar` (`child` for the badge), no primitive needed —
  noted for the coordinator in case they should join the library.

## Progress — PASSED

shadcn/ui v4 progress: `relative h-2 w-full overflow-hidden rounded-full
bg-primary/20` groove with a `bg-primary` fill as wide as the value's
percentage. `Progress.new(id).value(v)` announces; the bar is
`ProgressTrack` (groove, `with_alpha(primary, 0.2)`) holding a
`ProgressIndicator` whose `w()` is `"${value}%"` with a 150 ms width
transition.

### Feature checklist

| Feature | How verified |
|---|---|
| Structure passes check | `herdr-app check` → `check passed` |
| Groove renders 8px (shadcn h-2), full width, bg-primary/20 | dark y=737 runs: groove `#39393b` x 293-1246 (exactly 20% `#fafafa` over `#09090b`); light y=569: groove `#d1d1d1` (20% `#18181b` over `#ffffff`), 8px tall (y 733-740 dark) |
| Fill is bg-primary and its width equals the value | static 40: fill `#fafafa` x 293-675 = 40.1% of track 293-1246 (dark); interactive bar clicked to 25/50/75/100: fill ends x 531/770/1008/1246 = 25.0% / 49.9% / 74.9% / 100.0% (`/tmp/ap-adv*.png` y=721 runs) |
| value 0 renders groove only | dark y=645 runs: full-width `#39393b`, no `#fafafa` anywhere |
| value 100 renders a full bar | fill x 293-1246, no groove left (`/tmp/ap2-adv100.png` y=645) |
| Advances from interaction move the fill | 4 x "Advance +25" clicks (xdotool at screen 573,702) + `results.json` `"progress-advance": true`, `"progress-full": true`; label readout OCR `progress O Advance +25` confirms the row |
| Width transition (150 ms) settles without artifacts | shots taken ~1 s after each click show the exact settled width; two consecutive shots 2 s apart are pixel-identical outside app chrome (`px.py diff`) — the transient slide itself is too fast to capture in a shot, so it is passed through per the primitive's API but only the settled state is pixel-proven |
| Both themes | dark (above) and light: fill `#18181b`, groove `#d1d1d1`, 40% fill edge x 675 (`/tmp/ap-light.png`) |

### Skipped features

- **Indeterminate mode** — shadcn v4's own Progress wrapper exposes no
  indeterminate option (value only), and gpui-base's
  `Progress.indeterminate(true)` "withdraws the value from the a11y tree,
  animates nothing" — no honest visual exists without an animation/timer
  API. Not exposed by the factory. Needed API for a shadcn-faithful
  indeterminate bar: a looping motion on `ProgressIndicator` (GPUI `loop()`
  is opacity/width/height/left/top — a width loop from 0 to 100% with a
  period could work if a mod wanted it, but shadcn doesn't ask for it).
- Nothing else skipped.

## Public API

### `shadAvatar(opts)` — Avatar

- `image?: string` — path of the picture, the kind `image()` takes
  (`"mods/<mod>/ada.png"`, `"mods/<mod>/pic.svg"`); omit to always show the
  fallback. Pass only assets that exist: a path that fails to load draws
  nothing and does NOT fall back (see skipped features).
- `fallback?: Element | string` — what shows when there is no image:
  initials as a string, or an element from `shadAvatarFallback`. Built with
  the right text size for the chosen avatar size when given as a string.
- `child?: Element` — drawn after the winning slot, stacked below it and
  outside the round mask (verified live) — status dot / badge content.
- `size?: "sm" | "default" | "lg"` — 24 / 32 / 40 px (shadcn size-6/8/10).
- `aria?: string` — accessibility label.

### `shadAvatarImage(opts)` — AvatarImage

- `path: string` — the picture's path.
- `natural?: boolean` — draw at natural size instead of filling the avatar.

### `shadAvatarFallback(opts)` — AvatarFallback

- `child: Element | string` — initials, an icon element, any stand-in.
- `textSize?: "xs" | "sm"` — shadcn uses text-xs inside a sm avatar.

### `shadProgress(opts)` — Progress

- `id: string | number` — component id (one per bar).
- `value?: number` — percentage 0..100 (clamped); the announced value AND
  the fill width.
- `height?: number` — groove thickness in px (default 8 = shadcn h-2).
- `aria?: string` — accessibility label.

No events on either family (nothing wired on these primitives); the mod
drives `value` from its own state and `cx.notify()`. `tab_index` is not
honoured on progress parts (primitive rule).

Also exported: `AvatarSize`, all the options interfaces, and a re-export of
`tokens` / `with_alpha` (the mini-demo bundles only this file).

## Needs for the coordinator

- `src/index.ts`: add
  `export { shadAvatar as Avatar, shadAvatarImage as AvatarImage, shadAvatarFallback as AvatarFallback, shadProgress as Progress } from "./avatar-progress";`
  and
  `export type { AvatarOptions, AvatarImageOptions, AvatarFallbackOptions, AvatarSize, ProgressOptions } from "./avatar-progress";`
- `src/avatar-progress.ts` re-exports `tokens`/`with_alpha` ONLY so a
  single-group bundle carries them for mini-demos (same note as the other
  groups); harmless, droppable when bundling from index.ts.
- No `tokens.ts` changes needed (bg-primary/20 is built with the existing
  `with_alpha`).
- Optional follow-up component (not assigned): shadcn v4 `AvatarGroup` /
  `AvatarBadge` are plain divs (`-space-x-2`, `ring-2 ring-background`)
  composable from this factory; add them to this file if wanted.
- Lane-testing observation: the app posts a "herdr-core … is ready" toast at
  the bottom-right of the window a few seconds after start (~y 776-796,
  x ≥ ~950 at 1280x820) that persists for a while and can cover a mod's
  bottom-right content in shots — park validation rows above it or wait it
  out. It cost one re-measure here (the p100 bar seemed 69% wide until
  scrolled clear of the toast).
