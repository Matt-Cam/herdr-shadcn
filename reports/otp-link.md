# Group report — otp-link

Component: **InputOTP** (src/otp-link.ts, factory `shadInputOTP`, export as `InputOTP`)
and **Link** (same file, factory `shadLink`, export as `Link`).
Group demo: `tools/mini/otp-link/` (mod.json, main.js, herdr-shadcn.js bundle).
Validation lane: lane 2, home `/tmp/hs-val-otp-link` (left in place; `data/results.json`
holds all seven interaction passes + `done: true`; both canaries — `otp_disabled_fired`,
`link_disabled_fired` — absent, verified by absence after targeted clicks). Shots:
`/tmp/otp-dark.png`, `/tmp/otp-mid3.png`, `/tmp/otp-after-bs.png`, `/tmp/otp-light.png`,
`/tmp/otp-light-active.png`, `/tmp/link-light-*.png`, `/tmp/link-relaid.png`.

## InputOTP — status: PASSED

shadcn/ui InputOTP: one bordered 36px cell per digit (h-9 w-9, gap-2, rounded-md,
border-input, dark:bg-input/30), the active cell ringed with `ring`, a h-4 w-px
bg-foreground blinking caret, destructive borders when invalid, half-opacity +
blocked keyboard when disabled. Built directly on gpui-base's `OtpInput`: the shell
draws the cells from the retained `OtpState` every frame; this factory only supplies
the three style templates (`cell_style` / `cell_active_style` / `caret_style`) and the
row layout (`.flex().gap(8)`). The mod creates the `OtpState` once in `init` (never in
render) and owns the value.

### Feature checklist (all verified without eyes)

| Feature | How verified |
|---|---|
| Structure passes check | `herdr-app check` → `check passed` on the copied mod folder (after moving `accessibility_label` off the OtpInput — see quirks) |
| Cells render (36px, border-input, gap-8, rounded) | px runs on `/tmp/otp-dark.png` y=210-244: 1px `#27272a` borders at x 293,328 / 337,372 / 381,416… = 36px cells + 8px gap; cell bg `#121215` ≈ 30% `#27272a` over `#09090b` |
| Digits render as typed | click + xdotool key 1..6: glyph pixels in cells 1-3 of `/tmp/otp-mid3.png`, cells 4-5 of later shots; OCR readout `main code: '1234'` |
| Typing changes state (`change`) | `results.json` `"otp_change": true` (probe sequence showed change events at every digit) |
| Progress observable (length 3) | `results.json` `"otp_typing": true` (fires at the third digit) |
| `complete` on last digit | `results.json` `"otp_complete": true` after the 6th key |
| Backspace deletes | probe: change events at lens 1,2,3,2,1 for 3 digits + 3 backspaces; `"otp_backspace": true`; cells empty + readout `''` in `/tmp/otp-after-bs.png` |
| Active cell ringed (data-active: border-ring) | `/tmp/otp-mid3.png` (3 digits typed): cell 4 borders `#d4d4d8` (ring), all others `#27272a`; light: `/tmp/otp-light-active.png` cell-4 border `#d4d4d8` over `#e4e4e7` cells |
| Masked mode (bullets, value readable by script) | masked state `OtpState.new(6,{value:"424242",masked:true})`: 4-px bullet glyphs in all 6 cells (px scan); click + backspace + type 9 → `"otp_masked_typing": true`, readout `masked value: '424249'` |
| Invalid state (border-destructive) | `invalid: true` with value "12": borders `#7f1d1d` (dark) at y=227 x 1157+, `#dc2626` (light) — exact destructive tokens |
| Disabled renders dimmed | disabled code (value "000000"): borders `#1b1b1c` ≈ 50% `#27272a` over bg, glyphs present but dimmed; light: `#efeff1` ≈ 50% `#e4e4e7` over white |
| Disabled blocks typing | click disabled code center + keys 7,8,9: `otp_disabled_fired` canary ABSENT from results.json, cells still "000000" |
| cellSize / gap options | 4-digit OTP with `cellSize: 32, gap: 6`: 32px cells + 6px gaps (px runs y=282-306), prefilled "1234" glyphs in all 4 cells |
| Keyboard focus follows clicks | ring moves to the next empty cell after every digit (shot series); click on a different code moves the ring there |
| Both themes | dark: borders `#27272a`, bg `#09090b`, cell fill `#121215`, ring `#d4d4d8`, destructive `#7f1d1d`; light (`appearance:"light"`): borders `#e4e4e7`, bg `#ffffff`, cell fill `#f7f7f8`, ring `#d4d4d8`, destructive `#dc2626` — px samples on `/tmp/otp-light.png` |
| Accessibility label | `aria` option rides on a wrapping div (base's OtpInput has no `accessibility_label` builder — the call is dropped with a warning); check passes without warnings |

### Skipped features (InputOTP)

- **Blinking caret** — declared per spec (`caret_style` 1px × 16px bg-foreground, the
  primitive's own reference pattern), but **not observable in the Xvfb lane**: 25+
  shots (including 10-shot bursts right after a keystroke, and diagnostic 8px×30px
  and 2px widths) never showed a caret column in the active empty cell. The blink
  runs on a native timer that raises no script event, so the factory cannot drive
  or prove it beyond declaring the template. The active-cell ring does show where
  typing goes. Needed to verify: a real display, or an API/test hook exposing the
  caret's blink state.
- **Joined-box look** (shadcn's `border-y border-r first:rounded-l-md
  last:rounded-r-md`, i.e. one connected frame with rounded outer corners) — the
  three style templates apply to **every** cell alike; there is no per-index cell
  hook. Each cell therefore gets its own full border + rounded_md (six separate
  boxes, shadcn colors/geometry otherwise exact). Needed Herdr API: per-cell index
  in the `cell_style`/`cell_active_style` callbacks, or first/last pseudo-states.
- **Grouping / separator** (`InputOTPGroup` + `InputOTPSeparator`, "123 456") —
  the primitive offers no grouping ("the groups would be boxes the shell invents,
  with no template to say what they look like"). A mod can fake it only by placing
  a styled div between two separate OtpInputs — not the one-editor behavior shadcn
  has, so not shipped. Needed Herdr API: group templates or inter-cell spacers on
  OtpInput.
- **`maxLength` option on the factory** — the length is fixed in
  `OtpState.new(length)` (the mod's init), not at render time; exposing it here
  would invite creating states in render (illegal) or silently ignoring changes.

## Link — status: PASSED

shadcn/ui's link: `text-primary` (no size — inherits the surrounding text),
underline on hover (`underline-offset-4` — see skipped), half-opacity + blocked
activation when disabled. Built on gpui-base's headless `Link`, which owns the
activation and focus/disabled/selected state; this factory styles it. `href` is the
absolute http(s) target the base layer opens through the system browser.

### Feature checklist (all verified without eyes)

| Feature | How verified |
|---|---|
| Structure passes check | `herdr-app check` → `check passed` |
| Renders in shadcn colors | dark: link text `#fafafa` (primary) at y 379-387; light: `#18181b` — 22 dark-text px sampled at y=383 on `/tmp/otp-light.png` |
| Activation (click) | click on "herdr.dev" → `results.json` `"link_click": true` (via `.on_click`, wired on Link) |
| href wired to system browser | app log (`/tmp/hs-lanes/lane2.app.log` 21:28:25-26): base tried `xdg-open`, `gio`, `gnome-open`, `kde-open`, dbus — the documented open path, each failing only because the bare Xvfb lane has no desktop (no browser spawned; expected in a lane) |
| Arbitrary child content | link with `child: div().child("custom child link")`: renders (OCR) and activates — click → `"link_child_click": true` |
| Hover underline (hover:underline) | pointer parked on l1: `#fafafa` line 68px x 293-360 at y 391 (dark) and `#18181b` 68px (light); line ABSENT when the pointer moves away (verified after repaint settles) |
| Disabled renders dimmed | disabled link at 0.5 opacity (light shot: text sampled at ~50% `#18181b` over white ≈ `#8c8c8d`) |
| Disabled blocks activation | click directly on "disabled" text center → `link_disabled_fired` canary ABSENT from results.json |
| Both themes | hover underline + text color verified in dark AND light (see above) |

### Skipped features (Link)

- **`underline-offset-4`** (shadcn paints the hover underline 4px below the
  baseline) — no underline-offset/decoration-thickness API on elements; the hover
  underline hugs the baseline instead. Needed Herdr API: an
  `underline_offset`/text-decoration-position builder.
- **`child` element-box sizing (base-layer quirk, observed, not a shadcn gap)** —
  a Link whose `child` is a bare `div()` gets an element box ~50px wider than its
  text (probe: text 394-467, underline/hit box 393-517), which covered the neighbor
  to its right in the demo row (a `h_flex` child instead measured *narrower* than
  its text). The demo works around it by ordering; the factory keeps `child`
  (activation + rendering are correct, only the hit box is loose). Worth a
  coordinator note: prefer `label` unless arbitrary content is required.

## Public API

`shadInputOTP(opts)` (export as `InputOTP`):

- `state: OtpState` — retained state, created **once in `init`** via
  `OtpState.new(length, { value?, masked? })`; length 1..64, fixed at creation.
- `cellSize?: number` (default 36 = shadcn h-9 w-9),
  `gap?: number` (default 8 = shadcn gap-2),
- `disabled?: boolean` — dims to 0.5 opacity and `disabled(true)` blocks the
  keyboard,
- `invalid?: boolean` — destructive cell borders (and destructive active ring)
  instead of input/ring,
- `aria?: string` — accessibility label, carried on a wrapping div (see quirks).

The mod owns the value: `state.value()`, `state.set_value()` (unfiltered),
`state.set_masked()`, `state.focus()`, and `state.on("change" | "complete" |
"focus" | "blur", (e, cx) => …)` with the callback's own `cx`. There is no
`submit` event and no event for the caret blink.

`shadLink(opts)` (export as `Link`):

- `id: string | number` — required by gpui-base (one per link),
- `href: string` — absolute http(s) URL opened by the system browser on activation,
- `label?: string` / `child?: Element` — text label or arbitrary content,
- `disabled?: boolean` — 0.5 opacity + blocked activation,
- `aria?: string` — defaults to the label.

`on_click` and the other wired events chain on the returned element (the demo
does exactly that for its interaction tests).

## Base-layer quirks found while validating (worth knowing)

- `OtpState.on("change")` fires for every edit **except the edit that empties the
  code** — probed live: 3 digits + 3 backspaces → change events at lengths
  1,2,3,2,1 and nothing for the final 0. Scripts must not rely on observing an
  empty value through `change`.
- `accessibility_label` on `OtpInput` is recorded, then dropped with a
  materialize warning ("not a OtpInput method") — use a wrapping div (done here).
- Retained `OtpState` (and its digits) **survives bundle hot-reloads**; a fresh
  validation run should backspace/clear before asserting on typed values.
- `readTextFile` resolves `null` (does not reject) for missing files —
  `JSON.parse(null)` yields `null`; the mini-demo skeleton's restore path must
  guard (my first pass hit exactly this: every `pass()` threw "cannot set property
  of null", visible only in the lane app log).

## Needs for the coordinator

- `src/index.ts`: add
  `export { shadInputOTP as InputOTP, shadLink as Link } from "./otp-link";` and
  `export type { InputOTPOptions, LinkOptions } from "./otp-link";`.
- `src/otp-link.ts` re-exports `tokens` (`export { tokens } from "./tokens"`)
  ONLY so a single-group esbuild bundle carries the tokens for mini-demos;
  harmless to keep, droppable when bundling from `index.ts`.
- No `tokens.ts` changes needed — input, ring, destructive, primary all resolve.
- SKIPPED.md candidates: InputOTP caret (unverifiable headlessly), joined-box
  look, grouping/separator; Link underline-offset.
