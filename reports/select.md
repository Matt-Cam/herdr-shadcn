# Group: select

File: `src/select.ts` — mini-demo: `tools/mini/select/` — validated live in lanes 5 (:105) and 3 (:103), home `/tmp/hs-val-select` (left in place; `data/results.json` ends `"done": true` from the final clean run).

## Select — status: **passed**

shadcn/ui Select built on gpui-base's headless `Select` root + `Popup` (the canonical
pattern from `gpui-kit.d.ts:21222`): the root owns the combobox role, the controlled
`open` state and the keyboard handoff; this factory draws the trigger, the option
rows, the highlight and the checkmark, and keeps value/open/highlight fully
controlled by the mod.

`herdr-app check` passed (default palette); live-lane validation passed in **both**
themes (shadcn-dark, shadcn-light) with all five interaction tests ending
`"done": true` in `data/results.json`.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Trigger renders, shadcn outline style (h-9, border-input, bg-background, px-3, text-sm, rounded-md) | dark shots; border rows measured at y 191–226 (36px) via pixel scan; border color `#27272a` = dark `input` token |
| `size: "sm"` (h-8) | D trigger border rows y 485–516 = 32px in `/tmp/select-dark1.png` |
| Placeholder in muted-foreground while no value | dim text scan (px > 140) at trigger label position + OCR "Small placeholder" / "Pick a fruit" |
| Chevron-down icon (16px, muted) | `#a1a1aa` pixels at x 547–556, y 206–211 inside trigger (after fixing icon path to `mods/<mod>/…`, see notes) |
| Focus ring on trigger (`ring` token) | `/tmp/select-dark3.png` border sample `(400,191)` = `bdbdc1`≈`#d4d4d8` (dark ring) while focused/open; light shot `(400,191)` = `d4d4d8` |
| Hover style (border → ring) | mousemove onto closed trigger: border `#27272a`→`#d4d4d8`, 161px changed confined to trigger box (x 294–572) |
| Opens on trigger press, list below trigger | `select-open: true`; solid accent row y 232–263 (first enabled option highlighted); anchor `top_left` puts the list below (verified after `bottom_left` put it above). The trigger acts on the **press** (`on_mouse_down`), not the release — see gap 6 |
| List styling (popover bg, border, rounded-md, shadow, p-1, 32px rows) | border rows 227/404, row height 32px + 2px gap measured in pixel scans |
| Highlight starts on selected value (else first enabled) | reopening A with value "Banana": highlight accent span y 266–297 (Banana row) |
| Highlight follows pointer hover (no click) | mouse moved to Blueberry row only: accent highlight moved from y 266–297 to y 300–331 (`/tmp/select-dark17.png`) |
| Choose by click → value shows in trigger, list closes | `select-choose: true`; trigger text rows 205–212 ("Banana"); no accent rows below trigger after |
| Pressing the open trigger again closes the list (toggle) | second press on the open trigger: no rows below A (`/tmp/fin-4.png`) — no close/reopen double-toggle |
| Press outside the content closes the list (shadcn outside-dismiss) | list open (`/tmp/fin-2.png`), click in the mod's empty area → list gone (`/tmp/fin-3.png`); the list `v_flex` carries `on_mouse_down_out` (the root does not do this for a Popup-held list) |
| Check icon on the selected option | bright (fg) pixels x 520–575, y 277–285 on the selected+highlighted Banana row in `/tmp/sf-reopen.png` |
| Disabled option renders dimmed and blocks click | click on disabled "Grapes" row: shot diff **identical** (`sf-g1`/`sf-g2`, also `select-dark5/6`), value unchanged, list stays open (correct: no select) |
| Escape dismisses open list (no value change) | `select-escape: true` (root `on_dismiss`); list rows gone after Escape in dark and light shots |
| Enter reopens after Escape (root's Enter-opens) | `select-enter-open: true`; Enter pressed with no pointer interaction re-opened B's list (accent rows 330–361 in `/tmp/select-dark9.png`) |
| Arrow keys move the highlight (skipping disabled) | Down,Down moved highlight to Blueberry row y 398–429 (`/tmp/select-dark10.png`) |
| Enter selects the highlighted option | `select-keyboard-enter: true` (value became "Blueberry"); B trigger text rows 303–312 |
| Disabled whole Select blocks everything | click on C's trigger: shot diff **identical** (`select-dark14/15`); no list rows below C; hover produces no styling change (diff limited to the *other* trigger's unhover); value "Apple" unchanged |
| Light theme | `appearance:"light"` flip: bg `#ffffff`, trigger border `#e4e4e7`, list border `#e4e4e7`, highlighted row accent `#f4f4f5`, ring `#d4d4d8` (all sampled) |
| Dark theme | bg `#09090b`, border `#27272a`/`#e4e4e7`→dark equivalents, accent highlight `#27272a` on `#09090b` rows, ring `#d4d4d8` (all sampled) |
| Announced semantics (combobox role, expanded state, option n of m, aria-selected, active descendant) | wired per the d.ts API (`accessibility_label`, `role("list_box_option")`, `set_position`, `aria_selected`, `aria_active_descendant`); announced not drawn — not visually verifiable in a lane |

### Public API (options object)

`shadSelect(opts)` returns the styled `Select` root element.

- `id: string | number` — component id (required, one per Select)
- `options: { value, label, disabled? }[]` — the option list
- `value: string | null` — selected value; null shows the placeholder
- `open: boolean` — controlled open state (mod-owned)
- `trigger_focus: FocusHandle`, `list_focus: FocusHandle` — created once in `init`
  via `cx.focus_handle()`; the trigger's and the list's keyboard handles
- `highlighted: number` — index of the highlighted option while open (-1 = none)
- `placeholder?: string` (default "Select"), `size?: "sm" | "default"`
- `disabled?: boolean`
- `aria?: string` — screen-reader label
- `icons?: { chevron: string; check: string }` — svg paths as `svg(path)` resolves
  them (**app-home-relative, i.e. `mods/<yourmod>/icon.svg`**); defaults follow
  the shipped demo's `herdr-shadcn-demo/…` prefix
- `content_width?: number` (default 240), `width?: number` (fixed trigger width;
  unset the trigger fills its container)
- Callbacks (each gets its own `cx`): `on_change(value, cx)`,
  `on_open_change(open, cx)`, `on_highlight(index, cx)`, `on_dismiss(cx)`

`tokens` and `with_alpha` are re-exported from the bundle for mini-demo use.

### Partial / noted gaps (not skips — smaller than shadcn)

1. **Keyboard does not stay on the trigger after a selection.** The component
   calls `trigger_focus.focus()` on every select-and-close path, but the focus
   does not survive the list unmounting: pressing Enter right after a selection
   is a no-op (verified: shot diffs `sf-pre/sf-post*` identical). Escape *does*
   return the keyboard (root-owned, verified by `select-enter-open`). Needed
   runtime behavior: a script-visible way to move focus that survives unmounting
   the previously focused element (or the root returning the keyboard on
   script-driven close, as it does on Escape).
2. **Space does not open the select** — the root opens on ↑/↓/Enter only.
   Would need a space binding under the root's key context; not available to a
   component. Documented, not worked around.
3. **No Home/End/page keys, no scroll buttons** (shadcn's SelectScrollUp/DownButton),
   no long-list virtualization — the list is a plain column; fine for the option
   counts mods use. `list()`/`uniform_list()` exist if this ever needs to scale.
4. **Group labels / separators** (`SelectGroup`/`SelectLabel`/`SelectSeparator`)
   are not shipped — the group spec lists only `Select`. They are plain styled
   rows and can be added to the row renderer if wanted.
5. shadcn sizes the content to the trigger width automatically; here it is
   `content_width` (default 240). No element-measuring API was assumed.
6. The trigger acts on the pointer **press** (`on_mouse_down`), like gpui-base's
   own controls, rather than shadcn's release-time click: a release-time toggle
   cannot be combined with outside-press dismissal without a close/reopen race
   (the re-render between press and release would hand the click handler a
   stale open state).

### Runtime facts learned (for other groups / README)

- The root's `on_open_change` does **not** fire on an outside press for a
  Popup-held list (verified live: clicks outside an open list left it open),
  so this component dismisses itself via `on_mouse_down_out` on the list
  `v_flex` — the only place that builder is wired.
- `svg(path)` resolves against the **app home**, so mods must ship icons under
  their own mod folder and reference them as `mods/<modname>/icon.svg`
  (verified: chevron/check render; the repo demo's `herdr-shadcn-demo/…`
  prefix also works in that home's layout, but `mods/…` is the shipped-mod
  convention).
- `Popup.anchor("bottom_left")` anchors the content **above** the trigger;
  `top_left` puts it below (shadcn-like). Verified both.
- `w_full()` on the trigger did not expand inside a content-sized `h_flex`
  wrapper (`.w(280)` on the wrapper did not constrain it either) — a definite
  `.w(n)` on the trigger is what works; shipped as the `width` option.
- A `Select` root with a script-driven `open` + a `Popup` holding the rows
  works exactly as the d.ts example promises, including `on_confirm` (Enter)
  and `on_dismiss` (Escape); every behavior above was re-verified against the
  final bundle in a single clean run ending `"done": true`.

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadSelect as Select } from "./select"; export type { SelectOptions, SelectOption, SelectSize } from "./select";`
- Demo mod (`mods/herdr-shadcn-demo/`): ship `chevron-down.svg` (lucide
  chevron-down, same stroke style as the existing `check.svg`) if the demo uses
  the default icon paths; or pass explicit `icons` paths.
- No `tokens.ts` changes needed.
