# API cheatsheet: fields & misc (gpui-kit.d.ts, herdr.d.ts)

All exports from `gpui-kit` unless a `herdr` import is named. Sources: `/home/bits/.config/herdr-app/gpui-kit.d.ts`, `/home/bits/.config/herdr-app/herdr.d.ts`.

## TextareaState
`TextareaState.new(options?: { placeholder?: string; value?: string; rows?: number }): TextareaState`
Retained multi-line state; create in `init`/event handler only (live host call), never in `render`.
```ts
content(): InputContent;  tokens(): InlineTokenSpan[];
replace_with_token(token: InlineToken): void;
replace_range_with_token(range: InputRange, token: InlineToken): void;
set_selected_range(range: InputRange): void;  selected_range(): InputRange; // UTF-16 offsets
replace(text: string): void;  value(): string;
set_value(next: string | InputContent): void; // content snapshot restores tokens
on(event: "change"|"submit"|"focus"|"blur"|"paste_other", handler: (e: InputEvent, cx: Context) => void): boolean;
set_rows(rows: number): void;
set_auto_grow(min_rows: number, max_rows: number): void;
set_soft_wrap(wrap: boolean): void; // default on
focus(): void;  blur(): void;  release(): boolean;
```
Gotcha: layout default is a single row even though multi-line — give it height via `rows`, `set_auto_grow`, or `.h(...)` on the element. Frame: `Textarea.new(state)`.
`release()` frees the state (not a blur).

## NumberInput
`NumberInput.new(state: InputState): NativeElement` — a spinbutton over an ordinary `InputState`. There is **no numeric state type**: call `state.set_step(n)` (default 1, `null` disables stepping), `set_min(n|null)`, `set_max(n|null)` to make it numeric (all on `InputState`).
Slots (via element methods on the NumberInput element):
- `input(el)` — editor slot; defaults to the bare editor. **Not** `Input.new(state)` (frame-in-frame = two borders). Adornments via `child(...)`.
- `decrement_button(el)` / `increment_button(el)` — practically required; base buttons are unstyled (invisible/unhittable without). Slot is *replayed*, not rendered: styles/children/aria moved onto base's button. Give an `h_flex()`/`div()` or `Button.new(id)` (id dropped). Bare `text(...)`/`svg(...)` loses its content — wrap it. `disabled(...)`/`on_click(...)` written here are **overwritten** by the NumberInput.
- `on_step(handler: (action: "increment" | "decrement", cx: Context) => void)` — **replaces built-in stepping entirely** (no step/clamp/mask; script moves value with `state.set_value(...)`). Both step buttons and Up/Down keys report through it. Up/Down work unwired (own key context).

## OtpInput / OtpState
`OtpState.new(length: number, options?: { value?: string; masked?: boolean }): OtpState` — length fixed at creation, 1..64; create in `init`/handler only.
```ts
value(): string;             // shorter than len() until complete
set_value(next: string): void; // unfiltered; excess stored but never drawn
len(): number;  is_masked(): boolean;  set_masked(m: boolean): void;
focus(): void;
on(event: "change"|"complete"|"focus"|"blur", handler: (e: OtpEvent, cx: Context) => void): boolean;
release(): boolean;
```
`OtpInput.new(state)` draws cells **by the shell** (caret blinks on a native timer, no script event). Style via `cell_style(cell => ...)`, `cell_active_style(...)`, `caret_style(...)`; lay cells out on the element itself (`.flex().gap(8)`). Children allowed, drawn after cells. No grouping/spacers.
Events: `change` after each edit; `complete` when last digit lands; **no `submit`**.

## DatePicker
`DatePicker.new(id: string | number, focus_handle: FocusHandle): NativeElement`
Semantic root only — **no data source, no calendar, no delegate**: the script nests the picker's trigger and calendar (`CalendarState` + a `Popover`-style trigger) inside it. `on_open_change` on it is "wired for the day that changes"; keyboard today requires building trigger+calendar inside one DatePicker (a `Select` doesn't need this).

## CalendarState
`CalendarState.new(): CalendarStateHandle`; `CalendarDate = string | [string|null, string|null] | null` ("YYYY-MM-DD", sortable text, `new Date(s)`-readable).
```ts
month_days(): string[][][];  // months of weeks of days; weeks always 7, edge days from neighbours
year(): number;  month(): number;  // 1–12
today(): string;  value(): CalendarDate;  set_value(next: CalendarDate): void;
next_month(): void;  prev_month(): void;  // ILLEGAL from render
on("change", (date: CalendarDate, cx: Context) => void): boolean;
release(): boolean;
```
Registering the same event twice means the second handler wins. Typical use: buttons over `month_days()` calling `set_value` + `cx.notify()`.

## EditorState
`EditorState.new(options?: {...}): EditorState` — built-in source editing / read-only code viewing.
Options: `language?`, `value?`, `font_family?` (theme mono default), `font_size?` (px), `line_numbers?` (true), `folding?` (true, brace-based), `readonly?` (rejects user edits; selection+copy OK), `soft_wrap?` (false), `tab_size?` (1–16, default 2), `hard_tabs?` (false), `syntax?: Record<string,string>` — hex colors for keyword, string, comment, function, type, number, constant, variable, operator, punctuation, boolean, string.escape; markdown adds heading/strong/emphasis/code/quote/list/link with fallbacks; headings+strong bold, emphasis italic.
```ts
value(): string;  set_value(value: string): void; // works even in readonly
selected_range(): InputRange;  set_selected_range(range: InputRange): void; // UTF-16
replace(text: string): void;  // selection replaced, one undo step
on(event: "change"|"submit"|"focus"|"blur"|"paste_other", h: (e: InputEvent, cx: Context) => void): boolean;
set_tab_size(tab_size: number, hard_tabs?: boolean): void;
focus(): void;  blur(): void;  set_soft_wrap(wrap: boolean): void;  release(): boolean;
```
Frame: `Editor.new(state)`. Create in `init`/handler only.

## list()
```ts
list(id: string | number, item_count: number,
     get_key: (index: number) => string,
     render: (index: number, cx: Context) => Element): NativeElement
```
Measured virtual list: `render(index, cx)` called per visible item, from inside layout. `get_key` = row identity + what `on_item_click` reports. **No handlers and no retained state inside the renderer** (`InputState.new()`, `cx.focus_handle()` throw; `cx.notify()` refused — loop). Duplicate keys are NOT detected within `list` (the other lists throw); duplicates quietly share identity. Costs one host entry per visible item per frame. Scrolls itself, paints no scrollbar — pair `Scrollbar.vertical(id)` by name. Needs a definite height from its container (`flex_1()` chain with no explicit height = zero height).

## uniform_list()
```ts
uniform_list(id: string | number, item_count: number,
             get_key: (index: number) => string,
             render: (range: ItemRange, cx: Context) => Element[]): NativeElement
```
One row measured, every row takes its height. One host entry per frame regardless of visible rows. Same renderer contract as `list` (no handlers/state, no `cx.notify()`). `ItemRange` = half-open `[start, end)` visible interval. Same scrollbar-by-name + definite-height requirements. Sibling `v_virtual_list`/`h_virtual_list` (gpui-base) take explicit sizes: `item_sizes: number | number[]`.

## on_item_click / on_item_secondary_click
```ts
on_item_click(handler: (key: string, cx: Context) => void): Self
on_item_secondary_click(handler: (key: string, event: MouseButtonEvent, cx: Context) => void): Self
```
Registered on the **list element**, not per row — handlers inside a virtual-list renderer throw (accumulation over rebuilds). `key` is `get_key(index)` captured at draw time, so a reorder between press and delivery still names the pressed item. Secondary fires on right-button press (not click) — context-menu timing; `event` has `position` (window) and `local_position`/`bounds` (row's box); delivered on the row so an outer same-button handler fires after it in bubble order.

## herdr: openOverlay / closeOverlay
```ts
openOverlay(spec: OverlaySpec): string   // returns id; mod gets props().overlay = id
closeOverlay(id: string): null           // mods self-close via closeOverlay(props().overlay)
```
`OverlaySpec`: `mod?`, `props?`, `layout?` (blocks as in layouts/*.json; its mods get `props().overlay`; closes when its terminal ends), `kind?: "dialog"|"popup"|"window"` (popup at `at`, default pointer; window draggable, stays until closed, layout switch closes it, doesn't take keyboard on open), `modal?: boolean`, `frame?: "none"`, `key?` (window remembers position; reopening a key replaces in place), `keep?: boolean` (window reopens next start until closed — only the window, not mod state), `width?/height?` (px or ≤1 = share of window), `at?: "pointer" | { x, y }`. Esc closes top dialog/popup.

## herdr: notify()
```ts
notify(n: { title: string; body?: string;
            level?: "info"|"success"|"warning"|"error";
            timeout?: number; icon?: string;
            action?: { name: string; args?: Record<string, unknown> } }): string
```
Posted notifications are shown by the `toast` mod (replaceable), which runs `action` when clicked. Returns the notification id.

## herdr: setShared / shared
```ts
setShared(key: string, value: unknown): null  // persists; every mod re-renders
shared(key: string): unknown                    // reads a value every mod can see
```
Note: `cx.notify()` (Context method) re-renders only the current view; `setShared` re-renders all mods. Mod state survives overlay/window reopen; only `shared` values persist.
