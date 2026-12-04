# Toggle Controls — API Cheatsheet (Checkbox, Switch, Toggle, ToggleGroup, Radio, RadioGroup)

Source: `/home/bits/.config/herdr-app/gpui-kit.d.ts`. All six exports share one constructor
shape (gpui-kit.d.ts:20717-20719):

```ts
export interface ComponentType { new: (id: string | number) => NativeElement; }
```

So: `Checkbox.new(id)`, `Switch.new(id)`, `Toggle.new(id)`, `ToggleGroup.new(id)`,
`Radio.new(id)`, `RadioGroup.new(id)` — id is `string | number`; the id is the element's
identity across renders (an explicit `.id(...)` on these is ignored).

## Checkbox — `export const Checkbox: ComponentType` (line 20754)
"A controlled toggle. No styling: draw the indicator yourself."
- `checked(value: boolean): this` — controlled state in (line 1002).
- `on_change(handler: (checked: boolean, cx: Context) => void): this` (line 924) — script owns the new value; store it, `cx.notify()`, re-render.
- `disabled(value: boolean): this` (line 1004) — blocks activation, announces disabled; draw it yourself.
- `set_position(position: number, size: number): this` (line 1000) — one-based, announces "n of total"; never drawn.
- `track_focus(handle: FocusHandle): this` (line ~1066) — honoured by Checkbox.
- `tab_index(index: number): this` / `tab_stop(value: boolean): this` — Checkbox participates in the tab order.
- `accessibility_label(text: string): this`; `role(name: Role): this` — Checkbox accepts `role` as explicit override (menu-item checkbox).
- Keyboard/pointer events (`on_key_down`, `on_key_up`, `on_modifiers_changed`, pointer handlers, `on_action`, `key_context`) are wired (line 761 list).
- No state getters on the element; read your own state (or `handle.is_focused()` for focus).

## Switch — `export const Switch: ComponentType` (line 20756)
"A controlled switch. No styling."
- Same control protocol as Checkbox: `checked(value)` in, `on_change(handler)` out.
- `disabled(value: boolean): this`; `set_position(position, size): this`; `accessibility_label(text)`.
- **Gotcha:** `track_focus(handle)` is reported and dropped on Switch — it builds its own focus handle and has no builder to replace it (line 1056-1058). Style focus via the wrapper if needed.
- `tab_index`/`tab_stop`: honoured ("every bound control except `Tab`, `Tabs` and the table, group and progress parts").
- Keyboard events are wired (line 761 list), unlike `Link` for tooltip etc.

## Toggle — `export const Toggle: ComponentType` (line 21041)
"A button that stays down. Controlled: `pressed(...)` in, `on_change(...)` out."
- `pressed(value: boolean): this` (line 1004) — the controlled state (not `checked`).
- `on_change(handler: (checked: boolean, cx: Context) => void): this` — the callback arg is the new pressed value (same signature as Checkbox).
- `disabled(value: boolean): this`; `selected(value: boolean)` exists on Element but is for `Button`; use `pressed` here.
- `set_position(position, size): this`; `track_focus(handle)` honoured (line 1056-1057 list includes `Toggle`); `tab_index`/`tab_stop`.
- Keyboard/pointer events wired (line 761 list).
- **Gotcha:** no styling — "an unstyled toggle is an invisible hit target with a button role"; pressed look is yours, usually `.when(pressed, el => …)`. No `role` override (announces its own role).

## ToggleGroup — `export const ToggleGroup: ComponentType` (line 21056)
"A set of toggles, announced as a toolbar. It holds no state of its own."
- `axis(value: Axis): this` (line ~1180) — announces orientation only; default horizontal. **Does not lay out**: set `.flex().flex_row()`/`.flex_col()` yourself.
- No selection methods, no `on_change` of its own, no state getters — each child `Toggle` keeps its own `pressed`/`on_change`.
- `accessibility_label(text)`; `disabled(...)` if you want to announce/propagate manually (group does not own child state).
- Not in the keyboard-event wired list; not focusable itself ("group … parts, which base leaves out of keyboard focus entirely" re tab_index/tab_stop — group parts get no tab order builders).

## Radio — `export const Radio: ComponentType` (line 21032)
"One option in a radio group. No styling: draw the dot yourself."
- `checked(value: boolean): this` — controlled; Radio announces its own selection from `checked(...)` (line 1038).
- `on_change(handler: (checked: boolean, cx: Context) => void): this` — **only ever reports `true`**; an already-checked or disabled radio reports nothing at all (line 919-923). Clearing the group is the script's business.
- `disabled(value: boolean): this` — also suppresses on_change when disabled.
- `set_position(position, size): this` — one-based; announces "option 2 of 5".
- `track_focus(handle)` honoured (line 1056); `tab_index`/`tab_stop` honoured; keyboard/pointer events wired (line 761).
- `aria_selected(value)` is plain-elements-only — Radio is *not* a plain element; its selection comes from `checked(...)` (line 1038-1040).

## RadioGroup — `export const RadioGroup: ComponentType` (line 21051)
"A set of radios, announced as one group. It holds no selection."
- `axis(value: Axis): this` — announces only; default vertical (line 1185-1186). Layout is yours (`.flex().flex_col()` etc.).
- No selection, no `on_change`, no getters — state lives in the script; each child Radio reports through its own `on_change`.
- `accessibility_label(text)` recommended for the group announcement.
- Same non-focusable/group-part restrictions as ToggleGroup (no tab_index/tab_stop of its own).

## Shared notes
- `FocusHandle` (line 20458-20466): `focus(): void`, `is_focused(): boolean`, `release(): boolean`; created via `cx.focus_handle()` once and kept on the view. `handle.is_focused()` is the only focus "getter" pattern.
- `on_change` signature everywhere: `(checked: boolean, cx: Context) => void`; handler must store the value and `cx.notify()`.
- None of the six draw anything — all visuals (indicator, dot, pressed look, focus ring) are the script's styles.
- No shipped mod under `/home/bits/.config/herdr-app/mods` uses these exports yet (verified by grep) — d.ts is the sole source of truth.
