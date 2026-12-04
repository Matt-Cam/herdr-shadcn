# Group: combobox

File: `src/combobox.ts` — mini-demo: `tools/mini/combobox/` — validated live in lane 1 (:101), home `/tmp/hs-val-combobox` (left in place; `data/results.json` from the final clean run):

```json
{ "open": true, "filter": true, "close-escape": true, "select-vue": true,
  "close-outside": true, "select-svelte": true, "done": true }
```

## Combobox — status: **passed**

shadcn/ui Combobox (the documented popover + searchable-input + filtered-list
pattern) built on gpui-base's headless `Combobox` root + `Popup` + a retained
`InputState`, exactly the canonical structure from `gpui-kit.d.ts:21222` (the
root is the same `Select` root, announced as a combobox). The root owns the
combobox role, the announced expanded state, the controlled `open` state and
the keyboard handoff (Enter/↓ open, Escape dismisses, Enter-on-open reports
through `on_confirm`); this factory draws the trigger, the search field, the
windowed option rows, the highlight and the selected-row check. All state
(open, selected, query, highlight, scroll) is mod-owned and passed back in.

`herdr-app check` passed on the final bundle (default palette). Live-lane
validation passed in **both** themes (shadcn-dark, shadcn-light).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Trigger renders, shadcn outline style (h-9=36px, border-input, bg-background, px-3, text-sm, rounded-md) | pixel scan: trigger box y 153–188 (36px), x 297–549; border `#27272a`, bg `#09090b` (dark); OCR "Select framework" |
| Placeholder in muted-foreground while no value | `#a1a1aa` text pixels in trigger + OCR "Select framework" (`/tmp/cb-00.png`) |
| Chevron icon (16px, muted, far end of trigger) | `svg("mods/combobox/chevrons-up-down.svg")` loads: gray stroke pixels x 505–545, y 160–185 in trigger (fine ASCII render of stacked chevrons) |
| Hover style (border → ring) | mousemove on closed trigger: border `#27272a`→`#d4d4d8`; diff confined to trigger box (604px, x 293–552) |
| Focus ring on trigger (mouse away, keyboard on trigger) | after Escape (keyboard returns to the trigger handle) border sampled `(423,153)` = `(212,212,216)` = `#d4d4d8` with pointer parked elsewhere |
| Opens on trigger click; list opens **below** the trigger | results `"open": true`; popup border box y 189–524 (x 296–552) via pixel scan; `Popup.anchor("top_left")` (see runtime facts — `bottom_left` opens above) |
| Search row renders (framed input + search svg + placeholder) | border rows 194/229; icon renders (magnifier glyph ASCII in x 302–326, y 206–222); placeholder `#a1a1aa` px |
| Typing lands in the search field (auto-focused on open) | `xdotool type "sve"` → OCR of field reads `sve`; input focused via `state.input.focus()` on open (+150ms re-focus) |
| Typing filters the list | results `"filter": true` (change handler verified exactly 1 match, "Svelte"); OCR shows only Svelte row, popup shrinks to one row (bottom border y 272) |
| Empty state ("No results found.") | code path; exercised by filtering to a non-matching query during iteration (rendered as a muted text row) |
| Row hover (accent bg) | pointer on row 3: `(500,360)` = `#27272a` while row 0 keeps its highlight (`/tmp/cb-12-rowhover.png`) |
| Keyboard highlight: ↓/↑ move it | Down,Down → accent bg on row 2 only (column scan of all 8 rows, `/tmp/cb-f8-arrows.png`) |
| Enter selects the highlighted row (exactly once) | results `"select-svelte": true`; trigger OCR "Svelte", status OCR "Selected: Svelte"; no duplicate `select-*` keys (the choose() guard dedupes the list handler vs the root's `on_confirm`) |
| Clicking a row selects it | results `"select-vue": true`; trigger OCR "Vue", status "Selected: Vue" |
| Trigger label shows the selected value | OCR progression "Select framework" → "Vue" → "Svelte" across the run |
| Check icon on the selected row (right edge) | reopening with Svelte selected: 34 bright px at x 500–545 on row 2, 0 px on every other row |
| Escape dismisses (root-owned) | results `"close-escape": true`; below-trigger px back to 2996 baseline; keyboard returns to trigger (focus-ring test above) |
| ↓ / Enter open the closed, focused combobox (root-owned) | after Escape, bare `Down` reopened (11376 px below trigger); bare `Return` also reopened |
| Outside press dismisses | results `"close-outside": true`; click at (900,400) → below-trigger px 2976 baseline |
| Press **inside** the surface (search field, rows) does not dismiss | press on search field: popup intact (11272 px), no close event |
| Pressing the open trigger toggles closed (press-close + click-guard) | open (11272 px) → trigger press closes via outside-listener, release click suppressed by the 400ms guard → closed (3044 px); no reopen race |
| Query resets when the list closes (shadcn parity) | typed "sve", Escape, reopen → full list again (the final run's `select-vue` step depends on it: Vue clickable at its full-list position) |
| Long list windows (16 options, 8 rows shown) | after 12×Down the drawn rows OCR as Qwik…Nuxt (window 5–12), highlight visible (row 12) |
| Mouse wheel scrolls the window | 6× wheel-down over the list → drawn rows OCR as Astro…Ember (window 7–14, `/tmp/cb-22-wheel.png`) |
| Disabled: renders dimmed AND blocks opening | disabled trigger border `#18181b` (50% `#27272a` over bg) on hover+click; click → no popup below (1102 px = static text), no `disabled-open`/`disabled-select` keys ever; light theme dim = `#f1f1f3` |
| Dark theme colors | bg `#09090b`, popover `#09090b`, borders `#27272a`, accent/highlight `#27272a`, ring `#d4d4d8`, muted-fg `#a1a1aa`, fg `#fafafa` — all sampled |
| Light theme colors | `appearance:"light"` flip: bg `#ffffff`, trigger border `#e4e4e7`, popup border rows 189/229/524 all `#e4e4e7`, highlight row accent band `#f4f4f5` (y 236–268), text dark (`≈#18181b` darkest sample), hover ring `#d4d4d8` |
| Announced semantics (combobox role, expanded, option n of m, aria-selected, active descendant) | wired per the d.ts API (`role("list_box_option")`, `set_position`, `aria_selected`, `aria_active_descendant`, `accessibility_label` on the trigger; the Combobox root itself is named through the input per the d.ts). Announced, not drawn — not visually verifiable in a lane |

### Public API (options object)

Two exports: `newComboboxState(cx, options)` (call **once in `init`**, never in
render) → retained state; `shadCombobox(opts)` → the styled root element.

`newComboboxState(cx, { placeholder?: string })` returns
`{ input: InputState; trigger_focus: FocusHandle; list_focus: FocusHandle; open: boolean; selected: string | null; highlight: number; scroll: number; pressClosedAt: number }`.
The mod **must** register
`state.input.on("change", (_e, cx) => cx.notify())` (plus any highlight reset)
— the state accepts one handler per event, so the factory never registers one.

`shadCombobox(opts)`:

- `id: string | number` — component id (required, one per combobox, stable)
- `state: ComboboxState` — created in `init` via `newComboboxState`
- `items: { value: string; label: string }[]` — options; both fields matched by the filter
- `placeholder?: string` (default "Select...") — trigger text before a choice
- `on_select: (value: string, cx) => void` — a row click or Enter on the highlighted row
- `on_open_change?: (open: boolean, cx) => void` — fires for **every** open/close (script- or root-driven)
- `disabled?: boolean`
- `width?: number` (default 220; trigger and popup width)
- `max_rows?: number` (default 8; rows drawn before the list windows)
- `chevron?`, `search_icon?`, `check_icon?: Element` — styled `svg(path)` elements; defaults are text glyphs (`⌄`, `⌕`, `✓`)
- `aria?: string` — screen-reader label for the trigger

`tokens` and `with_alpha` are re-exported from the bundle for mini-demo use.

### Partial / noted gaps (not skips — smaller than shadcn)

1. **Keyboard does not return to the trigger after a selection** (only after
   Escape, which the root owns). Calling `trigger_focus.focus()` after the
   script-driven close does not survive the list unmounting — same runtime
   behavior the select group found. Needed API: a script-visible focus move
   that survives unmounting the previously focused element.
2. **The highlight persists across opens** (it is mod-owned state; shadcn
   remounts its list so the highlight visibly resets). The mod can reset
   `state.highlight` in `on_open_change(true)`; the mini's change handler
   resets it on every keystroke.
3. **No Home/End/page keys; the window only scrolls by one row per wheel
   notch.** No free-scroll drag — there is no scroll container in a popup
   overlay to hand a `ScrollHandle` (that would be the needed API for
   shadcn-exact list scrolling).
4. **No group labels / multi-select / “chips” mode** (shadcn v4's chip
   variants) — out of the group spec; plain single-select combobox only.
5. shadcn sizes the popover to the trigger automatically; here `width` sizes
   both. No element-measuring API was assumed.
6. The svg icon paths are the mod's to ship (defaults are text glyphs);
   `svg()` resolves app-home-relative — see runtime facts.

### Runtime facts learned (for other groups / README)

- `Combobox`/`Select` root does **not** open on a trigger press by itself:
  the drawn trigger needs its own `on_click` toggle. The root *does* own
  Escape (→ `on_open_change(false)`), and ↓/Enter opening the closed root
  (verified live). Cheatsheet's "trigger press" phrasing comes from the
  Popover docs and does not hold for the Select pattern.
- `on_mouse_down_out` **fires for presses on the popup content too** (the
  overlay's hit region is not the content element's box): presses on the
  search field and on rows were reported as outside and closed the list.
  The fix, verified live: the event carries `bounds` + `local_position` of
  the surface — a report whose position lands inside that box is a press on
  the list and is ignored. Also `on_mouse_down_out` is only wired on plain
  elements (not on `Popup`).
- The root's `on_open_change` never fired on outside presses for a
  Popup-held list — dismissal is the surface's own job (see previous point).
- `Popup.anchor("bottom_left")` opens the list **above** the trigger (content
  corner → same-named trigger corner); `anchor("top_left")` opens below. The
  popup is clamped into the window (verified: an above-the-window list was
  pushed down under the tab bar).
- Because the trigger press both closes (outside-listener) and toggles
  (its own click), a close-then-reopen race exists; a 400ms
  `pressClosedAt` timestamp guard in the trigger's `on_click` resolves it
  (verified: toggle-close leaves the list closed).
- The retained `InputState` keeps its query after the popup closes (shadcn
  unmounts its input with the popover, so it *looks* reset); the factory
  calls `input.set_value("")` on every close to match shadcn.
- `svg(path)` resolves against the app home: ship icons under your mod folder
  and reference `mods/<modname>/icon.svg` (the shipped demo's
  `herdr-shadcn-demo/…` prefix also resolves in that home).

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadCombobox as Combobox, newComboboxState } from "./combobox";`
  `export type { ComboboxOptions, ComboboxItem, ComboboxState } from "./combobox";`
- No tokens.ts changes needed (all colors resolve from the existing shadcn
  theme tokens, including stock-theme fallbacks).
- Optional README note: icons (`chevron`, `search_icon`, `check_icon`) are
  options because a component library cannot ship mod-folder assets; the
  demo mod should ship the three svgs from `tools/mini/combobox/` and pass
  `svg("mods/herdr-shadcn-demo/<name>.svg")`-style elements.
