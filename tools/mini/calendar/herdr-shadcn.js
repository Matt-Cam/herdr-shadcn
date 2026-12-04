// src/calendar.ts
import { DatePicker, Popup, h_flex, v_flex } from "gpui-base";
import { div, svg } from "gpui-kit";

// src/tokens.ts
import { theme } from "herdr";
function tokens() {
  const t = theme();
  return {
    background: t.background,
    foreground: t.foreground,
    card: t.card ?? t.popover ?? t.raised,
    card_foreground: t.card_foreground ?? t.foreground,
    popover: t.popover,
    popover_foreground: t.foreground,
    primary: t.primary ?? t.solid,
    primary_foreground: t.primary_foreground ?? t.solid_foreground,
    secondary: t.secondary ?? t.raised,
    secondary_foreground: t.secondary_foreground ?? t.foreground,
    muted: t.secondary ?? t.raised,
    muted_foreground: t.muted_foreground ?? t.dim ?? t.muted,
    accent: t.accent ?? t.hover,
    accent_foreground: t.accent_foreground ?? t.foreground,
    destructive: t.destructive ?? t.blocked,
    destructive_foreground: t.destructive_foreground ?? t.foreground,
    border: t.border,
    input: t.input,
    ring: t.ring
  };
}
function with_alpha(color, alpha) {
  const a = Math.round(alpha * 255).toString(16).padStart(2, "0");
  return (color.length === 9 ? color.slice(0, 7) : color) + a;
}

// src/calendar.ts
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
var WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function format_date(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function twoDigits(n) {
  return String(n).padStart(2, "0");
}
var CELL = 32;
var WEEK_GAP = 8;
function shadCalendar(opts) {
  const t = tokens();
  const state = opts.state;
  const calDisabled = opts.disabled === true;
  const outsideHidden = opts.show_outside_days === false;
  const disabledDates = opts.disabled_dates ?? [];
  const value = state.value();
  let selSingle = null;
  let selStart = null;
  let selEnd = null;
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
  let weekStarts = 0;
  const first = new Date(grid[0][0]);
  if (!Number.isNaN(first.getTime())) weekStarts = first.getDay();
  const weekdayLabels = WEEKDAYS.slice(weekStarts).concat(WEEKDAYS.slice(0, weekStarts));
  const kindOf = (day) => {
    if (selSingle !== null && day === selSingle) return "selected";
    if (selStart !== null && day === selStart) return "start";
    if (selEnd !== null && day === selEnd) return "end";
    if (selStart !== null && selEnd !== null && day > selStart && day < selEnd) {
      return "middle";
    }
    return "none";
  };
  const dayCell = (day) => {
    const outside = day.slice(0, 7) !== prefix;
    const kind = kindOf(day);
    const isToday = day === today;
    const dayDisabled = calDisabled || disabledDates.includes(day);
    let bg = null;
    let fg = t.foreground;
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
    let e = div().id(`${opts.id}-day-${day}`).w(CELL).h(CELL).flex_none().items_center().justify_center().rounded_md().text_sm().font_normal().text_color(fg).child(String(Number(day.slice(8)))).accessibility_label(`${MONTHS[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}, ${day.slice(0, 4)}`).when(kind === "start", (el) => el.rounded_r(0)).when(kind === "end", (el) => el.rounded_l(0)).when(kind === "middle", (el) => el.rounded_l(0).rounded_r(0)).when(kind === "none" || outside, (el) => el.aria_selected(false)).when(kind !== "none", (el) => el.aria_selected(true).role("list_box_option")).when(isToday && kind === "none", (el) => el.accessibility_label(`Today, ${day}`));
    if (bg !== null) e = e.bg(bg);
    if (dayDisabled) {
      return e.text_color(t.muted_foreground).opacity(0.5);
    }
    const hoverBg = bg === t.primary ? with_alpha(t.primary, 0.9) : t.accent;
    const hoverFg = bg === t.primary ? t.primary_foreground : t.accent_foreground;
    return e.cursor_pointer().hover((s) => s.bg(hoverBg).text_color(hoverFg)).on_click((_e, cx) => {
      state.set_value(day);
      opts.on_change?.(day, cx);
      cx.notify();
    });
  };
  const navButton = (id, iconPath, forward) => {
    let e = h_flex().id(id).absolute().top(0).when(forward, (el) => el.right(0)).when(!forward, (el) => el.left(0)).w(CELL).h(CELL).items_center().justify_center().rounded_md().flex_none().accessibility_label(forward ? "Next month" : "Previous month").child(svg(iconPath).size(16).flex_none());
    if (calDisabled) return e.opacity(0.5);
    return e.cursor_pointer().hover((s) => s.bg(t.accent)).on_click((_e, cx) => {
      if (forward) state.next_month();
      else state.prev_month();
      opts.on_navigate?.(state.year(), state.month(), cx);
      cx.notify();
    });
  };
  const chevronLeft = opts.chevron_left ?? "herdr-shadcn-demo/chevron-left.svg";
  const chevronRight = opts.chevron_right ?? "herdr-shadcn-demo/chevron-right.svg";
  const weekdays = h_flex().id(`${opts.id}-weekdays`).flex_none().w_full().h(24).items_center().children(
    weekdayLabels.map(
      (label, i) => div().id(`${opts.id}-weekday-${i}`).w(CELL).flex_none().items_center().justify_center().text_xs().font_normal().text_color(t.muted_foreground).child(label)
    )
  );
  const weeks = v_flex().id(`${opts.id}-weeks`).flex_none().gap(WEEK_GAP).children(
    grid.map(
      (week, r) => h_flex().id(`${opts.id}-week-${r}`).flex_none().children(
        week.map(
          (day) => outsideHidden && day.slice(0, 7) !== prefix ? div().id(`${opts.id}-empty-${day}`).w(CELL).h(CELL).flex_none() : dayCell(day)
        )
      )
    )
  );
  const monthEl = v_flex().id(`${opts.id}-month`).w(CELL * 7).flex_none().gap(WEEK_GAP).children([
    h_flex().id(`${opts.id}-header`).relative().w_full().h(CELL).flex_none().children([
      div().id(`${opts.id}-caption`).absolute().left(0).top(0).w_full().h(CELL).items_center().justify_center().text_sm().font_medium().text_color(t.foreground).child(caption),
      navButton(`${opts.id}-prev`, chevronLeft, false),
      navButton(`${opts.id}-next`, chevronRight, true)
    ]),
    weekdays,
    weeks
  ]);
  return v_flex().id(`${opts.id}`).accessibility_label(opts.aria ?? "Calendar").w(CELL * 7 + 24).flex_none().p(12).rounded_md().bg(opts.popover === true ? t.popover : t.background).child(monthEl);
}
function shadDatePicker(opts) {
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
  const icon = svg(opts.calendar_icon ?? "herdr-shadcn-demo/calendar.svg").size(16);
  let trigger = h_flex().id(`${opts.id}-trigger`).track_focus(opts.trigger_focus).w(width).h(36).px(12).gap(8).items_center().rounded_md().border(1).border_color(triggerFocused || opts.open ? t.ring : t.input).bg(t.background).child(icon.flex_none().text_color(t.muted_foreground)).child(div().text_sm().text_color(labelColor).child(label)).accessibility_label(opts.aria ?? label);
  if (!disabled) {
    trigger = trigger.cursor_pointer().hover((s) => s.border_color(t.ring)).on_mouse_down("left", (_e, cx) => {
      opts.on_open_change?.(!opts.open, cx);
      cx.notify();
    });
  } else {
    trigger = trigger.opacity(0.5);
  }
  const surface = v_flex().id(`${opts.id}-content`).w(CELL * 7 + 24).flex_none().p(0).rounded_md().border(1).border_color(t.border).bg(t.popover).text_color(t.popover_foreground).shadow_md().child(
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
      aria: opts.aria ?? label
    })
  ).on_mouse_down_out((_e, cx) => {
    if (opts.open) opts.on_open_change?.(false, cx);
  }).on_key_down((e, cx) => {
    if (e.keystroke === "escape") {
      opts.on_dismiss?.(cx);
      opts.on_open_change?.(false, cx);
      cx.stop_propagation();
    }
  });
  return DatePicker.new(opts.id, opts.trigger_focus).disabled(disabled).open(opts.open).on_open_change((open, cx) => {
    opts.on_open_change?.(open, cx);
  }).child(
    Popup.new(`${opts.id}-popup`, trigger).anchor("top_left").when(opts.open, (el) => el.content(surface))
  );
}
export {
  format_date,
  shadCalendar,
  shadDatePicker,
  tokens,
  with_alpha
};
