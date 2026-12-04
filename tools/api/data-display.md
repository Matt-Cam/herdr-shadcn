# gpui-kit data-display API cheatsheet

Source: `/home/bits/.config/herdr-app/gpui-kit.d.ts` (exports section ~L20700-21730, builder interface ~L720-1300). All components are unstyled unless noted. `ComponentType = { new: (id: string | number) => NativeElement }`; `PartType = { new: () => NativeElement }`.

## Table / TableHeader / TableBody / TableRow / TableHead / TableCell / TableCaption

- `Table: ComponentType` — `Table.new(id)`; semantic root, no data source. No styling: draw grid, padding, header weight yourself.
- `TableHeader: ComponentType`, `TableBody: ComponentType` — `new(id)`; row groups.
- `TableRow: { new: (id: string | number, row_index: number) => NativeElement }` — row_index is **one-based**.
- `TableHead: { new: (id: string | number, column_index: number) => NativeElement }` — one-based column index.
- `TableCell: { new: (id: string | number, column_index: number) => NativeElement }` — one-based.
- `TableCaption: ComponentType` — `new(id)`; identified container only. **Carries no caption role** — not tied to the table by AT. Name the root with `accessibility_label(...)`.
- Table-only builders on root: `row_count(count: number)`, `column_count(count: number)` — total sizes incl. unrendered rows/cols, for "row 5 of 200" announcements. Omit if you render everything.
- **tab_index is NOT honoured** on table parts (base leaves table/group/progress parts out of keyboard focus). No events on any table part; interactions go on the cells' inner `Button`/`div`.

## Pagination (+ pagination_items)

- `Pagination: ComponentType` — `Pagination.new(id)`; navigation landmark carrying announced label; renders nothing itself. Style + children are yours (see example at L20863-20877: `Pagination.new("results").accessibility_label("Results").h_flex().gap_1().children(pagination_items(...).map(...))`).
- `function pagination_items(current_page: number, total_pages: number, visible_pages?: number): PaginationEntry[]` — legal from `render`. `visible_pages` defaults to 7, clamped min 5; ≤1 total pages → empty list.
- `type PaginationEntry = { page: number; ellipsis?: undefined } | { ellipsis: [first: number, last: number]; page?: undefined }` — ellipsis names the inclusive range it stands for (usable as a jump-to control).
- No state, no events. Selected page is yours: `Button.new(...).selected(item.page === this.page)`.

## Slider family

- `type SliderValue = number | [number, number]`
- `interface SliderState` (retained; create in `init`/event handler, **never in `render`**):
  - `value(): SliderValue` / `set_value(next: SliderValue): void`
  - `min_value(): number` / `max_value(): number` / `step_value(): number`
  - `on(event: "change" | "release", handler: (value: SliderValue, cx: Context) => void): boolean` — `change` on every drag pixel; `release` once on pointer-up. Registering twice replaces the handler.
  - `release(): boolean` — frees the state.
- `SliderState: { new: (options?: { min?: number; max?: number; step?: number; scale?: "linear" | "logarithmic"; value?: SliderValue }) => SliderState }` — defaults `0..100` step 1, start at `min`. `"logarithmic"` requires `min > 0` (maps through `log(value / min)`).
- `Slider: { new: (state: SliderState) => NativeElement }` — root announces value, owns release.
- `SliderTrack: { new: (state: SliderState) }` — press/drag surface; give it the height a pointer can hit.
- `SliderIndicator: { new: (state: SliderState) }` — records the measurement geometry; **must span the whole travel** (value is pointer ÷ this box). **A slider with no SliderIndicator cannot be moved at all** (logged, not drawn).
- `SliderThumb: { new: (state: SliderState) }` — the knob. Keeps `id(...)` (unlike the others). `start(true)` = lower thumb of a range (default false = upper/only). Give it a size; the shell positions it and the indicator fill every frame.
- Builders: `axis("vertical")` on each part separately (announced AND used to place fill/thumb; vertical grows from the bottom). `range_style((el) => ...)` on `SliderIndicator` — fill styling only (position comes from the state; without it there is no fill). All four parts required; none draws on its own.

## Progress family

- `Progress: ComponentType` — `Progress.new(id)`; the announcement, not the bar. Draws nothing by itself.
- `ProgressTrack: PartType` — `ProgressTrack.new()`; plain groove, no semantics. Size/color it.
- `ProgressIndicator: PartType` — `ProgressIndicator.new()`; plain. Set its width from the same number passed to `value`; add `transition("width", ...)` to slide.
- Builders on `Progress`: `value(percent: number)` — announced 0..=100, clamped, moves nothing on screen; `indeterminate(value: boolean)` — withdraws value from a11y tree, animates nothing.
- No events. **tab_index not honoured** on progress parts.

## Scrollbar / ScrollHandle

- `type ScrollbarMode = "scrolling" | "hover" | "always"`
- `Scrollbar: { new: (id) => NativeElement; horizontal: (id) => NativeElement; vertical: (id) => NativeElement }` — both axes / horizontal / vertical.
  - Must be matched **by name** to a scroll area: the scrolling element needs `.id(name)` plus `overflow_scroll`/`overflow_x_scroll`/`overflow_y_scroll`. **Not** `overflow_*_scrollbar` (paints its own bar, shares nothing). Mismatch is logged, not drawn inert.
  - No size/position of its own — fills the element it's placed in (typically `.absolute().inset_0()` inside a `.relative()` parent). Colors from theme.
  - Builders: `mode(value: ScrollbarMode)` (default: theme); `scroll_size(width, height)` — content size when script knows it and the scroll area doesn't; `viewport_from_layout()` — take viewport from the bar's own box (bar down table rows under a fixed header).
- `interface ScrollHandle extends ScrollPosition` (plain scroll areas): `scroll_to_item(index: number): void` (zero-based direct child; request consumed once after layout; already-visible children stay put), `release(): boolean` (throws if used after).
- `ScrollHandle: { new: () => ScrollHandle }` — create in `init()`; attach via `track_scroll(handle)` on the scroll element. `track_scroll` ignores handles on `list`/`uniform_list` (warning logged).
- `ScrollPosition` getters (shared with `VirtualListScrollHandle`): `offset(): Point` (never negative; `{0,0}` at start), `content_size(): Size`, `viewport_size(): Size` (at end when `offset().y + viewport_size().height >= content_size().height - 1`). Lengths in script px; read in event handlers/tasks after layout; all zero before first frame.

## Link

- `Link: ComponentType` — `Link.new(id)`; external HTTP(S) resource via system browser. No styling — draw it yourself.
- `href(url: string)` — absolute `http`/`https` target (must have host).
- Events: `on_click`, `on_key_down/up`, pointer handlers, `on_action`, `key_context` are **wired** on Link (same list as `div`, `Button`, etc.). On other components they are recorded and never reach GPUI (logged).
- Focus: Link builds its **own** focus handle — `track_focus(...)` on it is reported and dropped. `tab_index` **is** honoured.
- Related host fn: `open_url(url: string): void` (context API, L346) — Link's href without the element; absolute http/https only.

## Notes on common builders

- `accessibility_label(s)`, `id(name)` on any element (id ignored where factory takes one). `tab_index` honoured by plain elements and bound controls except `Tab`, `Tabs`, table parts, group parts, progress parts.
- All parts styled with normal element builders (`flex`, `w`, `h`, `bg`, `rounded`, `absolute`, `inset_0`, `transition`, ...).
