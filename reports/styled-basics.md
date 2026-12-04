# styled-basics — Label, Separator, Skeleton, Alert (Title/Description), Breadcrumb (Item/Separator), AspectRatio

Group file: `src/styled-basics.ts` · Mini-demo: `tools/mini/styled-basics/` ·
Validated live on lane 9 (Xvfb :109, app home `/tmp/hs-val-styled-basics`, both
themes), `herdr-app check` passes (`check passed`).

Exports: `shadLabel`, `shadSeparator`, `shadSkeleton`, `shadAlert`,
`shadAlertTitle`, `shadAlertDescription`, `shadBreadcrumb`,
`shadBreadcrumbItem`, `shadBreadcrumbSeparator`, `interleaveBreadcrumbItems`,
`shadAspectRatio` (plus re-exported `tokens` / `with_alpha` so a mini-demo can
theme itself). The group is shadcn's non-interactive styled elements — all are
plain `div`/`h_flex`/`v_flex` trees with tokens-only colors; the one wired
interaction (breadcrumb link click + hover) is proven in
`<appHome>/data/results.json`:

```json
{ "rendered": true, "crumb_clicked": true, "done": true }
```

## Label — passed

shadcn: `flex items-center gap-2 text-sm font-medium select-none` (leading-none
and select-none have no runtime counterpart — no `leading`/`select-none`
methods; `line_height(1)` exists but label glyphs already render single-line
tight; not forced).

- text renders in both themes — OCR dark + light: "Email address", "Given name"
- font-medium text-sm styling — glyph cores sampled `#fafafa` (dark) /
  `#09090b`-family (light) in the Label row; same metrics as every other
  text-sm row in the mod
- arbitrary `child` content instead of a label — a 60×10 Skeleton sits as the
  third "label" (measured 60px × 10px, y 225–234) and stays inline
  (items_center) with the text labels
- accessibility label + stable id — exercised; `id` derives from the label

## Separator — passed

shadcn: `shrink-0 bg-border`, horizontal `h-px w-full`, vertical `w-px h-full`.

- horizontal: a 1px `#27272a` rule spanning the full content width
  (x 293–1079 = 787px) at y 325 — dark pixel scan; light: same row in
  `#e4e4e7`
- vertical: 1px column at x 338 spanning exactly y 350–397 (48px) inside its
  fixed-height row — dark + light pixel scans. `h_full` resolves against the
  parent's *rendered* height: the demo row carries `flex_none().h(48)` because
  an h_flex row's `.h(48)` is ignored without `flex_none()` (see runtime facts
  below)
- color from tokens in both themes — `#27272a` dark / `#e4e4e7` light sampled
  on both orientations

## Skeleton — passed

shadcn: `animate-pulse rounded-md bg-accent` (v4 uses `bg-accent`, which the
theme maps to `#27272a` dark / `#f4f4f5` light).

- blocks render with exact sizes: full-width bar 787×10 (y 484–493), fixed bar
  400×10 (y 518–527), avatar circle 48px round (y 552–599), and three inline
  lines inside a flex row — dark + light pixel scans
- full width via `w_full()` — measured 787px = 100% of content width in both
  themes
- rounded-md rectangle vs `rounded_full` circle — the 48px skeleton renders as
  a circle (arc widths 8→48→16 px sampled row by row), the bars as rounded
  rectangles
- colors — `#27272a` dark / `#f4f4f5` light sampled on every block
- **pulse animation skipped**: no looping element animation exists and a
  `cx.timer` redraw loop inside the library would force repaints on every host
  mod (the assignment says do not add one). Ships static; noted here.

## Alert / AlertTitle / AlertDescription — passed

shadcn v4: `grid w-full rounded-lg border px-4 py-3 text-sm` on `bg-card`;
default `text-card-foreground` with the description in `text-muted-foreground`;
destructive: title `text-destructive`, description `text-destructive/90`.
(The icon column `grid-cols-[16px_1fr]` is realized as an `items_start`
h_flex with a 16px icon slot + gap 12.)

- default alert: bordered box y 686–749 (63px = py 12+12 + title 16 + gap 2 +
  desc 16), border `#27272a` dark / `#e4e4e7` light, bg card `#09090b` dark /
  `#ffffff` light — pixel scans both themes
- default title color `#fafafa` (dark) / `#09090b`-family (light); default
  description `#a1a1aa` glyph cores (dark) / `#71717a`-family (light)
- destructive alert: title renders `#7f1d1d` glyph cores (dark, rows of
  red-dominant pixels at the title line) / `#dc2626`-family (light, red rows
  at y 705); description renders the 0.9 blend `≈#731b1b` (dark) —
  `with_alpha(destructive, 0.9)` composited over card
- optional `icon` slot: live-verified — a 16px "!" element in the destructive
  alert renders in the icon column (title shifts from x 311 to x 344 = 16px
  column + 12px gap) and inherits the variant color: red glyph pixels in the
  icon zone in dark (6) and light (54, `#dc2626`-family) — the icon only
  turns red because the Alert container carries `text_color(variant)` and an
  uncolored child inherits it (shadcn's `[&>svg]:text-current`)
- w_full: the alert spans the full content width (border runs x 298–1079) in
  both themes

## Breadcrumb / BreadcrumbItem / BreadcrumbSeparator — passed

shadcn: `ol flex items-center gap-1.5 text-sm text-muted-foreground`, item
`inline-flex items-center gap-1.5`, link `hover:text-foreground`, page
`text-foreground`, separator = a chevron between items.

- row renders: OCR "Docs › Components › Styled basics" and the manually
  composed "Home / Library" (custom "/" separator child) in both themes
- link items render in `muted_foreground` (`#a1a1aa` glyph cores dark,
  `#71717a`-family light); page item in `foreground` (`#fafafa` dark,
  `#18181b`-family light) — glyph brightness: unhovered link 93 vs page 147
  (dark), 174 vs 139 (light)
- **click**: clicking the "Components" link flips `crumb_clicked` in
  results.json (handler wired on the item's own div, verified twice, final
  build: `{rendered, crumb_clicked, done}`)
- **hover**: pointer rest on a link turns its glyphs from muted to foreground
  with no background — hovered "Docs" glyph brightness 146.2 ≈ page-item white
  147.3 vs unhovered link 92.9 (dark); 132.4 vs page 139.3 / away 171.8
  (light). Verified by moving the pointer away first (a no-move mousemove
  generates no event — first hover test was a false negative)
- `interleaveBreadcrumbItems` helper: renders N items with automatic "›"
  separators, last item forced to the page style (dark: OCR shows "Styled
  basics" in white, links in gray) — the exact demo path used for the shots
- separator glyph renders between items (OCR picks up "»"/">"/"/" between
  words) in muted color
- Runtime fact discovered live: **hover style-states require a `role`** —
  `.hover(s => …)` on a plain div/h_flex never paints (clicks still fire); the
  item carries `role("default_button")` when it is a link. See runtime facts.

## AspectRatio — passed

shadcn's is fully responsive (measures the parent box via Radix). A mod cannot
measure elements, so the box is sized from a caller-given `width` plus
`ratio` (or explicit `height`) — the assignment's sanctioned
{width,height}-pair approach.

- 1:1 box (`width: 160, ratio: 1`): solid `#fafafa` fill measured exactly
  160px wide × 160px tall (dark, x 293–452 / y 603–762); light: `#18181b` fill
  at the same geometry
- 16:9 box (`width: 240, ratio: 16/9`): 240px wide × **135px** tall
  (y 603–737) — exactly `round(240 / (16/9))`
- content clipping: the child fills the box (`size_full`) and the box carries
  `overflow_hidden`; labels inside both boxes OCR as "1:1 (160px)" /
  "16:9 (240px)" (inverted-OCR crops; the 1:1 label is `#18181b` on
  `#fafafa`)
- `flex_none` keeps the fixed box from collapsing when it sits directly in a
  fixed-height flex column (see runtime facts)

## Public API

`shadLabel(opts: LabelOptions)`: `label?`, `child?`, `aria?`.

`shadSeparator(opts: SeparatorOptions)`: `orientation?: "horizontal" |
"vertical"` (default horizontal), `id?`.

`shadSkeleton(opts: SkeletonOptions)`: `w?: number | "100%"` (default
"100%"), `h?: number` (default 16), `circle?`, `id?`, `aria?`. Percent
strings other than "100%" are rejected by the type — see skipped.

`shadAlert(opts: AlertOptions)`: `variant?: "default" | "destructive"`
(sets the base text color an `icon` child inherits), `icon?: Element`
(16px slot), `children: Element[]` (AlertTitle / AlertDescription /
anything), `id?`.

`shadAlertTitle(opts: AlertTitleOptions)`: `label?`, `child?`,
`variant?: "default" | "destructive"`, `aria?` — variant must match the
enclosing Alert.

`shadAlertDescription(opts: AlertDescriptionOptions)`: same fields as
AlertTitle.

`shadBreadcrumb(opts: BreadcrumbOptions)`: `children: Element[]` (items
alternating with separators), `aria?`, `id?`.

`shadBreadcrumbItem(opts: BreadcrumbItemOptions)`: `label?`, `child?`,
`page?` (current-page style, not clickable), `on_click?: (cx) => void`
(link items), `aria?`, `id?`.

`shadBreadcrumbSeparator(opts?)`: `child?` (custom separator; default "›"),
`id?`.

`interleaveBreadcrumbItems(items: BreadcrumbItemOptions[]): Element[]` —
items + automatic separators; the last item becomes the page.

`shadAspectRatio(opts: AspectRatioOptions)`: `width: number` (px),
`ratio?: number` (width ÷ height, default 1), `height?: number` (overrides
ratio), `child: Element` (size it `size_full`), `id?`, `aria?`.

## Skipped / out of scope (with reasons)

- **Skeleton pulse** (`animate-pulse`): no looping element animation; a
  library-side `cx.timer` repaint loop would tax every host mod. Needed API:
  a declarative element animation (e.g. `.animate(keyframes)`).
- **Responsive AspectRatio** (shadcn measures the parent): no element
  measurement API for mods. Needed API: layout-bounds measurement (the
  `ElementBounds` event exists for on_size handlers, but a mod cannot read an
  arbitrary ancestor's size at render time). Box is fixed-px via `width`.
- **Percent widths on Skeleton**: `"50%"` / `"70%"` strings render at ~1.2x
  the expected width (measured 477px for 50% of a 787px column, 626px for 70%
  of a 727px column — different wrong bases), so the public type is
  `number | "100%"` and "100%" maps to the `w_full()` method. Needed API:
  correct percent-Length resolution against the flex parent.
- **Label `leading-none` / `select-none`**: no `leading`-tailwind or
  user-select method exists (`line_height(1)` is available but shadcn's
  leading-none only tightens line boxes that already render tight here).
- **Alert `line-clamp-1`, `tracking-tight`, `[&_p]:leading-relaxed`**: no
  line-clamp / letter-tracking APIs.
- **Breadcrumb chevron SVG**: shadcn uses lucide `ChevronRight`; the default
  separator is the "›" glyph so the library stays portable (a mod can pass any
  `svg(...)` element via `child`).

## Runtime facts learned (for the coordinator / README / AGENT-BRIEF)

These cost real debugging time in this group and are not in the brief:

1. **`cx.notify()` during a render pass breaks the live view** ("This view
   could not be re-rendered"). `herdr-app check` still passes because a
   checking-guarded no-op path skips the notify — the bug was live-only. Flip
   result flags from an event handler's cx or a `cx.timer` callback in
   `init`, never from `render`.
2. **Empty or fixed-size children of a fixed-height flex column render at
   zero size unless `flex_none()`**: an empty `div().w(300).h(48).bg(…)` and
   an `h_flex().w(200).h(48)` both painted NOTHING as direct children of the
   `size_full().overflow_scroll()` root; the same box with `flex_none()`
   rendered exactly 300×48. Content-sized rows (text children) render at
   content height because `.h(N)` is ignored without `flex_none()` (a 48px
   row rendered 26px — its text line height). This generalizes the extras
   group's flex_1 finding.
3. **Percent LengthStrings misrender**: `.w("50%")` painted 477px where 50% of
   the column is 393px, and `.w("70%")` painted 626px where 70% of its parent
   is 509px (two different wrong bases). Use `w_full()` / `h_full()` methods
   or px numbers.
4. **Hover style-states need a `role`**: `.hover((s) => s.bg/color…)` on a
   plain div/h_flex never paints even though `on_click` fires fine on the
   same element; adding `role("default_button")` makes the hover styles apply
   (verified by accent-span experiment, then the shipped color-only hover).
   Navigation and menus already do this implicitly.
5. **`h_full` resolves against the parent's rendered height**, not its
   requested `.h(N)` — a vertical separator in an h_flex row sized to the
   row's content height until the row got `flex_none().h(48)`.
6. Hot reload of a mod view is unreliable under the lane ("could not be
   re-rendered"); closing and re-opening the tab (`tab.close` + `tab.new`
   with the real tab id from `herdr-app status`) loads the new file cleanly.

## Needs for the coordinator

- `src/index.ts`: add
  `export { shadLabel as Label } from "./styled-basics"` (types
  `LabelOptions`),
  `export { shadSeparator as Separator } from "./styled-basics"` (types
  `SeparatorOrientation`, `SeparatorOptions`),
  `export { shadSkeleton as Skeleton } from "./styled-basics"` (types
  `SkeletonOptions`),
  `export { shadAlert as Alert, shadAlertTitle as AlertTitle, shadAlertDescription as AlertDescription } from "./styled-basics"` (types
  `AlertVariant`, `AlertOptions`, `AlertTitleOptions`,
  `AlertDescriptionOptions`),
  `export { shadBreadcrumb as Breadcrumb, shadBreadcrumbItem as BreadcrumbItem, shadBreadcrumbSeparator as BreadcrumbSeparator, interleaveBreadcrumbItems } from "./styled-basics"` (types
  `BreadcrumbOptions`, `BreadcrumbItemOptions`, `BreadcrumbSeparatorOptions`),
  `export { shadAspectRatio as AspectRatio } from "./styled-basics"` (types
  `AspectRatioOptions`).
- `tokens.ts`: no changes needed; no new tokens required.
- README/SKIPPED entries from the Skipped section above (Skeleton pulse,
  responsive AspectRatio, percent widths, Label leading/select-none, Alert
  line-clamp/tracking, chevron SVG default).
- Consider folding runtime facts 1–4 into AGENT-BRIEF.md — they will bite
  every wave-2 group that builds empty boxes, percent sizes, or hover-only
  styling.
