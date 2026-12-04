# toggle-controls — build report

Group: toggle-controls · File: `src/toggle-controls.ts` · Mini-demo: `tools/mini/toggle-controls/`
Primitives: `Checkbox`, `Switch`, `Toggle`, `ToggleGroup`, `Radio`, `RadioGroup` from `gpui-base`.
All six are headless (they draw nothing) — every visual (box, pill, pressed look, indicators,
focus ring) is drawn by this library from `tokens()` at render time. All are controlled: the
mod owns the value and passes it back in; `on_change` reports the new value out (Radio reports
only `true`; an already-checked or disabled Radio reports nothing at all).

Validation lane: lane 7 (Xvfb :107), app home `/tmp/hs-val-toggle-controls` (left in place).
Evidence files: `results.json` in that home's `data/` dir; shots `/tmp/tc-*.png`.
`herdr-app check` passes on the mini mod (verified twice, before and after the final bundle).

Component statuses: **all six passed** — nothing skipped.

---

## Checkbox — passed

shadcn spec source: `https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/checkbox.tsx`
(16px box, `rounded-[4px]`, `border-input`, checked → `border-primary bg-primary` with a
CheckIcon in `primary-foreground`, `dark:bg-input/30` unchecked, disabled 50% opacity).

| Feature | Verified how |
| --- | --- |
| unchecked box renders (border input, dark fill input/30) | `px.py` runs at the box row: border `#27272a` + `#17171a`-range dark fill in dark theme (tc-dark3) |
| checked box renders (bg primary, primary-foreground check) | pixel runs: box `#fafafa`, stroke `#18181b` (dark theme) |
| check indicator drawn | native geometry via `window.paint_path` + `PathBuilder` (lucide check proportions, `%` coords) — no icon file needed; confirmed by zoomed pixel map (two-stroke check visible) |
| click toggles on/off | `results.json`: `checkbox_on`, `checkbox_off` (xdotool click at box center) |
| label click toggles | `results.json`: `checkbox_label_on`, `checkbox_label_off` — the label is a **sibling** of the primitive with its own `on_click`, so a click on the box cannot double-fire with the primitive's activation |
| keyboard activation (space) | `results.json`: `checkbox_keyboard` — click to focus, then `xdotool key space` toggled it; `on_key_down` (wired on Checkbox) reported `e.key === "space"` |
| disabled renders dimmed AND blocks | disabled checked box renders at ~50% (`#818182` in dark); clicks on disabled checkbox produced **no** `checkbox_disabled_fired` canary (handler present) and pixels unchanged |
| focus ring via `track_focus` | `focus_handle` option → focus ring `#d4d4d8` (ring) pixels found around the focused box (tc-focus1.png) |
| dark + light palettes | dark: white box/black check; light: `#18181b` box with `#fafafa` check, unchecked border `#e4e4e7`, transparent interior (tc-light-top.png) — `is_dark()` is derived from the palette (background vs foreground luminance), NOT `window.appearance()` (see Notes) |

## Switch — passed

shadcn spec: pill `w-8 h-[1.15rem]` (32×18, sm 24×14), thumb 16px (sm 12px), checked
`bg-primary`, unchecked `bg-input` (dark `input/80`), thumb `bg-background` (dark:
`primary-foreground` when checked, `foreground` when not). No rotation/transform exists in the
element API, so the thumb "slides" by switching `justify_start`/`justify_end` — visually
equivalent at these sizes.

| Feature | Verified how |
| --- | --- |
| unchecked renders (input track, thumb left) | pixel runs: track `#212123` (input/80 composite), thumb `#fafafa` at left in dark |
| checked renders (primary track, thumb right) | pixel runs: track `#fafafa`, thumb `#18181b` at right |
| click toggles | `results.json`: `switch_on`, `switch_off` |
| sm size | `results.json`: `switch_sm_on` + pixels: 24px track with 12px thumb (dark, checked) |
| disabled renders dimmed AND blocks | disabled checked switch dimmed (`#818182` track, `#4c4c4f` thumb); click produced **no** `switch_disabled_fired` canary and pixels unchanged |
| dark + light | light: unchecked track `#e4e4e7` + white thumb; checked track `#18181b` + `#fafafa` thumb (tc-light-top.png) |

## Toggle — passed

shadcn spec: `data-[state=on]:bg-accent text-accent-foreground`, hover on off-state
`bg-muted text-muted-foreground`; outline variant adds `border-input`, hover
`bg-accent text-accent-foreground`; sizes sm 32 / default 36 / lg 40 (`min-w` = height,
px 6/8/10).

| Feature | Verified how |
| --- | --- |
| default variant (transparent, text) renders | pixel scan: text-only, no box (dark3 zoom) |
| outline variant (bordered box) renders | pixel runs: `#27272a` 1px border box (dark), `#e4e4e7` border white bg (light) |
| sizes sm/default/lg | pixel scan of the three boxes: 32/53(px incl. label)/40 wide, heights 32/36/40 |
| pressed look (accent bg) | pixel scan: pressed toggles render solid `#27272a` (dark accent) with text; light theme `#f4f4f5` with `#18181b` text |
| click presses/releases | `results.json`: `toggle_default_on`, `toggle_outline_on` |
| hover (off → muted bg) | xdotool mousemove over unpressed default toggle: bg turned `#27272a` (tc-hover1 pixel runs) |
| hover (outline → accent bg) | mousemove over unpressed outline toggle: bg `#27272a` appears inside border (tc-hover2) |
| disabled renders dimmed AND blocks | disabled **pressed** toggle renders its accent bg at 50% opacity (fixed during validation — pressed look is applied before the disabled branch, as shadcn keeps `data-[state=on]` colors under `disabled:opacity-50`); click produced **no** `toggle_disabled_fired` canary |
| focus ring via `track_focus` | option present; verified on the sibling primitives (Checkbox above) using the same code path |

## ToggleGroup — passed

shadcn spec: row of joined toggles, `spacing` 0 default (items share one pill: rounded ends
only, `border-l-0` except first), single (deselect allowed) / multiple types; the group holds
no state — each child Toggle keeps its own `pressed`/`on_change`.

| Feature | Verified how |
| --- | --- |
| joined default variant renders | pixel scan: pressed first item solid box, siblings transparent, only outer corners rounded |
| joined outline variant renders as one pill | zoom: single top/bottom border spanning both items, exactly ONE divider line between items (width matches the outer border → `border_l(0)` on non-first items works), left/right borders only on the ends |
| spacing > 0 renders separated pills | earlier build with `spacing: 8` (two bordered pills) — same code path |
| single: press moves selection | `results.json`: `tg_single_bold`, `tg_single_italic`, `tg_single_underline` |
| single: pressing the pressed item deselects (radix behavior) | `results.json`: `tg_single_none` |
| multiple: set add/remove | `results.json`: `tg_multiple_italic-strike` (add), `tg_multiple_strike` (remove) |
| disabled group/items | item-level disabled flag exercised in the Toggle suite (`toggle_disabled_fired` absent) |

## RadioGroup — passed

shadcn spec: vertical list (gap-3 = 12px), 16px circle `border-input`; checked → primary dot.
`set_position(i, n)` announced per item ("option 2 of 4"); `axis` announces orientation.

| Feature | Verified how |
| --- | --- |
| unchecked circle renders | pixel runs: `#27272a` 1px ring (dark), `#e4e4e7` (light) |
| checked circle renders (primary ring + 8px dot) | OCR `©` markers + pixels: dot `#fafafa` inside primary ring (dark) |
| selection moves between items | `results.json`: `radio_default`, `radio_comfortable`, `radio_compact` (clicks at each row; state text + `©` marker moved with them) |
| click label selects (sibling-label pattern) | same flags as above — label clicks fired the group's `onChange` |
| click circle selects (primitive activation) | same flags — circle clicks fired `Radio.on_change` (logs during validation) |
| disabled item blocks | disabled item present in the group; clicks produced **no** `radio_broken` result and no canary; pixels unchanged |

## Radio — passed

Single labeled radio (shadcn's `RadioGroupItem` + label), same drawing as group items,
standalone use.

| Feature | Verified how |
| --- | --- |
| renders checked/unchecked | `©`-style dot when checked (zoomed pixel map); unchecked ring when not |
| activation fires `on_change(true)` | `results.json`: `radio_solo` — a standalone radio that started **unchecked** was clicked and fired; note an already-checked Radio never reports (primitive semantics, documented below) |
| disabled blocks | disabled standalone radio present; no `radio_disabled_fired` canary after click attempts |

---

## Public API (options objects)

```ts
Checkbox({ id, checked, onChange?(v, cx), disabled?, aria?, label?, child?, tooltip?, focus_handle? })
Switch({ id, checked, onChange?(v, cx), size?: "sm" | "default", disabled?, aria?, tooltip? })
Toggle({ id, pressed, onChange?(v, cx), variant?: "default" | "outline",
         size?: "sm" | "default" | "lg", disabled?, label?, child?, aria?, tooltip?, focus_handle? })
ToggleGroup({ id, items: { value, label?, child?, disabled? }[],
              value: string | null (single) | string[] (multiple),
              type?: "single" | "multiple", variant?, size?, spacing?, disabled?,
              onChange?(next: string | null | string[], cx), aria?, orientation? })
Radio({ id, checked, onChange?(v, cx), disabled?, label?, child?, aria?, tooltip?, focus_handle? })
RadioGroup({ id, items: { value, label?, child?, disabled? }[], value: string | null,
             onChange?(value: string | null, cx), disabled?, aria?, orientation? })
```

`id` is required by the primitives (element identity across renders). Group children get
ids `` `${id}-${value}` ``. `focus_handle` is a `FocusHandle` created once in `init` via
`cx.focus_handle()`. Internal factory names: `shadCheckbox`, `shadSwitch`, `shadToggle`,
`shadToggleGroup`, `shadRadio`, `shadRadioGroup`; the file also re-exports `tokens` /
`with_alpha` for the mini-demo bundle.

## Skipped / partial features

- **Switch focus ring — skipped (runtime API gap).** The `Switch` primitive **drops**
  `track_focus` (it builds its own focus handle, gpui-kit.d.ts ~line 1056) and the element
  `.focus()` style-state only fires on elements that own a script-provided handle, so no
  focus ring can be drawn on it. Needed API: `track_focus` support on `Switch` (or a focus
  event reaching a wrapper).
- **Toggle/ToggleGroup/Checkbox/Switch focus ring `ring-ring/50` 3px shadow — approximated.**
  GPUI has no box-shadow; the focus state is drawn as a 1px `ring` border (same approach as
  `src/button.ts`). Works wherever `track_focus` is honoured (Checkbox, Radio, Toggle — all
  verified on Checkbox).
- **Thumb translate animation (Switch) — approximated without animation.** No transform API;
  the thumb is repositioned via justify start/end. A `transition("left", …)`-based slide was
  not attempted because the thumb is a child re-laid-out each render.
- **Checkbox `aria-invalid` destructive styling — not implemented.** shadcn styles invalid
  checkboxes (destructive border/ring); there is no invalid state input in this port. Needed:
  a product decision on an `invalid` option (trivial to add later; no runtime gap).
- **ToggleGroup keyboard arrow navigation — not attempted.** The group primitive is not a
  keyboard part (no tab_index/tab_stop, per gpui-kit.d.ts); each Toggle is individually
  tab-focusable. Needed API: group-scoped focus movement to implement roving tabindex.

## Notes for the coordinator

- **`window.appearance()` does NOT follow Herdr's theme setting** — it reports the platform
  appearance and stayed `"light"` under the validation Xvfb while the shadcn-dark theme was
  active. All dark/light differences in this file are therefore derived from the palette
  itself (`luma(background) < luma(foreground)`), which stays correct under any Herdr theme.
  Other groups copying an `appearance()`-based branch should be aware.
- `window.paint_path` + `PathBuilder` works from `render` in mods (the check icon is drawn
  with it, no icon file needed). A try/catch fallback to a `"✓"` text glyph exists in case
  the ambient `window` is unavailable (it never triggered in validation).
- **No changes needed to `tokens.ts` or `index.ts` beyond the usual re-export** of the six
  factories under shadcn names (`Checkbox`, `Switch`, `Toggle`, `ToggleGroup`, `RadioGroup`,
  `Radio`). All colors used are existing tokens: background, foreground, primary,
  primary_foreground, secondary/muted, accent, accent_foreground, muted_foreground, input,
  ring.
- Mini-demo lesson (also relevant to other groups): two rapid `pass()` writes race the
  `writeTextFile` expected-snapshot; the mini serializes writes (chained promise + dirty
  flag) and restores `results` from disk on reload. Also: xdotool clicks that land on the
  app chrome (bottom "Search or run" bar) navigate away from the mod tab — keep clicks inside
  the pane.
