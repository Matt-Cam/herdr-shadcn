# Group: calendar

File: `src/calendar.ts` — mini-demo: `tools/mini/calendar/` — validated live in lane 10 (:110), home `/tmp/hs-val-calendar` (left in place; `data/results.json` ends `"done": true` from the final clean run, both themes).

## Calendar — status: **passed**

shadcn/ui's Calendar built on gpui-base's `CalendarState`: the state owns the
month and the selection and hands over the grid via `month_days()`; this
factory draws the whole picture itself (caption, ghost chevron nav, weekday
header, one styled cell per day) exactly as `gpui-kit.d.ts` prescribes — base's
own `Calendar` element is deliberately unbound. Selection is fully controlled:
cells call `state.set_value(...)` and report through `on_change`; chevrons call
`state.prev_month()/next_month()` and report through `on_navigate`.

`herdr-app check` passed (default palette); live-lane validation passed in
**both** themes (shadcn-dark, shadcn-light) with all four Calendar interaction
tests ending true in `data/results.json`.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Month grid renders: caption, weekday header, 5–6 week rows, 32px cells, p-3 root | dark shots; today's cell found at its computed grid slot (accent at window (482,236), i.e. cell(0,5) for Friday Dec 4 2026); grid borders/rows measured by pixel scans |
| Caption "December 2026" (month name + year, text-sm medium) | OCR of the header row (`f01.png` family; nav shots read "January 2027" / "November 2026" after moving) |
| Weekday labels muted-foreground, aligned under the grid | glyph pixels at brightness ≈ `#a1a1aa` along the weekday row (window y 188–212); label order derived at runtime from the first grid cell's weekday (`new Date(day).getDay()`), so the grid lines up whatever day the state's weeks start on |
| Selected day: bg primary, text primary-foreground (rounded-md) | after clicking cell(1,3): sampled `#fafafa` at the cell center with the pointer away, `#18181b`-family text pixels inside; light theme: `#18181b` cell |
| Today: bg accent, text accent-foreground | `#27272a` at cell(0,5) in `/tmp/f01.png` (dark); `#f4f4f5` in the light shot after navigating back to December |
| Hover: unselected day → accent | pointer over cell(2,3): `#27272a`; pointer away: `#09090b` (dark) |
| Hover: selected day keeps colors, dims like bg-primary/90 | pointer over the selected cell: `#e2e2e2` = `with_alpha(#fafafa, 0.9)` over `#09090b`; away: `#fafafa` |
| Click selects the day and the value flows to state | `calendar-day-select: true` (on_change date === the day the demo computed for that cell); `V: 2026-12-09` label OCR — the label renders `state.value()`, not the callback argument |
| Next/prev chevrons move the month (and report it) | `calendar-nav-next` / `calendar-nav-prev: true`; caption OCR "January 2027" after next, "December 2026" after prev |
| Chevron is a ghost icon button with hover accent | pointer over the next chevron: `#27272a` fills its 32px box; away: background |
| Outside days (neighbouring month) drawn muted, clickable | `calendar-outside-day: true` — clicked cell(0,0) (Nov 29 while showing December); caption moved to "November 2026", `V: 2026-11-29` |
| `set_value` itself navigates the grid to the selected month | without any script-side `next/prev_month` call the caption moved exactly one month (an extra call had moved it two — fixed and re-verified) |
| Range selection renders (state set to `[start, end]`) | programmatic range today..+6: start `#fafafa`, middle days `#27272a`, end `#fafafa` (dark); `#18181b`/`#f4f4f5`/`#18181b` (light); rounded ends (`rounded_l`/`rounded_r` builders) |
| `show_outside_days: false` renders the edge cells empty | range calendar with the option off: all four outside-day boxes pure `#09090b` (no muted digits; 1 stray px in 4096 from neighboring cell rounding) |
| `disabled_dates` day renders dimmed (muted at 50%) and blocks the click | clicked cell(1,1) (a `disabled_dates` entry): shot diff **identical**, no results key, value label unchanged |
| Whole `disabled: true` calendar blocks everything | clicked a day cell of the disabled calendar: shot diff **identical`; day glyphs render at ≈50% muted brightness (vs `#a1a1aa` outside days in the enabled calendar) |
| Light theme | `appearance:"light"` flip: background `#ffffff`, selected `#18181b`, today/middle `#f4f4f5`, weekday glyphs ≈ `#71717a`; a live day-click in light re-selected Dec 9 (`V: 2026-12-09`) |
| Dark theme | background `#09090b`, primary `#fafafa`, accent `#27272a`, muted-foreground `#a1a1aa` — all sampled |
| Accessibility labels on day cells, nav buttons, root | wired per the d.ts API (`accessibility_label`, `aria_selected`, `role("list_box_option")` on selected cells); announced not drawn — not visually verifiable in a lane |

### Public API (options object)

`shadCalendar(opts)` returns the styled calendar root.

- `id: string | number` — component id (required, one per calendar)
- `state: CalendarStateHandle` — the month/selection state, created once in
  `init` with `CalendarState.new()` (from gpui-base)
- `on_change?: (date: string, cx) => void` — a day was picked
- `on_navigate?: (year: number, month: number, cx) => void` — the month moved
  via a chevron
- `disabled?: boolean` — whole calendar read-only (days + chevrons)
- `disabled_dates?: string[]` — exact "YYYY-MM-DD" days that stay inert
- `show_outside_days?: boolean` — default true (shadcn's default)
- `popover?: boolean` — populated when the calendar sits on a popover surface:
  uses the popover background (shadcn's bg-transparent-inside-a-popover)
- `chevron_left?: string`, `chevron_right?: string` — svg paths as `svg(path)`
  resolves them (**app-home-relative, i.e. `mods/<yourmod>/icon.svg`**; svg
  elements are single-use, so paths are passed and drawn fresh per calendar);
  defaults follow the shipped demo's `herdr-shadcn-demo/…` prefix
- `aria?: string` — screen-reader label; default "Calendar"

`format_date(date: string)` — "Jan 5, 2026" (the picker label's default).

## DatePicker — status: **passed**

shadcn's date-picker composition on gpui-base's `DatePicker` root: the root
supplies the combobox role, the announced open state and the trigger's place
in the Tab order (`DatePicker.new(id, focus_handle)` — the focus handle is a
constructor argument); this factory draws an outline trigger (calendar icon +
formatted date or placeholder) and a `Popup` holding a popover calendar — the
same pattern the d.ts shows for a `Select`, which is the only working shape
given that the root's keyboard never arrives (see gaps).

`herdr-app check` passed; all three picker interaction tests ended true in
`data/results.json`, both themes.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Trigger renders outline style (h-9, border-input, bg-background, px-3, text-sm, icon + label) | dark/light shots; 240×36 box measured; disabled trigger border sampled at half-opacity (`#121215` = `#27272a` at 0.5) |
| Placeholder in muted-foreground while no value | dim label OCR "Pick a date" before any selection (`P: -` in the status column) |
| Selected date formatted in the trigger | "Jan 15, 2026" OCR'd on the disabled picker (preset value); `P: 2026-12-10` after a pick |
| Trigger press opens the popover below the trigger | `datepicker-open: true` (press on the trigger); surface appears under the trigger, anchored `top_left` (the Select group's verified anchor direction) |
| Trigger border → ring while open/focused | `#d4d4d8` on the trigger's vertical edge while open (dark and light) |
| Popover surface: popover bg, border, rounded-md, shadow | left/right border pixels `#27272a` (dark) / `#e4e4e7` (light) at the surface's 248px width; shadow gradient sampled in light (`f9f9f9→e4e4e7`) |
| Calendar inside the popover: same grid, today accent, selected day primary | today cell `#27272a` in the open popover; after picking Dec 10 and reopening: `#fafafa` at that cell |
| Picking a day selects it, closes the popover, keeps focus on the trigger | `datepicker-select: true`; `P: 2026-12-10`, `O: false`; the same code path re-verified in light (`P: 2026-12-09`) |
| Pressing the open trigger again closes it (toggle) | `O: false` after a second press (open→select→reopen→press cycle in the final run) |
| Press outside the content closes the popover | `datepicker-close-outside: true` — click in empty mod area with the popover open: `O: false` (the surface `v_flex` carries `on_mouse_down_out`; the root does not do this for a Popup-held surface) |
| Disabled picker renders dimmed and blocks the trigger | click on the disabled trigger: shot diff **identical**; it never opened; its preset value renders |
| Light theme | trigger border `#e4e4e7`, ring `#d4d4d8` open, surface border `#e4e4e7`, calendar colors as the Calendar's light row — all sampled |
| Dark theme | trigger border `#27272a`, ring `#d4d4d8`, surface `#27272a` on `#09090b` — all sampled |
| Semantics (combobox role, expanded state via root `open`, trigger a11y label) | wired per the d.ts API; `accessibility_label` is NOT a DatePicker builder (runtime warns and drops it) so the label rides on the drawn trigger |

### Public API (options object)

`shadDatePicker(opts)` returns the styled `DatePicker` root.

- `id: string | number` — component id (required, one per picker)
- `state: CalendarStateHandle` — shared month/selection state (created in
  `init`; the same kind of handle a standalone Calendar takes)
- `trigger_focus: FocusHandle` — created once in `init` via `cx.focus_handle()`;
  the root's constructor argument and the drawn trigger's keyboard handle
- `open: boolean` — controlled open state, owned by the mod
- `on_change?: (date: string, cx) => void` — a day was picked (also closes)
- `on_open_change?: (open: boolean, cx) => void` — trigger press, outside
  press, Escape-on-surface
- `on_dismiss?: (cx) => void` — Escape dismissal (see gap 1)
- `on_navigate?: (year, month, cx) => void` — the popover calendar's chevrons
- `placeholder?: string` (default "Pick a date"), `format?: (date) => string`
  (default `format_date`), `width?: number` (trigger px, default 240),
  `disabled?: boolean`, `aria?: string`
- `chevron_left?`, `chevron_right?`, `calendar_icon?: string` — svg paths,
  same convention as the Calendar's

### Skipped features (with reasons and the API that would be needed)

1. **Escape does not close the picker** (shadcn closes on Escape). Verified
   live: with the popover open, `xdotool key Escape` left `O: true`. The d.ts
   documents why: base's DatePicker handles Enter/Escape but sets no key
   context, so no key binding matches and `on_open_change` never fires; an
   `on_key_down` on the surface does not fire either because nothing focuses
   it. The surface's `on_key_down` escape handler is wired anyway (for the day
   the runtime focuses a `track_focus`'d surface). Needed: a base key context
   for DatePicker (as `Select` has), or a way to give the drawn surface the
   keyboard while the popover is open.
2. **No keyboard day navigation / Enter-to-open** (shadcn + react-day-picker
   navigate with arrows and select with Enter). Same root cause as gap 1, and
   a script-drawn grid has no highlight to move. Needed: base's own calendar
   element (deliberately unbound in this runtime) or a focusable grid with key
   bindings.
3. **captionLayout "dropdown" (month/year dropdowns)** and **week numbers**
   (react-day-picker's `showWeekNumber`, `weekStartsOn` option) are not
   shipped — smaller than shadcn; the grid always starts on the state's own
   first weekday and the caption is a plain label. Composable later: month
   dropdowns would be a `shadSelect` beside the caption; week numbers a
   plain extra column reading `new Date(day).getWeek()`-style math.
4. **Min/max dates, multi-month, `mode` typing** — `CalendarState` has no
   bounds or multi-month surface (`month_days()` is one month); `mode` is not
   a runtime concept (the value already carries single-vs-range). Needed for
   bounds: clamping in `set_value`, which the state does not offer.

### Runtime facts learned (for other groups / README)

- `CalendarState.set_value(date)` **navigates the grid to the selected date's
  month by itself** when the date is outside the shown month (verified live:
  selecting Nov 29 from a December grid moved the caption to November with no
  script-side nav; an extra `prev_month()` on top had moved it to October).
- `DatePicker.new(id, handle)` rejects `accessibility_label` (WARN: "not a
  DatePicker method") — put a11y on the drawn trigger, not the root.
- `accessibility_label` aside, the generic builders (`open`, `on_open_change`,
  `disabled`, children) do land on a DatePicker root.
- `Popup` + a script-held `open` works for a DatePicker exactly as for a
  Select; the surface must dismiss itself (`on_mouse_down_out`), and
  `anchor("top_left")` is the below-the-trigger direction.
- svg elements are **single-use**: an icon passed as a built Element into two
  components throws "element was already added to a parent" (found by
  `herdr-app check`). Pass svg **paths** and build fresh per component — the
  convention this file and `select.ts`'s `icons` use.

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadCalendar as Calendar, shadDatePicker as DatePicker, format_date } from "./calendar";`
  `export type { CalendarOptions, DatePickerOptions } from "./calendar";`
- Demo mod (`mods/herdr-shadcn-demo/`): ship `chevron-left.svg`,
  `chevron-right.svg` and `calendar.svg` (lucide icons, same stroke style as
  the existing `check.svg`; copies are in `tools/mini/calendar/`) if the demo
  uses the default icon paths — or pass explicit paths as the mini does.
- No `tokens.ts` changes needed.
