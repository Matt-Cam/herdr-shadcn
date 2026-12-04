# Group: text-fields

File: `src/text-fields.ts` — mini-demo: `tools/mini/text-fields/` — validated live in lane 8 (:108), home `/tmp/hs-val-text-fields` (left in place; `data/results.json` ends `"done": true` with all 9 interaction tests, from the final clean run).

`herdr-app check` passed (default palette); live-lane validation passed in **both** themes (shadcn-dark, shadcn-light) with every interaction test green (`done: true`).

## Textarea — status: **passed**

shadcn/ui textarea on gpui-base's `Textarea.new(state)` frame: border-input, rounded-md,
px-3/py-2, text-sm, height from the state's row count, focus ring opt-in, destructive
border for `invalid`, and a static lookalike when disabled (see runtime fact 2).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Frame (border-input, bg-background, rounded-md, px-12 py-8, 4 rows) | dark pixel scans: frame box y 245–334 (89px) x 293–693, border `#27272a`, bg `#09090b`; light: border `#e4e4e7` on `#ffffff` (rows 245/334 sampled) |
| Placeholder renders while empty | dim glyph pixels at (306–319, 259–268) inside the frame — the runtime draws placeholders dimmer than muted-foreground (its own choice; noted below) |
| Typing edits the state (`change` fires) | `textarea-change: true` in `data/results.json` (handler matched /herdr/ in the value) |
| Multi-line: Enter inserts a newline | typed "herdr" + Return + "two" → `textarea-multiline: true` (handler saw `\n`); readout OCR `ta="herdr` / `two"` |
| Focus ring via `focused` flag | probe button flips the mod-side flag → border `#d4d4d8` (ring) sampled at (400,263)/(293,290)/(692,290) with the pointer parked away (`/tmp/tf-run-a1.png`) |
| Hover (border → ring) | pointer on frame, flag off: `#27272a` → `#d4d4d8` (`tf-hover.png`); pointer away → back to `#27272a` (`tf-hover-off.png`) |
| Invalid (aria-invalid look) | `invalid: true` → destructive border `#7f1d1d` (dark, rows 400–451) / `#dc2626` (light, rows 433–486) |
| Disabled renders dimmed AND blocks interaction | static lookalike at 50% opacity (dim border ≈ `#17171b` sampled); click inside + type "nope" → `taDis="locked away"` unchanged in the readout and the field OCR (`tf-z8` region) |
| Light theme | `appearance:"light"` flip: bg `#ffffff`, border `#e4e4e7`, invalid `#dc2626` (all sampled); flipped back to dark |

### Public API (options object)

`shadTextarea(opts)` returns the styled `Textarea` element (a static `div` lookalike when disabled).

- `state: TextareaState` — retained state created once in `init` (required)
- `rows?: number` — applied with `state.set_rows` (layout default is 1 row)
- `focused?: boolean` — drives the ring border
- `invalid?: boolean` — destructive border
- `disabled?: boolean` — static, dimmed, interaction-free lookalike
- `aria?: string` — screen-reader label

## NumberInput — status: **passed**

A spinbutton over an ordinary `InputState` (`NumberInput.new(state)`): shadcn number-field
look — 36px frame, stacked chevron step buttons at the right edge (`controls_right()`),
hover-accent step buttons, numeric step/min/max on the state.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Frame (h 36, border-input, bg-background, rounded-md, px-12) | frame rows 647–682 (36px) x 293–693, border `#27272a` (dark); `#e4e4e7` light (row 675) |
| Sizes to content — needs definite width | 54px box until `.w(400)`; `width` option added and verified (196-wide border rows after) |
| Stacked step buttons render (chevrons, muted) | chevron-up pixels at (664–667, 655), chevron-down at (665–667, 674), muted `#96969e` ≈ muted-foreground |
| `+` click increments | `number-inc: true` (check button read `state.value() === "11"` after one click) |
| `−` click decrements | `number-dec: true` (back to `"10"`) |
| Up/Down keys step | `number-key-step: true` (click editor, Up Up → `"12"`) |
| Typing replaces the value | `number-typed: true` (shift+Home + type "42" → `"42"`; Ctrl+A is an app shortcut — see runtime facts) |
| Step-button hover (accent bg) | pointer parked on the up button: 227 px of `#27272a` (accent) behind the chevron vs background elsewhere (`/tmp/tf-fin-a2.png` histogram) |
| Clamps to `max` | typed 19, three `+` clicks → readout `num=20` (max 20) — `min` uses the same `set_min` path, not separately exercised |
| Disabled renders dimmed AND blocks everything | static lookalike: "7" glyph + dim chevrons (ASCII brightness map of frame 519–554); click editor + type "99" + both step buttons → `numDis=7` unchanged |
| Light theme | border `#e4e4e7` on `#ffffff` (sampled) |

### Public API (options object)

`shadNumberInput(opts)` returns the styled `NumberInput` element (a static lookalike when disabled).

- `state: InputState` — retained state created once in `init` (required)
- `step?, min?, max?: number` — applied to the state (`set_step/set_min/set_max`); defaults: step 1, no bounds
- `focused?: boolean` — drives the ring border
- `invalid?: boolean` — destructive border
- `disabled?: boolean` — static, dimmed, interaction-free lookalike (value + dim chevrons)
- `aria?: string`
- `width?: number` — definite width (the control does not expand inside a content-sized flex wrapper)
- `icons?: { up: string; down: string }` — svg paths, app-home-relative (`mods/<yourmod>/chevron-up.svg`); defaults `mods/herdr-shadcn-demo/chevron-up.svg` / `chevron-down.svg`
- `on_step?: (action: "increment" | "decrement", cx: Context) => void` — passed through; **replaces** built-in stepping entirely (the handler must move the value with `state.set_value(...)`)

## InputGroup — status: **passed**

shadcn/ui input-group: one shared border (h-9, rounded-md, border-input) holding a
borderless `Input` editor plus muted text addons, like shadcn's "$ … .00" field.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Group frame (h 36, single shared border, bg-background) | frame rows 617–652, border `#27272a` (dark) / `#e4e4e7` (light) |
| Text addons render muted, before and after the editor | OCR `$ hetlo .0O` → "$ hello .00"; addon glyph pixels ≈ `#71717a` (light muted-foreground) at the left edge; ".00" OCR'd at the right edge |
| Typing edits the state (`change` fires) | `group-typed: true` (handler matched value === "hello"); readout `grp="hello"` |
| Focus ring via `focused` flag | probe flips the flag → border `#d4d4d8` with pointer parked away (`tf-z5.png`) |
| Hover (border → ring) | pointer on the group, no flag: border `#d4d4d8` (`tf-z4.png`); identical hover code path verified on the Textarea frame with before/after samples |
| Disabled renders dimmed AND blocks interaction | static lookalike at 50% opacity; click + type "hi" → `grpDis="locked"` unchanged, 6×-upscaled OCR reads `$ locked` |
| Light + dark themes | both sampled (border `#e4e4e7`/`#27272a`, bg `#ffffff`/`#09090b`) |

### Public API (options object)

`shadInputGroup(opts)` returns the styled group element; `shadInputGroupText(text, side?)`
builds a muted text addon (used automatically for string addons).

- `state: InputState` — retained single-line state created once in `init` (required)
- `start?, end?: (string | Element)[]` — addons before/after the editor; strings become muted text addons, elements are placed as given
- `focused?: boolean` — drives the group's ring border
- `invalid?: boolean` — destructive border
- `disabled?: boolean` — static, dimmed, interaction-free lookalike
- `aria?: string` — group label (announced as `role("group")`)
- `width?: number` — definite width; unset, the group fills its container

### Partial / noted gaps (not skips — smaller than shadcn)

1. **Focus ring is flag-driven, not event-driven.** The states' `on("focus"/"blur")`
   events never fired in this runtime (verified: click-into-editor, Tab navigation, and
   programmatic `state.focus()` from a handler, immediate and 150 ms timer-delayed —
   none fired, on both TextareaState and InputState; the combobox group's report shows a
   programmatic `focus()` on open working there, but no event either way here). Typing
   still lands — the editor takes the keyboard without reporting. Mods drive `focused`
   from their own state. Needed runtime API: focus/blur events on the text states (or a
   focus getter).
2. **Disabled fields are static lookalikes.** `.disabled(true)` on the editor frames
   does not block editing — a disabled textarea's state changed under a click+type
   (verified live), and a pointer guard (absolute inset-0 overlay child of the frame,
   transparent, 2%-painted, `on_mouse_down`-wired) did not intercept the editor beneath.
   Only the NumberInput's step buttons honor the frame's disabled flag. So `disabled`
   renders the frame + the state's current value as plain dimmed text and draws no
   editor — which is also what shadcn's disabled fields look like. Consequences: the
   value is a render-time snapshot (no placeholder — the state has no placeholder
   getter), and the mod re-renders on its own triggers as usual. Needed runtime API: a
   readonly/disabled flag honored by Input/Textarea/NumberInput frames.
3. **NumberInput frame ignores state styles** (runtime logs
   "state styles on a NumberInput are ignored"): its border cannot react to hover; the
   step buttons carry their own hover. Focus is the `focused` flag only.
4. **NumberInput sizes to content** — no auto-fill inside a content-sized flex wrapper
   (same as select's trigger finding); `width` gives it a definite size.
5. **InputGroup cannot host a multi-line editor**: `Input.new` takes an `InputState`
   only; shadcn's InputGroupTextarea would need the frame to accept a TextareaState.
6. **Element addons are pass-through**: string addons are styled; Element addons must be
   styled by the caller (icons, buttons). shadcn's `InputGroupButton`/kbd shortcuts and
   the block-start/block-end align variants are not shipped (the group spec lists the
   inline "$ … .00" case); block variants would need a v_flex frame variant.
7. **Editing does not notify the mod**: typing/stepping repaints inside the editor
   without `cx.notify()`, so a mod's own value readouts go stale until its own handler
   notifies (verified: readout lagged behind stepped values until a button click
   re-rendered). Mods must re-read `state.value()` inside their own handlers.
8. **Enter inserts a newline** in TextareaState (the `submit` event exists on the state
   but was not observed; not part of the component contract).
9. **Ctrl+A is an app-level shortcut** in the Herdr window (focus jumped to the app
   search); line selection works with shift+Home/End.

### Runtime facts learned (for other groups / README)

- `InputState`/`TextareaState` `on("focus"/"blur")` never fire in this runtime version
  (see gap 1) — anything relying on them (including `src/input.ts`'s documented pattern)
  currently cannot work; drive focus flags from mod state.
- `.disabled(true)` on Input/Textarea/NumberInput frames does NOT block their editors;
  it does block NumberInput's step buttons. Static-lookalike is the only honest disabled.
- Presses pass through overlay divs into editors beneath: a transparent or 2%-alpha
  absolute `inset_0` child with `on_mouse_down` did not shield the editor (verified).
  Don't build disabled/guard overlays on top of editors.
- `writeTextFile` results-writing must be serialized (queue each write with the previous
  snapshot as `expected`) — rapid successive passes otherwise race into failed
  overwrites and lose test keys (fixed in this group's mini-demo `pass()`).
- `svg(path)` icons inside NumberInput step-button slots replay fine (`h_flex().w(28)
  .h(18).child(svg(icon).w(14).h(14))`); `controls_right()` stacks up-above-down.

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadTextarea as Textarea, shadNumberInput as NumberInput, shadInputGroup as InputGroup, shadInputGroupText as InputGroupText } from "./text-fields";`
  `export type { TextareaOptions, NumberInputOptions, InputGroupOptions } from "./text-fields";`
- Demo mod (`mods/herdr-shadcn-demo/`): ship `chevron-up.svg` and `chevron-down.svg`
  (lucide, same stroke style as the existing `check.svg`) if the demo uses the default
  icon paths; or pass explicit `icons` paths. Copies exist in `tools/mini/text-fields/`.
- No `tokens.ts` changes needed.
