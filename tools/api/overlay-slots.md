# Overlay / Slot Components — API Cheatsheet

Source: `/home/bits/.config/herdr-app/gpui-kit.d.ts` (line refs in parens).
No shipped mod uses these yet (only `.d.ts` copies in mods); semantics below are from the declare docs.

Common types: `ComponentType = { new(id: string|number): NativeElement }` (20717); `PartType = { new(): NativeElement }` (20722); `Anchor = "top_left"|"top_right"|"bottom_left"|"bottom_right"|"top_center"|"bottom_center"|"left_center"|"right_center"` (265); `MouseButton = "left"|"right"|"middle"|"back"|"forward"` (280).

## Popover (21160)
`Popover.new(id)` — ComponentType. Anchored surface opened by press; draws nothing itself.

- `.trigger(element)` (679) — fills trigger slot; element that opens it. No trigger → nothing renders. Consumed; also adding as child throws.
- `.content(element)` (639) — fills content slot, rendered in a layer above the window. Element (not a function); part of this render pass so `cx.notify()` updates it.
- `.open(value: boolean)` (1198) — controlled open state. **Setting it at all makes the Popover controlled**: script owns state, is told via `on_open_change`.
- `.default_open(value: boolean)` (1214) — initial open for uncontrolled use; read once on first description.
- `.on_open_change(handler: (open: boolean, cx: Context) => void)` (942) — fired on trigger press, outside press, or Escape.
- `.overlay_closable(value: boolean)` (1219) — outside-press closes; default `true`.
- `.anchor(value: Anchor)` (1223) — default `top_left`; clamped into window.
- `.mouse_button(value: MouseButton)` (1234) — default `"left"`.
- `.track_focus(handle)` — names element taking keyboard when open.

## HoverCard (21169)
`HoverCard.new(id)` — ComponentType. Owns its open state; no `open` to control.

- `.trigger(element)` / `.content(element)` — same slots as Popover. Content is wrapped in HoverCard's own element (styles land on inner element; hover region is the wrapper) — moving pointer onto card keeps it open.
- `.open_delay(ms: number)` (1237) — pointer rest time before opening; default `600`.
- `.close_delay(ms: number)` (1242) — delay after pointer leaves trigger+card before closing; default `300`; lets pointer cross the gap.
- `.anchor(value: Anchor)` — default `top_center`.
- `.on_open_change(handler)` — accepted but **never called today** (open state can't change between renders); don't rely on it.

## Collapsible (21142)
`Collapsible.new()` — PartType. Only gates rendering; no role/chevron/animation/trigger.

- `.content(element)` — materialized and rendered only while `open` is true.
- `.open(value: boolean)` (1198) — uncontrolled gate (no `default_open`/`on_open_change` for Collapsible); render only.
- Ordinary children always render (header goes there); open state, toggle control and transitions are the script's own.

## Accordion (20886)
`Accordion.new(id)` — ComponentType. Group landmark; draws nothing.

## AccordionItem (20918)
`AccordionItem.new()` — PartType. Owns `open`, passes it to trigger + panel.

- `.header(AccordionHeader)` (672) — header slot.
- `.panel(AccordionPanel)` (676) — panel slot.
- `.open(value: boolean)` — input from script state (uncontrolled gating per-item).
- `.disabled(true)` — stops the trigger underneath responding regardless of trigger's own setting.

## AccordionHeader (20927)
`AccordionHeader.new(trigger: Element)` — takes the trigger at construction (heading must own its button immediately). Plain Element, not PartType.

- `.aria_level(level: number)` (860) — announced heading level; default `3`. Announces only; sizes nothing.

## AccordionTrigger (20941)
`AccordionTrigger.new(id)` — ComponentType. The button.

- `.on_change(handler: (checked: boolean, cx: Context) => void)` (924) — receives `true` when a shut item was pressed. **Without an `on_change` nothing can open.** Script stores state and `cx.notify()`.
- `.child(...)` — label/text.
- Gotcha: `open` and `disabled` set on the trigger are overwritten by the item.

## AccordionPanel (20933)
`AccordionPanel.new()` — PartType. Region revealed.

- `.keep_mounted(value?: boolean)` (865) — default `false`; panel is left out of the tree while shut. `true` preserves scroll position / half-typed fields across close+reopen.

## Avatar (20845)
`Avatar.new()` — PartType. Renders `image` slot OR `fallback` slot, never both. Draws no circle/size/background — style the root (`w`, `h`, `rounded_full`, `overflow_hidden`) and the fallback. Ordinary children render beside the winning slot (status dot/badge).

- `.image(AvatarImage)` (663), `.fallback(AvatarFallback)` (670).

### AvatarImage (20854)
`AvatarImage.new(path: string)` — image from the application's own directory (same path kind as `image(...)`). Slot type: used as an ordinary child it draws nothing and logs. Give it `size_full()` unless natural size wanted. If path doesn't resolve, fallback shows — so fill both.

### AvatarFallback (20862)
`AvatarFallback.new()` — PartType. Ordinary box for initials/shape/`svg(...)`; style it where written.

## Wired-on restrictions / cross-cutting gotchas
- Slot methods (`trigger`, `content`, `header`, `panel`, `image`, `fallback`) consume the element; using it again throws; also adding a slot element as a child throws.
- `open`, `default_open`, `on_open_change`, `overlay_closable`, `mouse_button`, `track_focus` are wired for Popover; `open` also gates Collapsible and Select/Combobox/DatePicker (those three have no uncontrolled mode at all).
- `open_delay`/`close_delay` are wired only for HoverCard.
- `aria_level` only for AccordionHeader; `keep_mounted` only for AccordionPanel.
- `anchor`: Popover default `top_left`, HoverCard `top_center` (clamped to window either way).
- Controlled Popover ignores `default_open` after first description.
