// Mini-demo for the calendar group: Calendar, DatePicker.
// Renders an interactive calendar, a range calendar, a disabled calendar,
// two date pickers (interactive + disabled) and flips booleans in
// <appHome>/data/results.json as interactions succeed:
//
//   calendar-day-select    clicking a day selects it (value flows to state)
//   calendar-nav-next      the right chevron moves the month forward
//   calendar-nav-prev      the left chevron moves the month back
//   calendar-outside-day   clicking a neighbouring-month day selects it
//   datepicker-open        trigger press opens the popover
//   datepicker-select      picking a day updates state + closes the popover
//   datepicker-close-outside  a press outside closes the popover
//
// Negative tests (no results key must ever appear): the interactive
// calendar's disabled day, and the disabled picker's trigger.
// The 8x8 magenta marker at the root's top-left gives the shell the root
// origin for xdotool coordinates; every section is absolutely positioned
// from it. Layout constants (all relative to the root origin):
//   interactive calendar grid origin (36, 68); cell(r,c) center
//     = (52 + 32*c, 156 + 40*r); prev chevron center (52, 84),
//     next chevron center (244, 84).
//   status labels at (300, 56); disabled calendar at (676, 56);
//   range calendar at (24, 400); disabled picker trigger at (300, 620);
//   picker trigger top-left (676, 396); its popover grid origin (689, 445);
//     cell(r,c) center = (705 + 32*c, 533 + 40*r).
import { View, div } from "gpui-kit";
import { v_flex, CalendarState } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { shadCalendar, shadDatePicker, tokens as t } from "./herdr-shadcn.js";

const WANT = [
  "calendar-day-select",
  "calendar-nav-next",
  "calendar-nav-prev",
  "calendar-outside-day",
  "datepicker-open",
  "datepicker-select",
  "datepicker-close-outside",
];

const ICONS = {
  chevron_left: "mods/calendar/chevron-left.svg",
  chevron_right: "mods/calendar/chevron-right.svg",
  calendar: "mods/calendar/calendar.svg",
};

const iso = (d) => d.toISOString().slice(0, 10);

function gridOf(state) {
  return state.month_days()[0];
}

function prefixOf(state) {
  const m = String(state.month()).padStart(2, "0");
  return `${state.year()}-${m}`;
}

export default class Mini extends View {
  init(_props, cx) {
    this.cal = CalendarState.new();      // interactive calendar
    this.calRange = CalendarState.new(); // range demo (pixels only)
    this.calDisabled = CalendarState.new();
    this.pick = CalendarState.new();     // interactive picker
    this.pickDisabled = CalendarState.new();

    // Range demo: today .. today + 6 days.
    const today = this.calRange.today();
    const end = new Date(today);
    this.calRange.set_value([today, iso(new Date(end.getTime() + 6 * 86400000))]);
    this.pickDisabled.set_value("2026-01-15");

    this.pickOpen = false;
    this.results = {};
    this.saved = undefined;
    this.justSelected = false;
    this.f = { trig: cx.focus_handle(), trig2: cx.focus_handle() };

    // Read back the month shown before any navigation (see nav tests).
    this.initYear = this.cal.year();
    this.initMonth = this.cal.month();
    this.initIdx = this.initYear * 12 + (this.initMonth - 1);
    this.shownPrefix = prefixOf(this.cal);

    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (WANT.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  // Recomputed every render: which day the (1,3) cell holds, which grid
  // cell is a neighbouring-month day, the month currently shown.
  track() {
    const grid = gridOf(this.cal);
    this.cellDate = grid[1][3];
    this.shownPrefix = prefixOf(this.cal);
    this.outside = null;
    outer: for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < 7; c++) {
        if (grid[r][c].slice(0, 7) !== this.shownPrefix) {
          this.outside = { r, c, day: grid[r][c] };
          break outer;
        }
      }
    }
  }

  label(id, text) {
    return div().id(id).text_sm().text_color(t().foreground).child(text);
  }

  render(_cx) {
    this.track();
    const g = gridOf(this.cal);

    return div()
      .id("mini-root")
      .size_full()
      .children([
        // origin marker for the shell (8x8 magenta at the root's corner)
        div().absolute().left(2).top(2).w(8).h(8).bg("#ff00ff"),

        div().absolute().left(24).top(12).text_xl().font_semibold()
          .text_color(t().foreground).child("Calendar"),

        // interactive calendar at (24, 56); its first disabled day is the
        // (1,1) cell; its day cells report through the handlers below
        div().absolute().left(24).top(56).child(
          shadCalendar({
            id: "cal",
            state: this.cal,
            chevron_left: ICONS.chevron_left,
            chevron_right: ICONS.chevron_right,
            disabled_dates: [g[1][1]],
            on_change: (date, cx) => {
              if (date === this.cellDate) this.pass("calendar-day-select", cx);
              if (date.slice(0, 7) !== this.shownPrefix) {
                this.pass("calendar-outside-day", cx);
              }
            },
            on_navigate: (year, month, cx) => {
              const idx = year * 12 + (month - 1);
              if (idx === this.initIdx + 1) this.pass("calendar-nav-next", cx);
              if (idx === this.initIdx) this.pass("calendar-nav-prev", cx);
            },
          }),
        ),

        // status labels (x 560): the live selection, the outside-day cell
        // (OCR'd by the shell to learn where to click) and the picker state
        v_flex().absolute().left(300).top(56).flex_none().gap(8).children([
          this.label("v-label", "V: " + String(this.cal.value() ?? "-")),
          this.label("v-outside", this.outside
            ? `OUTSIDE-AT ${this.outside.r} ${this.outside.c}`
            : "OUTSIDE-AT none"),
          this.label("v-caption", "M: " + this.cal.year() + "-" + prefixOf(this.cal).slice(5)),
          this.label("p-label", "P: " + String(this.pick.value() ?? "-")),
          this.label("p-open", "O: " + String(this.pickOpen)),
          this.label("p-done", "D: " + String(this.results.done === true)),
        ]),

        // range calendar: set programmatically in init; verified by pixels
        div().absolute().left(24).top(352).text_sm().font_medium()
          .text_color(t().muted_foreground).child("Range"),
        // range calendar: set programmatically in init; verified by pixels.
        // show_outside_days:false (shadcn's option) is exercised here: the
        // neighbouring-month cells render empty instead of muted
        div().absolute().left(24).top(376).child(
          shadCalendar({
            id: "cal-range",
            state: this.calRange,
            show_outside_days: false,
            chevron_left: ICONS.chevron_left,
            chevron_right: ICONS.chevron_right,
          }),
        ),

        // disabled calendar: nothing in it may respond
        div().absolute().left(676).top(12).text_sm().font_medium()
          .text_color(t().muted_foreground).child("Disabled"),
        div().absolute().left(676).top(56).child(
          shadCalendar({
            id: "cal-disabled",
            state: this.calDisabled,
            disabled: true,
            chevron_left: ICONS.chevron_left,
            chevron_right: ICONS.chevron_right,
          }),
        ),

        // DatePicker at (676, 396); its popover opens below the trigger
        div().absolute().left(676).top(368).text_sm().font_medium()
          .text_color(t().muted_foreground).child("DatePicker"),
        div().absolute().left(676).top(396).child(
          shadDatePicker({
            id: "picker",
            state: this.pick,
            trigger_focus: this.f.trig,
            open: this.pickOpen,
            placeholder: "Pick a date",
            chevron_left: ICONS.chevron_left,
            chevron_right: ICONS.chevron_right,
            calendar_icon: ICONS.calendar,
            on_change: (date, cx) => {
              this.justSelected = true;
              this.pass("datepicker-select", cx);
            },
            on_open_change: (open, cx) => {
              this.pickOpen = open;
              if (open) {
                this.pass("datepicker-open", cx);
              } else if (this.justSelected) {
                // the close that follows a selection is the picker's own
                this.justSelected = false;
              } else if (this.results["datepicker-open"] === true) {
                this.pass("datepicker-close-outside", cx);
              }
            },
          }),
        ),

        // disabled picker: must never open
        div().absolute().left(300).top(620).child(
          shadDatePicker({
            id: "picker-disabled",
            state: this.pickDisabled,
            trigger_focus: this.f.trig2,
            open: false,
            disabled: true,
            chevron_left: ICONS.chevron_left,
            chevron_right: ICONS.chevron_right,
            calendar_icon: ICONS.calendar,
          }),
        ),
      ]);
  }
}
