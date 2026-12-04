# Group: command

File: `src/command.ts` — mini-demo: `tools/mini/command/` — validated live in lane 4 (:104), home `/tmp/hs-val-command` (left in place; `data/results.json` from the final clean run):

```json
{ "filter": true, "run-calendar": true, "run-settings": true,
  "run-billing": true, "run-cmd-10": true, "done": true }
```

`herdr-app check` passed on the final bundle (default palette). Live-lane
validation passed in **both** themes (shadcn-dark, shadcn-light).

## Command — status: **passed** (with one noted wheel-scroll gap, below)

shadcn/ui Command (cmdk) — a rounded popover-styled surface holding a search
input, grouped filtered rows with optional icons and shortcut hints, where
the keyboard moves a highlight and Enter runs the highlighted item. The
runtime has no cmdk-equivalent primitive, so this is built from plain
elements plus a retained `InputState`: the surface (a `v_flex`) owns the
keyboard through `track_focus`, and its `on_key_down` runs ↑/↓/Enter while
the input's editor (a focus child of the surface) holds the keyboard for
typing — key events travel the focus path up to the surface, the same
delivery the combobox group verified live on a `Select` root. Controlled like
every gpui-base component: query, highlight and the row window are mod-owned
state created once in `init` and handed back each render.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Surface renders, shadcn style (rounded_md, 1px border, bg-popover, shadow_sm, text_sm) | pixel scan: border box y 153–510, x 296–612; border `#27272a` (dark), bg `#09090b` (dark) / `#ffffff` (light), border `#e4e4e7` (light, y189 sampled exact) |
| Search row (36px, search svg icon, bottom border, placeholder) | OCR "Q" + placeholder; input row y 154–190 with bottom border `#27272a` at y189 (dark); `svg("mods/command/search.svg")` renders (icon glyph pixels) |
| Typing lands in the input | `xdotool type "cale"` → OCR shows `cale` in the field (`/tmp/cmd-f1-filter.png`) |
| Typing filters the list | results `"filter": true` (change handler verified exactly 1 match, "Calendar"); OCR of filtered state shows only Calendar; same in light theme (`/tmp/cmd-light-2.png`) |
| Group headings (Suggestions / Settings, muted text-xs font-medium) | OCR "Suggestions" / "Settings"; heading text darkest pixel `#8787a5` (≈muted `#71717a` antialiased) in light, `#a1a1aa` in dark |
| Item icons (calendar/smile/activity svg) | `svg()` pixels beside labels in OCR/TSV (icon column x 307–331); grey stroke renders in dark and light |
| Shortcut hints (⌘E, ⌘P, right-aligned muted text-xs) | OCR `SE` / `xP` at x 584 (right inside the palette); muted color |
| Highlight starts on row 0 | pixel: Calendar row bg `#27272a` (dark) / `#f4f4f5` (light) with all other rows `#09090b`/`#ffffff` |
| ↑/↓ move the highlight | after `xdotool key Down`: accent band moved from Search-Emoji row to Settings row (pixel samples before/after, `/tmp/cmd-f3` vs `/tmp/cmd-f4`) |
| Enter runs the highlighted row | results `"run-calendar": true`, `"run-settings": true`, `"run-cmd-10": true`; status line OCR "Last run: …" updated each time |
| Clicking a row runs it | results `"run-billing": true` after click at the Billing row; "Last run: billing" |
| Disabled item: renders dimmed AND blocks | brightest text pixel `#817c6f` vs normal `#f9f3ee` (≈50% opacity, dark; light `#8492b1`); click on the row → `diff` of results.json before/after = identical, last-run unchanged |
| Empty state ("No results found.", centered muted) | typed `zzz` → OCR shows "No results found." and no rows (`/tmp/cmd-f8-empty.png`) |
| Row hover (accent bg, accent-foreground) | pointer parked on Search-Emoji row: `(400,270)` `#09090b`→`#27272a`; `px.py diff` vs non-hover shot confined to that row band (2474 px, y 254–284) |
| Long list windows (12 items, max_rows 6) | 9×Down over the long palette: OCR window advanced Command 1–5 → Command 5–10 (window follows the highlight); highlight pixel on Command 10 `#27272a` after the wheel test |
| Enter selects by value, not by drawn row | `run-cmd-10` (the value proves the highlight index, not the window row, ran) |
| Mouse wheel scrolls the window | 4×wheel-down over the long palette: OCR window advanced to Command 7–12 (`/tmp/cmd-f13-wheel.png`); `cx.stop_propagation()` added so the move consumes the event for JS |
| Dark theme colors | bg/popover `#09090b`, border `#27272a`, accent/highlight `#27272a`, fg `#fafafa`, muted-fg `#a1a1aa` — all sampled |
| Light theme colors | appearance flip: bg `#ffffff`, accent `#f4f4f5`, border `#e4e4e7`, fg dark (`#733a1b` antialiased dark-on-light), disabled dim `#8492b1` — all sampled |
| Announced semantics | `role("list_box_option")`, `set_position(n, m)`, `aria_active_descendant()` on the highlighted row, `accessibility_label` on the surface — wired per the d.ts API; announced, not drawn |

### Public API (options object)

Two exports: `newCommandState(cx, options)` (call **once in `init`**, never
in render) → retained state; `shadCommand(opts)` → the styled surface.

`newCommandState(cx, { placeholder?: string })` returns
`{ input: InputState; focus: FocusHandle; highlight: number; scroll: number }`.
The mod **must** register
`state.input.on("change", (_e, cx) => cx.notify())` (plus any highlight reset
it wants) — the state accepts one handler per event, so the factory never
registers one.

`shadCommand(opts)`:

- `id: string | number` — component id (required, one per palette, stable)
- `state: CommandState` — created in `init` via `newCommandState`
- `items: CommandItem[]` — `{ value; label; group?; shortcut?; icon?: Element; disabled?: boolean }`; both `value` and `label` are matched by the filter; consecutive items sharing a `group` merge under one heading
- `on_select: (value: string, cx) => void` — Enter on the highlighted row or a row click (disabled rows never report)
- `width?: number` (default 320) — surface width
- `max_rows?: number` (default 8) — rows drawn before the list windows (arrows/wheel move the window)
- `empty_text?: string` (default "No results found.")
- `search_icon?: Element` — styled `svg(...)`; default is the text glyph `⌕`
- `aria?: string` — screen-reader label (default "Command palette")

`tokens` and `with_alpha` are re-exported from the bundle for mini-demo use.

### Partial / noted gaps (not skips — smaller than shadcn)

1. **Wheel over the palette also scrolls the page it sits in.** The inner
   window moves (verified) but the surrounding `overflow_scroll` container's
   native GPUI scroll moves too; `cx.stop_propagation()` does not cancel it
   (it stops the JS event, not the layout engine's scroll). In shadcn the
   CommandList consumes the wheel. Needed API: script-cancellable native
   scroll on an ancestor container (or a `ScrollHandle`-wired inner scroll
   surface usable inside any element). Not blocking: shadcn's common Command
   usage is inside a fixed popover/dialog where nothing else scrolls.
2. **No per-item onSelect handler** — one `on_select(value, cx)` reports
   every run; cmdk puts `onSelect` on each item. The mod can branch on the
   value. Kept one callback deliberately (cmdk handlers close over React
   state; a per-item JS function in options is equivalent and adds no
   capability).
3. **Rows always reserve a 16px icon slot** (label grid alignment when some
   items carry icons); cmdk rows without an icon sit flush left. Visual-only
   difference; documented here.
4. **Home/End/page keys are not bound; window scrolls one row per wheel
   notch** — same windowing approach the combobox group verified; shadcn's
   list is a real scroll container (see gap 1 for the needed API).
5. **The highlight persists across queries** (mod-owned state, like the
   combobox gap): shadcn resets the active row when the query changes. The
   mod can reset `state.highlight = 0` in its `input.on("change")` handler;
   the mini-demo does exactly that.

### Skipped features

None — every shadcn Command feature that exists in this runtime was built.
(Not attempted, out of scope by assignment: the CommandDialog wrapper —
that is the overlays group's `openOverlay` mechanics combined with this
surface; nothing in the Command API depends on it.)

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadCommand as Command, newCommandState } from "./command";`
  `export type { CommandOptions, CommandItem, CommandState } from "./command";`
- No tokens.ts changes needed (all colors resolve from the existing shadcn
  theme tokens, including stock-theme fallbacks).
- Optional README note: the `icon`/`search_icon` options take `svg(path)`
  elements because a component library cannot ship mod-folder assets; the
  demo mod should ship the four svgs from `tools/mini/command/` and pass
  `svg("mods/herdr-shadcn-demo/<name>.svg")`-style elements.
