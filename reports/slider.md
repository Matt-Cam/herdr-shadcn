# Group report — slider

Component: **Slider** (src/slider.ts, factory `shadSlider`, exported as `Slider`).
Group demo: `tools/mini/slider/` (mod.json, main.js, herdr-shadcn.js bundle).
Validation lane: lane 1, home `/tmp/hs-val-slider` (left in place; `data/results.json`
holds the four interaction passes + `done: true`). Shots: `/tmp/slider-*.png`.

## Slider — status: PASSED

shadcn/ui slider: full-width groove (`h-1.5` ≈ 6px, rounded-full, bg-muted) with a
bg-primary fill and a 16px round thumb (border-2 border-primary, bg-background,
ring on hover). Built on gpui-base's four-part primitive: `Slider` (root,
announces value) → `SliderTrack` (press/drag surface, hit height 24px) →
`SliderIndicator` (the groove, sized to the whole travel, `range_style` = fill) →
`SliderThumb` (styled by us, positioned by the shell every frame, `ml(-8)`
centering per the primitive's reference pattern).

### Feature checklist (all verified without eyes)

| Feature | How verified |
|---|---|
| Structure passes check | `herdr-app check` → `check passed` on the copied mod folder |
| Groove renders (bg-muted, 6px, rounded) | px runs on `/tmp/slider-dark.png` y=184-189: groove `#27272a` (dark muted) x 774-1244, window bg `#09090b` |
| Fill reflects value (bg-primary) | value 50 → fill `#fafafa` spans x 294-765 = 50.0% of groove 294-1244 (`px.py runs`) |
| Thumb renders (16px, border-primary, bg-background) | pixel sampling around x 763-780 y 186: 2px `#fafafa` border over `#09090b` core |
| Drag changes value | xdotool mousedown→mousemove→mouseup on the track; `results.json` `\"drag-release\": true`; readout OCR `value 61` after a drag to 60%; fill re-measured ending x 865 (60%) |
| Click-to-position (track press) | click at 10.5% of groove → readout updated, fill ends x 394 (11%) |
| Range slider (two thumbs) | state created with tuple `[25,75]`: fill x 532-1003 = 25%-75%; dragging the end thumb right → `\"range-release\": true`, readout `25-85`, fill now ends x 1094 (84.7%) |
| min / max / step | `SliderState.new({min:10,max:50,step:10})`: initial 20 renders at 24.4% of groove; click at 92% of groove → value snapped to **50** (`\"step-snap\": true`, readout `value 50`) — not 46.8, proving step snapping |
| Disabled renders dimmed | groove at half opacity: dark `#18181a` (50% `#27272a` over bg), light fill `#88888b` (50% `#18181b` over white) — px runs y=256 in both themes |
| Disabled blocks interaction | drag attempt across the disabled groove: `disabled-moved` key ABSENT from results.json, readout stayed `value 40`, fill end unchanged at x 669 in shots before/after |
| Thumb hover → ring | pointer parked on thumb: border pixels changed `#fafafa` → `#d4d4d8` (ring) in `/tmp/slider-hover.png` samples |
| Both themes | dark (above) and light (`appearance:\"light\"`): fill `#18181b`, groove `#f4f4f5`, bg `#ffffff`, disabled fill `#88888b` — px runs on `/tmp/slider-light.png`; light-theme click interaction also verified (readout `value 11`, fill 11%) |

### Skipped features

- **Keyboard / arrow-key adjustment** — no key events are wired on Slider parts
  (events fire only on `div`/`h_flex`/`v_flex` and `Button, Link, Checkbox,
  Switch, Radio, Toggle, Tabs, Tab`), and the shell positions the thumb, so a
  script-side key handler could not move it. Needed Herdr API: `on_key_down`
  wired on `SliderTrack`/`SliderThumb`, or step/up/down methods on
  `SliderState`.
- Nothing else skipped. Logarithmic scale exists on the primitive
  (`SliderState.new({scale:\"logarithmic\"})`) but shadcn has no such option, so
  the factory doesn't expose it — mods can pass it when creating the state.

## Public API

`shadSlider(opts)` (export as `Slider`):

- `state: SliderState` — retained state, created **once in `init`** via
  `SliderState.new({ min, max, step, value })`; create it with a tuple value
  (`[25, 75]`) to get a two-thumb range slider (thumb count is read from the
  state at render, like shadcn reads `value.length`).
- `orientation?: \"horizontal\" | \"vertical\"` — vertical grows from the
  bottom (`axis(\"vertical\")` on all four parts).
- `thumbSize?: number` (default 16), `trackHeight?: number` (default 6),
- `verticalHeight?: number` (default 176 = shadcn min-h-44),
- `disabled?: boolean` — dims to 0.5 opacity and `disabled(true)` on the track
  blocks the drag,
- `aria?: string`, `tooltip?: string`.

The mod owns the value: read `state.value()`, register `state.on(\"change\"/
\"release\", (v, cx) => …)` (the callback's own `cx`).

## Needs for the coordinator

- `src/index.ts`: add `export { shadSlider as Slider } from \"./slider\";` and
  `export type { SliderOptions, SliderOrientation } from \"./slider\";`.
- `src/slider.ts` re-exports `tokens` (`export { tokens } from \"./tokens\"`)
  ONLY so a single-group esbuild bundle carries the tokens for mini-demos;
  harmless to keep, droppable when bundling from `index.ts`.
- No `tokens.ts` changes needed.
- Tooling observation (evidence integrity): `tools/px.py ocr` writes a fixed
  temp file `/tmp/.px-ocr.png`; concurrent builder lanes race on it — I OCR'd
  another group's upscaled image mid-run (pixel `runs`/`sample`/`find` read
  the PNG directly and are unaffected). Suggest a per-pid temp name. Also
  observed: the app auto-installs the shipped mods into a lane home when the
  `validate` layout loads — harmless, worth knowing for other groups.
