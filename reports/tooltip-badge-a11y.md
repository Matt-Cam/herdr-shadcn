# Report: tooltip-badge-a11y group (Tooltip)

Builder file: `src/tooltip-badge-a11y.ts` · mini-demo:
`tools/mini/tooltip-badge-a11y/` · lane home kept at
`/tmp/hs-val-tooltip-badge-a11y` (lane released; `results.json` has
`done: true` and `tooltip-sweep.json` holds the element-kind dump for
inspection). The component has no colors of its own — the label's surface,
border, radius and spacing are the shell's, themed by the runtime — so
nothing goes through `tokens()` and nothing is hardcoded (the mini-demo's
own chrome uses `tokens()`; its 8x8 magenta marker is a test locator, not a
component).

## Tooltip — passed

shadcn/ui's tooltip mapped onto the runtime's own `.tooltip(text)` element
method: half a second of pointer rest on the element shows the shell's
label, placed against the element and flipped/clamped into the window by
the shell. `shadTooltip` is the whole component: `child` is the trigger,
`text` the content.

**Important correction to the group note:** the shell's tooltip layer
**does** render under the lane's Xvfb display. The claim "the shell tooltip
layer does not render under Xvfb" is false on this build (it does not
render during headless `herdr-app check`, which has no display at all —
that is likely where the note came from). The label was therefore verified
visually, not waived:

Feature checklist:

| feature | evidence |
|---|---|
| chained call on a `Button` renders | pointer rested 1.2s on the direct Button (screen 566,250): OCR of the rest shot shows "Chained directly: this is shadcn's tooltip on a Button." (text that exists nowhere in the static demo); `px.py diff` vs the non-rest shot = 767 px in the band below the button (x 410-726, y 166-188) |
| chained on plain `div` | rest on the "a div with a tooltip" row in light: OCR "Chained on a plain div." + 254 px diff (x 410-556, y 198-220) |
| chained on `h_flex` / `v_flex` | rendered rows OCR-visible; zero "not wired" warnings in the check output/app log for them (the warning the shell itself emits for unwired kinds proves the others are wired) |
| wrapper path (unwired kinds) | rest on the wrapped Checkbox (screen 464,448): OCR "A Checkbox cannot carry the hover itself; this div does." — the wrapper div carries the hover |
| label disappears when the pointer leaves | rest shot vs pointer-away shot (1.2s later): 490 px diff confined to the label band under the checkbox (x 308-608, y 364-386); OCR of the away shot has no label |
| appears only after rest (~0.5s), not instantly | shots taken right after tab load / with the pointer elsewhere show no label (baseline OCR); labels appear only in shots taken ≥1.2s into a rest |
| wrapped element stays fully interactive | xdotool clicks: `results.json` `tooltip-button-click`, `wrapped-checkbox-toggles`, `wrapped-switch-toggles` all true; the chained-on-Button still activates, the wrapped Checkbox/Switch still toggle (and re-render their `primary` fill: `#fafafa` sampled in dark, `#18181b` in light) |
| themed label surface | `px.py runs` across the label band: dark = surface `#09090b`, border `#27272a`; light = surface `#ffffff`, border `#e4e4e7` — the theme's own popover-style colors, resolved by the shell |
| light theme | whole demo OCR-visible in light (see above rows); same interactions verified in both themes |
| check | `herdr-app check` → `check passed` on the exact final build; the only tooltip warnings in its output are the 7 raw sweep rows (expected — see sweep below) |

Public API (`shadTooltip`):

- `child: NativeElement` — the trigger. Consumed: build it for this call.
- `text: string` — the label. A string only; the shell's layer rebuilds
  from a string and takes no element.
- `direct?: boolean` — chain the label on `child` itself instead of
  wrapping it. Only honest when `child` is a plain `div`, `h_flex` or
  `v_flex`, or a `Button` (the kinds the shell wires `tooltip` on). On
  anything else the call is accepted, the shell logs
  "`tooltip` is not wired on a …" and the label never shows — which is why
  **wrapping is the default**.
- `aria?: string` — screen-reader label for the element that carries the
  hover. A tooltip is pointer-only (the shell never announces it), so name
  the element itself when its content doesn't. Applied only when passed;
  an element's own label is never overwritten.

`src/tooltip-badge-a11y.ts` re-exports `tokens`/`with_alpha` so the
mini-demo bundle is self-contained; drop that when index.ts exports them.

## Sweep findings — which elements accept `.tooltip` (by test)

Rendered raw `.tooltip()` chains on eleven kinds and read the shell's own
verdict from the check output and the lane's app log (the shell emits
`WARN …: 'tooltip' is not wired on a <Kind>: it needs an element the shell
owns the hover listeners of, which today is a plain 'div', 'h_flex' or
'v_flex' and a 'Button'. Wrap it and write 'tooltip' on the wrapper` for
every unwired chain, at every render pass — 135 such lines in the lane
log, exactly 5 kinds × 27 passes, none from any `shadTooltip` element):

- **Wired (label shows):** `div`, `h_flex`, `v_flex`, `Button`
- **NOT wired (accepted, warned, never shows):** `Link`, `Checkbox`,
  `Switch`, `Radio`, `Toggle`, `Input`, `svg`

Two corrections to the group notes follow from this:

1. `Link` does **not** accept `.tooltip` (the note claimed it did). Wrap
   it, like any other unwired kind.
2. Elements expose **no kind marker** a script can read: the dump button
   wrote `tooltip-sweep.json`, and every factory's object — `div()`,
   `h_flex()`, `Button.new(id)`, `Link.new(id)`, … — has the identical
   runtime shape (own keys `["__id"]`, constructor `Object`, the same
   prototype method list). A helper therefore cannot detect what it was
   handed; that is why `shadTooltip` wraps by default and makes
   direct-chaining an explicit, caller-asserted opt-in rather than a
   detection it cannot perform.

## Skipped / partial (vs shadcn/ui's tooltip)

- `delayDuration` (shadcn default 700 ms; runtime fixed at ~500 ms).
  Needed Herdr API: a delay option on the shell's tooltip.
- `side` / `sideOffset` / `align` / `alignOffset` / `avoidCollisions` —
  placement is entirely the shell's (flipped and clamped to the window);
  no align or offset exists to pass. Needed API: placement options on the
  shell tooltip.
- Element content (`TooltipContent` as arbitrary styled element): the
  shell's tooltip takes a string, period (its layer rebuilds from a string
  once per frame). For rich hover content the honest component is the
  popover group's `HoverCard`; the gap is noted rather than faked here.
- `TooltipProvider` — nothing to provide (no shared config exists in the
  runtime); not a feature, not a gap.
- Open state / `onOpenChange` — shell-owned, no callbacks; not reachable.
- `aria-describedby` linking trigger to content: no such runtime API. The
  opt-in `aria` (accessibility_label) is the pointer-vs-reader split the
  runtime itself documents ("a tooltip is not a substitute for
  accessibility_label").
- Keyboard focus showing the tooltip (shadcn shows it on focus): the
  tooltip layer is pointer-driven only. Needed API: a focus-triggered mode.

## tokens.ts / index.ts needs for the coordinator

- tokens: none — the component draws nothing; the label is shell-styled.
- `index.ts` will need:
  `export { shadTooltip } from "./tooltip-badge-a11y"` plus
  `export type { TooltipOptions } from "./tooltip-badge-a11y"`; the file's
  `tokens`/`with_alpha` re-export exists only for the self-contained
  mini-demo bundle and can be dropped in favor of index.ts's own exports.

## Runtime findings other groups may need (verified live)

- The shell's tooltip layer DOES render under the lane Xvfb displays —
  tooltips can be verified visually (rest ≥0.5s, shot, OCR/diff), not
  waived. The "does not render under Xvfb" group note is wrong for this
  build; it does not render only under display-less `herdr-app check`.
- `tooltip` is wired on `div`/`h_flex`/`v_flex`/`Button` and nothing else
  tested (`Link`, `Checkbox`, `Switch`, `Radio`, `Toggle`, `Input`, `svg`
  all log "not wired" and never show). An unwired chain does NOT throw —
  check still passes — so a bad tooltip is silent except for the app log.
- Element objects carry no kind marker (identical shape across all
  factories); scripts cannot detect an element's kind.
- The "not wired" warnings (and presumably other materialize warnings)
  appear in `herdr-app check`'s stdout as well as the lane app log — check
  output is a cheap wired/unwired oracle for other groups.
- `herdr-app shot` run without `DISPLAY`/`HERDR_APP_HOME` connects to the
  default app home and shoots *that* instance's window — always set both
  env vars explicitly for lane shots.
- The app creates a per-mod `data/<mod-name>/` scratch dir on load; a
  mod writing `data/results.json` at the app-home root is unaffected.

## Verification loop summary

- `npx tsc --noEmit` → zero errors for `src/tooltip-badge-a11y.ts` (repo
  clean at the end)
- `herdr-app check` → `check passed` after every source change (ran 4×)
- esbuild bundle → `tools/mini/tooltip-badge-a11y/herdr-shadcn.js` (1.4 kb)
- Live lane 1 (Xvfb :101, /tmp/hs-val-tooltip-badge-a11y), dark + light
  both verified: OCR, `px.py` sample/runs/diff on rest vs away shots
- Interactions via xdotool; every claim backed by `results.json` keys,
  pixel diffs or OCR
- Final `results.json`: all 4 expected keys + `done: true`
