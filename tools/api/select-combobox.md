# Select / Combobox API (gpui-kit.d.ts)

## `Select` — `export const Select: ComponentType` (gpui-kit.d.ts:21239)
- Constructor: `Select.new(id: string | number): NativeElement` (ComponentType, line 20717-20720).
- Root owns: combobox role, announced expanded state, controlled `open` state, keyboard transfer trigger↔list. It holds **no options and no selected value**.
- Options are NOT declared via slots or props. You build trigger + `Popup.new(id, trigger)` holding the list as **ordinary children**:
  ```js
  Select.new("country")
    .accessibility_label("Country")
    .open(this.open)
    .track_focus(this.trigger_focus)
    .content_focus_handle(this.list_focus)
    .on_open_change((open, cx) => { this.open = open; cx.notify(); })
    .child(Popup.new("country-list", trigger)
      .when(this.open, el => el.content(list)));
  ```

## `Combobox` — `export const Combobox: ComponentType` (gpui-kit.d.ts:21247)
- Same constructor: `Combobox.new(id)`. Base forwards **every builder verbatim to `Select`**; identical semantics. Announced as a combobox whose trigger is an editable field ("a Select with a text input in front of it").
- Only difference: no `accessibility_label` of its own — name it through the input element.

## Builders (shared element builders; exact signatures)

| Builder | Signature | Notes |
|---|---|---|
| `open` | `open(value: boolean): Self` (line 1212) | Controlled open. Setting it AT ALL makes it controlled. **Select/Combobox/DatePicker have no uncontrolled mode**: they start shut and stay shut until the script says otherwise (unlike Popover, which can use `default_open`). |
| `on_open_change` | `on_open_change(handler: (open: boolean, cx: Context) => void): Self` (line 951) | Fires when something other than the script changed open state: trigger press, outside press, Escape. Store the value + `cx.notify()`. |
| `on_confirm` | `on_confirm(handler: (event: {}, cx: Context) => void): Self` (line 960) | Enter in an *open* Select/Combobox. Empty payload — the root holds neither options nor selection; confirmed value is whatever the script had highlighted. Enter on a *closed* root opens it instead (handler never runs). |
| `on_dismiss` | `on_dismiss(handler: (event: {}, cx: Context) => void): Self` (line 966) | Escape in an *open* Select/Combobox, fires **before** `on_open_change(false)` — commit a pending value on the way out. |
| `track_focus` | `track_focus(handle: FocusHandle): Self` (line 1062) | On Select/Combobox this is the **trigger's** handle (keyboard while list is shut). Put the same handle on the drawn trigger element too — otherwise nothing focusable is on screen and Escape/Enter reach nothing. Without it, no key reaches the root at all. |
| `content_focus_handle` | `content_focus_handle(handle: FocusHandle): Self` (line 1093-1100) | Handle the root moves the keyboard TO on open, away from on Escape. Put same handle on the drawn list element. Does NOT provide arrow-key navigation. |
| `accessibility_label` | `accessibility_label(description: string): Self` (line 1023) | Select only; Combobox names it via its input. |

Related (not on the root, but part of the pattern):
- `Popup.new(id: string | number, trigger: Element): NativeElement` (line 21194-21197) — trigger is a **constructor arg** (its bounds anchor the content). No open state; open by `.when(open, el => el.content(list))` filling the `content` slot, close by leaving it empty. Supports styles, state styles, `role`, `track_focus`. `anchor(...)`, `overlay_closable(...)` etc. land on it. A `Popover` inside a Select would be a second control fighting the same Escape key — use `Popup`.
- `trigger(element: Element)` / `content(element: Element)` (lines 687, 661) — slot builders for **Popover/HoverCard only**. Select/Combobox draw their trigger via children; `content` here is only the Popup slot.
- `aria_active_descendant()` (line 1041-1052) — call on whichever option element you drew as highlighted (give it a `role`). GPUI puts the active descendant on the option element, not the container; the root cannot mark one for you.
- `aria_selected(value: boolean)` (line 1036) — selected state of an option in a script-built list.
- `set_position(position: number, size: number)` — announce "option 2 of 5".
- `disabled(value: boolean)`, `tooltip(text: string)` — standard element builders also available.

## Keyboard behavior (as shipped)
- Base opens the list on ↑ / ↓ / Enter, moves keyboard onto the content handle, then expects the content to run the highlight itself.
- **Arrow-key navigation of an open list is yours to write.** Out of the box: pointer works, Escape closes, Enter and ↓ open — the highlight does not move. Options: `on_key_down` on the content element holding the keyboard, or bind ↑/↓ to actions under your own `key_context`.
- Escape: `on_dismiss` → `on_open_change(false)` → keyboard back to trigger handle.
- Enter on open root: `on_confirm` (payload `{}`).

## State gotchas / wired-on restrictions
- `open(...)` is all-or-nothing controlled; there is no `default_open` for Select/Combobox (that is Popover-only, line 1217). Uncontrolled = permanently closed.
- `on_confirm` payload is `{}` — no value; you must track your own highlight index.
- `track_focus` on Select/Combobox is the trigger handle; must be shared with the drawn trigger element. It is honoured by `Popup`, `Select`, `Combobox` (plus plain elements and Button/Checkbox/Radio/Toggle); Link/Switch drop it.
- Options do not exist in the type system — selection is entirely script state; `selected`/`pressed`/`checked` builders are for Button/Toggle/Radio/Checkbox, not options. Use `aria_selected` on option rows.
- `Combobox` = every `Select` builder verbatim + the one `accessibility_label` exception.
- No shipped mod under `mods/` uses `Select`/`Combobox` yet; only the doc example in gpui-kit.d.ts:21222-21236 is canonical usage.
