# extras — Chart (Bar/Line) and Carousel

Group file: `src/extras.ts` · Mini-demo: `tools/mini/extras/` ·
Validated live on lane 6 (Xvfb :106, app home `/tmp/hs-val-extras`, both themes),
`herdr-app check` passes (`check passed`).

Exports: `shadBarChart`, `shadLineChart`, `shadCarousel` (plus re-exported
`tokens` / `with_alpha` so a mini-demo can theme itself).

## Chart — Bar (`shadBarChart`) — passed

shadcn's Chart is a config layer over Recharts; Recharts cannot exist here, so
this is the smallest honest bar chart the runtime can draw: explicit data,
fixed-px geometry, theme colors, hover dimming, Herdr tooltip text per datum.

Features (all verified live, dark + light):

- bars render, height proportional to value — measured pixel heights of all 6
  bars match `round(value/max*scale)` exactly in both themes (`px.py` run scan;
  dark: 105/173/134/98/118/178, light: identical; expected list computed from
  the data)
- title + description header — OCR (`px.py ocr`): "Bar Chart", "Revenue by month"
- printed values above bars (`showValues`) — OCR: 186, 305, 237, 173 (antialiased
  misreads aside), positioned above each bar
- x-axis labels row — OCR: Jan Feb Mar Apr May Jun
- baseline + 25/50/75% grid rules — pixel scan: `border_b` line + 3 grid rows
  in the blended `with_alpha(border, 0.6)` color (dark #1b1b1d-ish, light #efeff1)
- colors from `tokens()` at render time — bars #fafafa (dark) / #18181b (light)
- hover dimming — pointer over a bar, sampled #cacaca (0.8 opacity over bg)
  vs #fafafa on the untouched neighbor (`px.py` samples)
- no-values variant (plain chart, `height: 120`) — measured heights 54/92/31/120,
  exactly `round(value/max*height)`
- accessibility label — one per bar and a data summary on the root (exercised;
  not visually verifiable)
- `.tooltip(label: value)` chained on every bar (exercised; the shell tooltip
  layer does not render under Xvfb — visual verification waived, same precedent
  as the tooltip group)

Learned live, fixed: (1) a `flex_1` child inside a fixed-height column ignores
its own `.h()` — bars must not grow inside the value column; (2) the printed
value + gap consume ~20px at the top of each column, so the value axis tops out
at `height - 22` instead of squashing the tallest bar.

## Chart — Line (`shadLineChart`) — passed

The stroke is real GPUI geometry: `PathBuilder.stroke(2)` polyline painted via
`window.paint_path(path, color)` (the ambient `window` global from gpui-kit,
legal from render), positioned `.absolute().top(0).left(0)` in the plot.

Features (verified live, dark + light):

- line renders at the computed geometry — all 7 data points and 3 segment
  midpoints hit within ≤6px of the expected stroke (`px.py` sampling against
  computed coordinates); a deliberately off-line sample misses
- colors from tokens — stroke/dot ring #7f1d1d (dark destructive) /
  #dc2626 (light); 776-768 red px found in both themes, identical bbox
- dots on every point (8px ring, `bg(background)`, `border(color)`), each
  carrying `.tooltip("label: value")` + accessibility label (tooltip exercised;
  visual waived under Xvfb)
- grid rules + baseline, title, description, x-axis labels (absolute-positioned
  under each point) — OCR + pixel scans, both themes
- skipped while `herdr-app check` renders headlessly: the path element is only
  built when `!checking()`; `check` still passes (dots/grid/labels render)

## Carousel (`shadCarousel`) — passed

shadcn's Carousel is an Embla scroll row; here it is a horizontal scroll area
(`h_flex().id(name).overflow_x_scroll().track_scroll(handle)`) with a paired
`Scrollbar.horizontal(name)` and outline icon buttons that move it by slides
via `ScrollHandle.scroll_to_item()`. Buttons sit in flow at the row's edges
(shadcn floats them over the edges; no absolute-overlap story was attempted —
noted, not fakeable).

Features (verified live, dark + light):

- scroll row renders with fixed-width slides, clipped to the viewport
  (8 slides, 4 visible, 5th cut at the edge — OCR: Slide 1..4, then Slide 3..6
  after scrolling)
- horizontal wheel scrolling works — `xdotool click 7` over the row moved the
  content (OCR Slide 1→Slide 3) and the offset showed up in `results.json`
  (`wheel_moved: true`, written by a slide click that reads the handle)
- previous/next buttons — click verified by settled offset read 400ms later
  via `cx.timer` (`next_moved`, `prev_moved: true` in `results.json`) and by
  shot diff (3539 px changed) / OCR (slides advanced, then moved back)
- paired scrollbar renders and tracks scroll position — thumb pill moved from
  x 341-726 (offset 0) to x 561-944 after scrolling (pixel scan of the thumb
  color); `mode("always")` default makes it visible without pointer input
  (theme default showed nothing under Xvfb)
- button styling — outline variant icon buttons (36px, border `input`),
  hover fills `accent` (#27272a dark — sampled under the pointer vs #09090b
  on the un-hovered twin; light #f4f4f5-family), clicked button keeps the
  focus ring border (#d4d4d8 — sampled)
- both themes verified for slides (card bg #ffffff/#09090b-family, border
  #e4e4e7/#27272a) and the scrollbar thumb adapts
- results.json reached `{"wheel_moved":true,"next_moved":true,"prev_moved":true,"done":true}`

Notes / caveats:

- `scroll_to_item` leaves already-visible children alone, so the buttons target
  the first hidden slide (next) / the last slide before the viewport start
  (prev); at the ends the click is a legal no-op.
- One benign runtime warning appears on a fresh view's first frame:
  `Scrollbar("demo-carousel") drives nothing …` — it fires before the first
  layout pass; the bar demonstrably renders and tracks afterwards.
- Drag-to-scroll was not verifiable with xdotool (no pointer-drag synthesis
  tested); wheel + buttons are the verified means of motion.
- The `‹`/`›` default glyphs can be replaced with real icons via
  `prevIcon`/`nextIcon` (e.g. `svg("<modname>/chevron.svg")`, which resolves
  against the app root — see the shipped demo mod's `check.svg` usage).

## Public API

`shadBarChart(opts: BarChartOptions)`:
`data: ChartPoint[]` (`{label, value}`), `id?`, `height?` (plot px, default 200),
`max?` (axis top; default largest value), `color?` (default `primary`),
`title?`, `description?`, `showValues?` (default false), `aria?`.

`shadLineChart(opts: LineChartOptions)`:
`data: ChartPoint[]`, `id?`, `width?` (default 480), `height?` (default 200),
`max?`, `color?` (default `primary`), `title?`, `description?`,
`showDots?` (default true), `aria?`.

`shadCarousel(opts: CarouselOptions)`:
`id` (pairs the row with its Scrollbar by name), `handle: ScrollHandle`
(create in `init`), `children: Element[]`, `itemWidth?` (default 224),
`gap?` (default 16), `scrollbar?` (default true), `scrollbarMode?`
(`"scrolling" | "hover" | "always"`, default `"always"`), `prevIcon?`,
`nextIcon?`, `aria?`, `onNavigate?(info, cx)` where `info` is
`{direction, target, offset, viewport, content, at_start, at_end}`.

## Skipped / out of scope (with reasons)

- Recharts-style chart behaviors (animated transitions, axis ticks/numbers,
  crosshair tooltips, legends, multi-series, responsive width, log scales):
  needs either a charting engine or element-measurement + paint APIs a mod
  doesn't have in a usable form. Charts are single-series, fixed-px geometry.
- shadcn Carousel's floating overlaid buttons and per-slide basis/flex
  sizing: kept in-flow with a fixed `itemWidth` — an honest subset.
- Carousel drag-to-scroll: no verified pointer-drag path from xdotool; not
  confirmed, not claimed.
- `showDots: false`, custom `max`, and custom `width`/`itemWidth` paths are
  wired but were not individually live-exercised (defaults and `height`
  were).

## Needs for the coordinator

- `src/index.ts`: add
  `export { shadBarChart, shadLineChart } from "./extras"` (types
  `BarChartOptions`, `LineChartOptions`, `ChartPoint`),
  `export { shadCarousel } from "./extras"` (types `CarouselOptions`,
  `CarouselNavigateInfo`), plus the `tokens`/`with_alpha` re-export if not
  already exported elsewhere.
- `tokens.ts`: no changes needed. No new tokens required (chart colors reuse
  `primary`/`destructive`; shadcn's `--chart-1..5` palette has no Herdr theme
  counterpart — callers pass `color`).
