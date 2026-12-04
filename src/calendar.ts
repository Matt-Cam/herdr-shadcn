// herdr-shadcn Calendar / DatePicker: shadcn/ui's month grid and its
// popover picker on gpui-base's headless CalendarState and DatePicker root.
//
// `CalendarState` owns the month and the selection (create it in `init`,
// never in `render`); `month_days()` hands over the grid — weeks of seven
// "YYYY-MM-DD" strings with the neighbouring months' days at the edges —
// and this factory draws it: caption, ghost chevron nav, weekday header and
// one styled cell per day (selected primary, range ends primary / middle
// accent, today accent, outside and disabled days muted). Selection is fully
// controlled: cells call `state.set_value(...)` and report through
// `on_change`; nav buttons call `state.prev_month()/next_month()` and report
// through `on_navigate`.
//
// `DatePicker` is the shadcn date-picker composition: the gpui-base
// `DatePicker` root supplies the combobox role and the announced open state,
// this factory draws an outline trigger (icon + formatted date or
// placeholder) and a `Popup` holding the calendar in a popover surface —
// the same pattern the root's d.ts example shows for a `Select`.

import { CalendarDate, DatePicker, Popup, h_flex, v_flex } from "gpui-base";
import type { CalendarStateHandle } from "gpui-base";
import { div, svg } from "gpui-kit";
import type {
  Color,
  Context,
  Element,
  FocusHandle,
  NativeElement,
} from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

export { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Shared date helpers

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/** The trigger label's default format: "Jan 5, 2026". */
export function format_date(date: string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

// ---------------------------------------------------------------------------
// Calendar

export interface CalendarOptions {
  /** Component id, required by the runtime (one per calendar). */
  id: string | number;
  /** The month/selection state, created once in the mod's `init`. */
  state: CalendarStateHandle;
  /** A day was picked: `handler(date, cx)` with the "YYYY-MM-DD" string. */
  on_change?: (date: string, cx: Context) => void;
  /** The month moved via the chevrons: `handler(year, month, cx)`. */
  on_navigate?: (year: number, month: number, cx: Context) => void;
  /** Whole calendar read-only: no cell or chevron responds. */
  disabled?: boolean;
  /** Exact "YYYY-MM-DD" days that render dimmed and refuse selection. */
  disabled_dates?: string[];
  /** Whether neighbouring-month days at the grid edges are drawn. Default true (shadcn). */
  show_outside_days?: boolean;
  /** Populated when the calendar sits on a popover surface: uses the
   *  popover background instead of the page background (shadcn's
   *  bg-transparent-inside-a-popover rule). */
  popover?: boolean;
  /** Nav icons as svg paths `svg(path)` resolves (app-home-relative, i.e.
   *  `mods/<yourmod>/icon.svg`); defaults follow the shipped demo's
   *  `herdr-shadcn-demo/…` prefix. Icons are svg elements and single-use,
   *  so they are passed as paths and drawn fresh per calendar. */
  chevron_left?: string;
  chevron_right?: string;
  /** Screen-reader label. Default "Calendar". */
  aria?: string;
}

// shadcn's calendar cell is size-8 (32px); the month is the 7x-wide grid.
const CELL = 32;
const WEEK_GAP = 8;

/** What a day's relation to the selection is. */
type DayKind = "none" | "selected" | "start" | "end" | "middle";

export function shadCalendar(opts: CalendarOptions): NativeElement {
  const t = tokens();
  const state = opts.state;
  const calDisabled = opts.disabled === true;
  const outsideHidden = opts.show_outside_days === false;
  const disabledDates = opts.disabled_dates ?? [];

  const value = state.value();
  // CalendarDate: a single day, a [start, end] range, or null.
  let selSingle: string | null = null;
  let selStart: string | null = null;
  let selEnd: string | null = null;
  if (typeof value === "string") {
    selSingle = value;
  } else if (Array.isArray(value)) {
    selStart = value[0];
    selEnd = value[1];
  }

  const month = state.month();
  const year = state.year();
  const prefix = `${year}-${twoDigits(month)}`;
  const today = state.today();
  const caption = `${MONTHS[month - 1]} ${year}`;

  const grid = state.month_days()[0];

  // Line the weekday labels up under the grid: read the weekday of the
  // first cell and rotate the label order to match, so the grid is correct
  // whatever week day the state starts its weeks on.
  let weekStarts = 0;
  const first = new Date(grid[0][0]);
  if (!Number.isNaN(first.getTime())) weekStarts = first.getDay();
  const weekdayLabels = WEEKDAYS.slice(weekStarts).concat(WEEKDAYS.slice(0, weekStarts));

  const kindOf = (day: string): DayKind => {
    if (selSingle !== null && day === selSingle) return "selected";
    if (selStart !== null && day === selStart) return "start";
    if (selEnd !== null && day === selEnd) return "end";
    if (selStart !== null && selEnd !== null && day > selStart && day < selEnd) {
      return "middle";
    }
    return "none";
  };

  // One grid cell. Events are wired on plain divs (the brief's wired list);
  // every handler uses its own cx.
  const dayCell = (day: string): Element => {
    const outside = day.slice(0, 7) !== prefix;
    const kind = kindOf(day);
    const isToday = day === today;
    const dayDisabled = calDisabled || disabledDates.includes(day);

    let bg: Color | null = null;
    let fg: Color = t.foreground;
    if (kind === "selected" || kind === "start" || kind === "end") {
      bg = t.primary;
      fg = t.primary_foreground;
    } else if (kind === "middle") {
      bg = t.accent;
      fg = t.accent_foreground;
    } else if (isToday) {
      bg = t.accent;
      fg = t.accent_foreground;
    } else if (outside) {
      fg = t.muted_foreground;
    }

    let e = div()
      .id(`${opts.id}-day-${day}`)
      .w(CELL)
      .h(CELL)
      .flex_none()
      .items_center()
      .justify_center()
      .rounded_md()
      .text_sm()
      .font_normal()
      .text_color(fg)
      .child(String(Number(day.slice(8))))
      .accessibility_label(`${MONTHS[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}, ${day.slice(0, 4)}`)
      .when(kind === "start", (el) => el.rounded_r(0))
      .when(kind === "end", (el) => el.rounded_l(0))
      .when(kind === "middle", (el) => el.rounded_l(0).rounded_r(0))
      .when(kind === "none" || outside, (el) => el.aria_selected(false))
      .when(kind !== "none", (el) => el.aria_selected(true).role("list_box_option"))
      .when(isToday && kind === "none", (el) => el.accessibility_label(`Today, ${day}`));

    if (bg !== null) e = e.bg(bg);

    if (dayDisabled) {
      // shadcn's disabled day: muted text at half opacity, inert.
      return e.text_color(t.muted_foreground).opacity(0.5);
    }

    // shadcn's day button: ghost cells hover to accent; selected cells keep
    // their colors and dim like a primary button hover (bg-primary/90).
    const hoverBg: Color =
      bg === t.primary ? with_alpha(t.primary, 0.9) : t.accent;
    const hoverFg: Color =
      bg === t.primary ? t.primary_foreground : t.accent_foreground;

    return e
      .cursor_pointer()
      .hover((s) => s.bg(hoverBg).text_color(hoverFg))
      .on_click((_e, cx) => {
        // `set_value` moves the grid to the selected date's month itself
        // when the day belongs to a neighbouring month (verified live:
        // an extra next/prev_month here navigated one month too far),
        // so selecting an outside day shows it on screen like shadcn's.
        state.set_value(day);
        opts.on_change?.(day, cx);
        cx.notify();
      });
  };

  // Ghost icon chevron (shadcn's button_previous/next: size-8 ghost).
  const navButton = (id: string, iconPath: string, forward: boolean): Element => {
    let e = h_flex()
      .id(id)
      .absolute()
      .top(0)
      .when(forward, (el) => el.right(0))
      .when(!forward, (el) => el.left(0))
      .w(CELL)
      .h(CELL)
      .items_center()
      .justify_center()
      .rounded_md()
      .flex_none()
      .accessibility_label(forward ? "Next month" : "Previous month")
      .child(svg(iconPath).size(16).flex_none());
    if (calDisabled) return e.opacity(0.5);
    return e
      .cursor_pointer()
      .hover((s) => s.bg(t.accent))
      .on_click((_e, cx) => {
        if (forward) state.next_month();
        else state.prev_month();
        opts.on_navigate?.(state.year(), state.month(), cx);
        cx.notify();
      });
  };

  const chevronLeft = opts.chevron_left ?? "herdr-shadcn-demo/chevron-left.svg";
  const chevronRight = opts.chevron_right ?? "herdr-shadcn-demo/chevron-right.svg";

  const weekdays = h_flex()
    .id(`${opts.id}-weekdays`)
    .flex_none()
    .w_full()
    .h(24)
    .items_center()
    .children(
      weekdayLabels.map((label, i) =>
        div()
          .id(`${opts.id}-weekday-${i}`)
          .w(CELL)
          .flex_none()
          .items_center()
          .justify_center()
          .text_xs()
          .font_normal()
          .text_color(t.muted_foreground)
          .child(label),
      ),
    );

  const weeks = v_flex()
    .id(`${opts.id}-weeks`)
    .flex_none()
    .gap(WEEK_GAP)
    .children(
      grid.map((week, r) =>
        h_flex()
          .id(`${opts.id}-week-${r}`)
          .flex_none()
          .children(
            week.map((day) =>
              outsideHidden && day.slice(0, 7) !== prefix
                ? div().id(`${opts.id}-empty-${day}`).w(CELL).h(CELL).flex_none()
                : dayCell(day),
            ),
          ),
      ),
    );

  // The month: caption row with the chevron nav absolutely laid over it
  // (shadcn: nav inset-x-0 top-0, caption centered), then the grid.
  const monthEl = v_flex()
    .id(`${opts.id}-month`)
    .w(CELL * 7)
    .flex_none()
    .gap(WEEK_GAP)
    .children([
      h_flex()
        .id(`${opts.id}-header`)
        .relative()
        .w_full()
        .h(CELL)
        .flex_none()
        .children([
          div()
            .id(`${opts.id}-caption`)
            .absolute()
            .left(0)
            .top(0)
            .w_full()
            .h(CELL)
            .items_center()
            .justify_center()
            .text_sm()
            .font_medium()
            .text_color(t.foreground)
            .child(caption),
          navButton(`${opts.id}-prev`, chevronLeft, false),
          navButton(`${opts.id}-next`, chevronRight, true),
        ]),
      weekdays,
      weeks,
    ]);

  // shadcn root: p-3, bg-background (transparent over a popover).
  return v_flex()
    .id(`${opts.id}`)
    .accessibility_label(opts.aria ?? "Calendar")
    .w(CELL * 7 + 24)
    .flex_none()
    .p(12)
    .rounded_md()
    .bg(opts.popover === true ? t.popover : t.background)
    .child(monthEl);
}

// ---------------------------------------------------------------------------
// DatePicker

export interface DatePickerOptions {
  /** Component id, required by gpui-base (one per picker). */
  id: string | number;
  /** The shared month/selection state, created once in the mod's `init`. */
  state: CalendarStateHandle;
  /** The trigger's focus handle, created once in `init`; the DatePicker
   *  root's keyboard runs through it. */
  trigger_focus: FocusHandle;
  /** Controlled open state, owned by the mod. */
  open: boolean;
  /** A day was picked in the popover: `handler(date, cx)`. */
  on_change?: (date: string, cx: Context) => void;
  /** The open state changed (trigger press, outside press, Escape). */
  on_open_change?: (open: boolean, cx: Context) => void;
  /** The popover was dismissed with Escape. */
  on_dismiss?: (cx: Context) => void;
  /** The calendar's month moved via its chevrons while open. */
  on_navigate?: (year: number, month: number, cx: Context) => void;
  /** Text while nothing is selected. Default "Pick a date". */
  placeholder?: string;
  /** Trigger label formatter; default `format_date` ("Jan 5, 2026"). */
  format?: (date: string) => string;
  /** Fixed trigger width in px. Default 240. */
  width?: number;
  disabled?: boolean;
  /** Screen-reader label; defaults to the placeholder. */
  aria?: string;
  /** Nav/trigger icons as svg paths `svg(path)` resolves (app-home-relative,
   *  i.e. `mods/<yourmod>/icon.svg`); defaults follow the shipped demo's
   *  `herdr-shadcn-demo/…` prefix. Icons are svg elements and single-use,
   *  so they are passed as paths and drawn fresh per picker. */
  chevron_left?: string;
  chevron_right?: string;
  calendar_icon?: string;
}

export function shadDatePicker(opts: DatePickerOptions): NativeElement {
  const t = tokens();
  const state = opts.state;
  const width = opts.width ?? 240;
  const placeholder = opts.placeholder ?? "Pick a date";
  const disabled = opts.disabled === true;

  const value = state.value();
  const selected = typeof value === "string" ? value : null;
  const label = selected !== null ? (opts.format ?? format_date)(selected) : placeholder;
  const labelColor = selected !== null ? t.foreground : t.muted_foreground;

  let triggerFocused = false;
  try {
    triggerFocused = opts.trigger_focus.is_focused();
  } catch {
    triggerFocused = false;
  }

  // shadcn's date-picker trigger: an outline button (h-9, border-input,
  // bg-background, px-3, text-sm) with a calendar icon and the date.
  const icon = svg(opts.calendar_icon ?? "herdr-shadcn-demo/calendar.svg").size(16);

  let trigger = h_flex()
    .id(`${opts.id}-trigger`)
    .track_focus(opts.trigger_focus)
    .w(width)
    .h(36)
    .px(12)
    .gap(8)
    .items_center()
    .rounded_md()
    .border(1)
    .border_color(triggerFocused || opts.open ? t.ring : t.input)
    .bg(t.background)
    .child(icon.flex_none().text_color(t.muted_foreground))
    .child(div().text_sm().text_color(labelColor).child(label))
    .accessibility_label(opts.aria ?? label);

  if (!disabled) {
    // Act on the press, not the release (the Select pattern): a press while
    // open is also the outside press that closes it, and a click-time toggle
    // could read a re-rendered state and reopen.
    trigger = trigger
      .cursor_pointer()
      .hover((s) => s.border_color(t.ring))
      .on_mouse_down("left", (_e, cx) => {
        opts.on_open_change?.(!opts.open, cx);
        cx.notify();
      });
  } else {
    trigger = trigger.opacity(0.5);
  }

  // The popover surface (shadcn PopoverContent with p-0): the calendar
  // brings its own p-3 padding on the popover background. It dismisses
  // itself on an outside press or Escape — the root's on_open_change does
  // not fire for a Popup-held surface.
  const surface = v_flex()
    .id(`${opts.id}-content`)
    .w(CELL * 7 + 24)
    .flex_none()
    .p(0)
    .rounded_md()
    .border(1)
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .shadow_md()
    .child(
      shadCalendar({
        id: `${opts.id}-calendar`,
        state,
        popover: true,
        chevron_left: opts.chevron_left,
        chevron_right: opts.chevron_right,
        on_change: (day, cx) => {
          opts.trigger_focus.focus();
          opts.on_change?.(day, cx);
          opts.on_open_change?.(false, cx);
          cx.notify();
        },
        on_navigate: (y, m, cx) => {
          opts.on_navigate?.(y, m, cx);
        },
        aria: opts.aria ?? label,
      }),
    )
    .on_mouse_down_out((_e, cx) => {
      if (opts.open) opts.on_open_change?.(false, cx);
    })
    .on_key_down((e, cx) => {
      if (e.keystroke === "escape") {
        opts.on_dismiss?.(cx);
        opts.on_open_change?.(false, cx);
        cx.stop_propagation();
      }
    });

  // The root: combobox semantics + the announced open state. The focus
  // handle is a constructor argument (the d.ts's rule for a DatePicker).
  // Enter/Escape never reach the root today (no key context is set), so
  // the trigger press and the surface's own handlers do the work;
  // on_open_change is wired for the day that changes.
  return DatePicker.new(opts.id, opts.trigger_focus)
    .disabled(disabled)
    .open(opts.open)
    .on_open_change((open, cx) => {
      opts.on_open_change?.(open, cx);
    })
    .child(
      Popup.new(`${opts.id}-popup`, trigger)
        .anchor("top_left")
        .when(opts.open, (el) => el.content(surface)),
    );
}
