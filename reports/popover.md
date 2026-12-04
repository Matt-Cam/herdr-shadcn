# Report: popover group (Popover, HoverCard, Collapsible)

Builder file: `src/popover.ts` · mini-demo: `tools/mini/popover/` ·
lane home kept at `/tmp/hs-val-popover` (lane released). All colors resolved
through `tokens()` at render time; nothing hardcoded except the 8x8 magenta
origin marker in the mini-demo (a test-harness locator, not part of any
component).

## Popover — passed

shadcn/ui popover mapped onto gpui-base's `Popover`: the primitive owns the
press, anchoring, outside-press and Escape dismissal; the trigger and the
surface are plain styled elements (as shadcn's `Trigger`/`Content` are).

Feature checklist:

| feature | evidence |
|---|---|
| controlled open (trigger press → `onOpenChange(true)`) | `results.json` `popover-open: true` after xdotool click on the trigger (screen 516,244) |
| content renders in layer above window | OCR of shot: "Create project / Press outside or Escape to dismiss." below trigger; surface box measured `px.py runs` → x 294-580 (288px = w-72), border `#27272a`, bg `#09090b` (dark) |
| outside press closes | `popover-close-1: true` after click at (862,790); `px.py diff` between open/closed shots = 3115 px confined to the content box |
| Escape closes | `popover-close-2: true` after `xdotool key Escape`; OCR shows content gone |
| `cx.notify()` reaches inside an open surface | "Inc inside" Button inside the open content increments a counter; `popover-notify-inside: true`, OCR shows "Count: 1" inside the still-open surface |
| uncontrolled (self-managed from `defaultOpen`) | second popover with `defaultOpen: false`: press → `popover-uncontrolled-open: true`, OCR "Owns its own open state." |
| `defaultOpen: true` starts open, no spurious `on_open_change` | fresh instance (new tab): content OCR-visible at once; first-ever results file after one trigger press contained only `popover-open` (no startup key) |
| outline trigger hover (bg → accent) | `px.py sample` (354,154): `#09090b` → `#27272a` with pointer over it (dark); `#ffffff` → `#f4f4f5` (light) |
| light theme | border `#e4e4e7` + bg `#ffffff` measured on the open surface (px.py runs: x 293/580 = e4e4e7, with shadow gradient eeeeee→fcfcfc); dark: border `#27272a` |
| check | `herdr-app check` passed (headless, default palette) |

Public API (`shadPopover`):

- `id: string | number` (required, one per popover)
- `trigger: Element` — shown while closed; pressing it opens
- `content: Element` — usually `shadPopoverContent(...)`
- `open?: boolean` — controlled open (setting it at all = controlled)
- `defaultOpen?: boolean` — initial open, uncontrolled mode
- `onOpenChange?: (open: boolean, cx) => void` — trigger press, outside press, Escape
- `anchor?: Anchor` — default `top_left`
- `overlayClosable?: boolean` — outside-press closes, default true
- `mouseButton?: MouseButton` — default `"left"`

Helpers: `shadPopoverContent({ id?, width=288, gap=8, children })`
(shadcn w-72/rounded-md/border/bg-popover/p-4/shadow-md; gap 8 is a
convenience — shadcn has none, pass 0 for exact fidelity),
`shadPopoverHeader()` (flex-col gap-1 text-sm), `shadPopoverTitle(text)`,
`shadPopoverDescription(text)` — mirroring shadcn v4's
PopoverHeader/PopoverTitle/PopoverDescription.

Skipped / partial:

- Trigger = a `Button` primitive swallows the press (verified: presses on a
  `Button.new()` trigger never reach `on_open_change`). shadcn's own demos
  use a Button as trigger, so the factory takes a caller-built trigger
  element; the mini-demo draws the outline Button look on a plain `div`.
  Needed Herdr API for the shadcn-exact form: a way to hand an existing
  Button (or any press-owning component) to `Popover.trigger(...)`.
- Anchoring is 0px offset from the trigger (no `sideOffset`); clamped into
  the window by the primitive. shadcn's 4px gap needs a `sideOffset`-style
  primitive option.
- Open/close animations (shadcn's fade/zoom) — no such animation API on the
  primitive; `transition`/`spring` exist but drive properties of a painted
  element, not a surface's appearance. Not attempted.

## HoverCard — passed

shadcn/ui hover-card on gpui-base's `HoverCard`: it owns its own open state
(there is nothing to control), only delays are settable. shadcn defaults
(700ms open / 300ms close) are the factory's defaults; the demo uses
`openDelay: 200` like shadcn's own docs demo.

Feature checklist (pixel evidence only — `on_open_change` never fires by
design, verified against the cheatsheet):

| feature | evidence |
|---|---|
| appears after pointer rest | pointer parked on "@vuejs" trigger 1.3s → OCR shows "@vuejs / The official Vue.js account. / Joined December 2013."; baseline shot (pointer away) had none |
| card surface styling | 256px wide (w-64), border `#27272a`, bg `#09090b`, shadow, rounded (measured with px.py runs) |
| stays open when pointer crosses onto the card | pointer moved onto card center: still open 1s+ later (OCR) — close_delay crossing works |
| closes after pointer leaves trigger+card | pointer moved far away: closed after ~300ms (early shot still open, late shot empty) |
| light theme | card text OCR-visible on rest; card bg/around `#ffffff`, border `#e4e4e7` measured |

Public API:

- `shadHoverCard({ id, trigger: Element, content: Element, anchor? = top_center, openDelay? = 700, closeDelay? = 300 })`
- `shadHoverCardContent({ id?, width = 256, gap = 8, children })`

Skipped / partial:

- `on_open_change` on HoverCard is accepted by the primitive but never
  called (open state can't change between its own renders — from the
  declare docs). Not relied on; nothing lost for shadcn parity.
- shadcn's `openDelay`/`closeDelay` props map 1:1; no other features exist
  on the shadcn side to port.

## Collapsible — passed

shadcn's Collapsible is unstyled primitives (Root/Trigger/Content); our
primitive (`Collapsible`) is a pure render gate. The factory keeps the gate
controlled (mod owns open state) — shadcn's is uncontrolled, so this
difference is documented here rather than hidden: pass `open` from your
state and store `onToggle`'s value back.

Feature checklist:

| feature | evidence |
|---|---|
| gate: content renders only while open | OCR of gated rows "@radix-ui/colors", "@radix-ui/icons" present when open, absent when closed (shot before/after) |
| always-visible children unaffected | "@peduarte starred 3 repositories" + first row visible in both states |
| toggle control | trigger click → `collapsible-open: true`; click again → `collapsible-close: true` (`results.json`) |
| chevron direction follows state (down open / right closed) | OCR of the same button: "Toggle >" closed vs "Toggle Vv" open (chevron svgs swapped by state; runtime has no rotation) |
| trigger hover | sampled bg `#27272a` → `#212124` (secondary at 80% alpha) with pointer over it |
| trigger focus ring | after activation, 1px border around the trigger sampled in the ring color family (`dcdce0`≈ring over white) |
| disabled: renders dimmed AND blocks interaction | 3 clicks on the disabled trigger: bg sampled `#18181a` (50% secondary over bg) in dark / `#f9f9fa` in light; the result key it would flip (`collapsible-disabled`) never appeared; gated "never-renders" row absent in OCR |
| light theme | all rows/trigger OCR-visible in light; disabled row `#f9f9fa` sampled |

Public API:

- `shadCollapsible({ id?, open: boolean, content: Element, children? })` — the gate
- `shadCollapsibleTrigger({ id, label? | child?, open, onToggle(open, cx), variant? = "secondary" | "ghost" | "outline", size? = "default" | "sm", chevronDown?: Element, chevronRight?: Element, disabled?, aria? })` — Button-based toggle; chevrons are icon elements the mod supplies (ship two svgs and pass `svg("mods/<mod>/chevron-down.svg")` — svg paths resolve from the app home, tinted by the surrounding text color)
- no `CollapsibleContent` factory: shadcn's is unstyled, the content element is the mod's own

Skipped / partial:

- Rotation animation of the chevron (shadcn rotates 90°): the runtime has
  no element rotation. Swapping two chevron icons is the honest stand-in.
  Needed API: a `rotate` element method or an animated icon option.
- shadcn's uncontrolled mode + `defaultOpen`: the primitive has no
  `default_open` for Collapsible (gate is render-only). Controlled is the
  mapping; documented above.

## tokens.ts / index.ts needs for the coordinator

- None required — all colors resolve from existing tokens.
- `index.ts` will need (next wave, when integrating):
  `export { shadPopover, shadPopoverContent, shadPopoverHeader, shadPopoverTitle, shadPopoverDescription, shadHoverCard, shadHoverCardContent, shadCollapsible, shadCollapsibleTrigger } from "./popover"`
  plus the option types. `src/popover.ts` re-exports `tokens`/`with_alpha`
  so the mini-demo bundle is self-contained; drop that line if index.ts
  exports them.

## Runtime findings other groups may need (verified live)

- `Popover`/`HoverCard`/any slot component must sit in FLOW inside an
  absolutely placed container; an `.absolute()` trigger leaves the
  component's own bounds empty and its press region dead. Chaining
  `.absolute()` directly on the slot component itself also misplaces its
  children (~119px right in our case).
- `v_flex` children center on the cross axis; add `.items_start()` on
  containers that must left-align rows.
- A `Button` used as a Popover trigger swallows the press (on_open_change
  never fires). Use a plain styled div/element.
- Mod hot-reload stopped working mid-session; creating a fresh tab with
  `tab.new` is the reliable way to load a changed mini-demo.
- `svg()` with `stroke="currentColor"` (the shipped lucide format) renders
  correctly and inherits text color.
- Screen coords for xdotool: window pos (getwindowgeometry) + shot coords;
  an 8x8 magenta marker at the mod root's corner gives the mod origin.

## Verification loop summary

- `npx tsc --noEmit` → no errors in `src/popover.ts` (checked each iteration)
- `herdr-app check` on the copied mod → `check passed` (after every source change)
- esbuild bundle → `tools/mini/popover/herdr-shadcn.js` (5.2kb)
- Live lane 4 (Xvfb :104, /tmp/hs-val-popover), dark + light both verified
- Interactions via xdotool; every claim backed by `results.json` keys,
  `tools/px.py` pixel measurements or OCR
- Final `results.json`: all 7 expected keys + `done: true`; stray
  `popover-close-3/4` are additional legitimate outside-press closes from
  the light-theme phase
