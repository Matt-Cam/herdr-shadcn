// herdr-shadcn Combobox: shadcn/ui's searchable select — an outline trigger
// showing the chosen value, and a popover holding a filter input and an
// option list with a check on the selected row — on gpui-base's headless
// Combobox root, its Popup surface and a retained InputState.
//
// The root owns the semantics: the combobox role, the announced expanded
// state, the controlled open state, and the keyboard's move between trigger
// and list (Enter and ↓ open, Escape dismisses, Enter on an open root
// reports through on_confirm). Everything on screen is drawn here.
//
// Like every gpui-base primitive it is controlled: open, selected value,
// query and highlight all live in a state object the mod creates ONCE in
// `init` via `newComboboxState(...)` and hands back in on every render.
// Typing updates the query only after the mod re-renders, so the mod must
// register `state.input.on("change", (_e, cx) => cx.notify())` (plus any
// highlight reset it wants) — the state accepts one handler per event,
// which is why this factory never registers one itself.

import { Combobox, InputState, Popup, Input, h_flex, v_flex } from "gpui-base";
import { div } from "gpui-kit";
import type { Context, Element, FocusHandle, NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

// Re-exported so a mini-demo bundling only this file gets the palette
// (the shipped dist bundle re-exports these from index.ts instead).
export { tokens, with_alpha } from "./tokens";

export interface ComboboxItem {
  /** The value reported to on_select; also matched by the filter. */
  value: string;
  /** What the row and the trigger show. */
  label: string;
}

/** Everything the combobox needs to keep between renders. */
export interface ComboboxState {
  /** The search field's retained text state (created in `init`). */
  input: InputState;
  /** Keyboard target while the list is shut — also on the drawn trigger. */
  trigger_focus: FocusHandle;
  /** Keyboard target while the list is open — also on the drawn list. */
  list_focus: FocusHandle;
  /** Whether the list is showing (controlled). */
  open: boolean;
  /** The chosen item's value, or null before a first choice. */
  selected: string | null;
  /** Index into the filtered list of the highlighted row. */
  highlight: number;
  /** First drawn row of the windowed list (arrow keys and the wheel move it). */
  scroll: number;
  /**
   * Timestamp of the outside press that last closed the list, so the
   * trigger's own click doesn't immediately reopen what its press closed.
   */
  pressClosedAt: number;
}

export function newComboboxState(
  cx: Context,
  options: { placeholder?: string } = {},
): ComboboxState {
  // Needs a live host call, so like every retained state this belongs in
  // `init` (or an event handler) — never in `render`.
  return {
    input: InputState.new({ placeholder: options.placeholder ?? "Search..." }),
    trigger_focus: cx.focus_handle(),
    list_focus: cx.focus_handle(),
    open: false,
    selected: null,
    highlight: 0,
    scroll: 0,
    pressClosedAt: 0,
  };
}

export interface ComboboxOptions {
  /** Component id for the root (one per combobox, stable across renders). */
  id: string | number;
  /** Retained state created once in `init` via `newComboboxState`. */
  state: ComboboxState;
  /** The options to filter and choose among. */
  items: ComboboxItem[];
  /** Trigger text before a first choice. */
  placeholder?: string;
  /** Called with the chosen value when a row is clicked or Enter selects. */
  on_select: (value: string, cx: Context) => void;
  /** Called when the list opens or closes for any reason (root, Escape…). */
  on_open_change?: (open: boolean, cx: Context) => void;
  disabled?: boolean;
  /** Trigger and popup width. */
  width?: number;
  /** Rows the popup can show before the list windows (arrow keys scroll). */
  max_rows?: number;
  /** Trigger-end chevron icon; a styled `svg(...)` element. */
  chevron?: Element;
  /** Search-field icon; a styled `svg(...)` element. */
  search_icon?: Element;
  /** Selected-row check icon; a styled `svg(...)` element. */
  check_icon?: Element;
  /** Screen-reader label for the trigger. */
  aria?: string;
}

const ROW_H = 32;

export function shadCombobox(opts: ComboboxOptions): NativeElement {
  const t = tokens();
  const st = opts.state;
  const width = opts.width ?? 220;
  const max_rows = opts.max_rows ?? 8;

  // The filter runs over the query the search field holds right now; the
  // mod's change handler repainted the view, so this is the fresh value.
  const query = st.input.value().toLowerCase();
  const filtered = opts.items.filter(
    (it) =>
      it.label.toLowerCase().includes(query) ||
      it.value.toLowerCase().includes(query),
  );
  if (st.highlight >= filtered.length) st.highlight = Math.max(0, filtered.length - 1);

  // One value choice per keystroke however many paths report it (the
  // list's own Enter handling and the root's on_confirm can both fire):
  // a second report for the same value arrives with the list already shut.
  const choose = (value: string, cx: Context) => {
    if (!st.open && st.selected === value) return;
    st.selected = value;
    st.highlight = 0;
    st.scroll = 0;
    st.input.set_value("");
    opts.on_select(value, cx);
    setOpen(false, cx);
  };

  // Every open/close goes through here so the mod hears one callback per
  // change: script changes (trigger press, a choice) report themselves,
  // and root changes (Escape, outside press) arrive through on_open_change
  // below.
  const setOpen = (open: boolean, cx: Context) => {
    if (st.open === open && !open) return;
    st.open = open;
    if (open) {
      // The keyboard belongs in the search field: give it to the editor
      // now and again once the popup has been laid out.
      st.input.focus();
      cx.timer.after(150, () => st.input.focus());
    } else {
      // A closed list starts its next search from nothing — shadcn unmounts
      // the command input with its popover, and a retained state must clear
      // itself to match.
      st.input.set_value("");
    }
    cx.notify();
    opts.on_open_change?.(open, cx);
  };

  const chosen =
    opts.items.find((it) => it.value === st.selected)?.label ?? st.selected;
  const label = chosen ?? opts.placeholder ?? "Select...";
  const chevron =
    opts.chevron ??
    div().w(16).flex_none().text_color(t.muted_foreground).child("⌄");
  const check =
    opts.check_icon ??
    div().w(16).flex_none().text_color(t.foreground).child("✓");

  // shadcn's trigger: an outline button showing the value or a muted
  // placeholder, with the chevron at the far end.
  let trigger = h_flex()
    .id(`combobox-${opts.id}-trigger`)
    .track_focus(st.trigger_focus)
    .w(width)
    .h(36)
    .px(12)
    .gap(8)
    .items_center()
    .flex_none()
    .rounded_md()
    .border_1()
    .border_color(t.input)
    .bg(t.background)
    .text_sm()
    .cursor_pointer()
    .accessibility_label(opts.aria ?? label)
    .child(
      div()
        .flex_1()
        .truncate()
        .text_color(chosen ? t.foreground : t.muted_foreground)
        .child(label),
    )
    .child(chevron);

  if (opts.disabled === true) {
    trigger = trigger.opacity(0.5);
  } else {
    trigger = trigger
      .hover((s) => s.border_color(t.ring))
      .focus((s) => s.border_color(t.ring))
      .on_click((_e, cx) => {
        // A press on the trigger closes the open list through the content's
        // own outside-press listener; this click must not undo that.
        if (Date.now() - st.pressClosedAt < 400) return;
        setOpen(!st.open, cx);
      });
  }

  // The search field inside the popup, framed like shadcn's command input.
  const search_row = h_flex()
    .id(`combobox-${opts.id}-search`)
    .h(36)
    .px(8)
    .mb(2)
    .items_center()
    .gap(8)
    .flex_none()
    .rounded_md()
    .border_1()
    .border_color(t.input)
    .bg(t.background)
    .child(
      opts.search_icon ?? div().w(16).flex_none().text_color(t.muted_foreground).child("⌕"),
    )
    .child(Input.new(st.input).flex_1().h_full().text_sm().cursor_text());

  // Windowed rows: everything of the list is script-drawn, so a long list
  // shows a moving window rather than scrolling.
  let start = Math.max(0, Math.min(st.scroll, filtered.length - 1));
  if (st.highlight < start) start = st.highlight;
  if (st.highlight >= start + max_rows) start = st.highlight - max_rows + 1;
  start = Math.max(0, Math.min(start, Math.max(0, filtered.length - max_rows)));
  st.scroll = start;
  const window_rows = filtered.slice(start, start + max_rows);

  const rows: NativeElement[] = window_rows.map((it, i) => {
    const idx = start + i;
    const selected = st.selected === it.value;
    const highlighted = idx === st.highlight;
    let row = h_flex()
      .id(`combobox-${opts.id}-option-${it.value}`)
      .role("list_box_option")
      .set_position(idx + 1, filtered.length)
      .aria_selected(selected)
      .when(highlighted, (el) => el.aria_active_descendant())
      .h(ROW_H)
      .px(8)
      .items_center()
      .gap(8)
      .rounded_sm()
      .text_sm()
      .cursor_pointer()
      .text_color(t.popover_foreground)
      .when(highlighted, (el) => el.bg(t.accent).text_color(t.accent_foreground))
      .hover((s) => s.bg(t.accent).text_color(t.accent_foreground))
      .on_click((_e, cx) => choose(it.value, cx))
      .child(div().flex_1().truncate().child(it.label));
    if (selected) row = row.child(check);
    return row;
  });

  const empty = filtered.length === 0
    ? div()
        .id(`combobox-${opts.id}-empty`)
        .px(8)
        .py(6)
        .text_sm()
        .text_color(t.muted_foreground)
        .child("No results found.")
    : null;

  // The list surface: owns the keyboard while open (content_focus_handle
  // below) and runs the highlight itself — the root moves the keyboard but
  // moves nothing else.
  const content = v_flex()
    .id(`combobox-${opts.id}-content`)
    .track_focus(st.list_focus)
    .w(width)
    .p(4)
    .gap(4)
    .rounded_md()
    .border_1()
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .shadow_md()
    .on_key_down((e, cx) => {
      const k = e.key;
      if (k === "down" || k === "up") {
        // The root moves the keyboard but moves nothing else — the
        // highlight is this list's own to run.
        if (filtered.length === 0) return;
        const dir = k === "down" ? 1 : -1;
        st.highlight = (st.highlight + dir + filtered.length) % filtered.length;
        cx.stop_propagation();
        cx.notify();
      } else if (k === "enter" || k === "return") {
        const it = filtered[st.highlight];
        if (!it) return;
        cx.stop_propagation();
        choose(it.value, cx);
      }
      // Escape is left alone: the root owns dismissal and reports it
      // through on_open_change below.
    })
    .on_scroll_wheel((e, cx) => {
      // Wheel down shows later rows (GPUI reports a negative y while
      // scrolling content upward), matching the picker's convention.
      if (filtered.length <= max_rows) return;
      st.scroll = Math.max(
        0,
        Math.min(st.scroll + (e.delta.y < 0 ? 1 : -1), filtered.length - max_rows),
      );
      cx.notify();
    })
    // Outside-press dismissal: the root handles Escape, but a press outside
    // is the surface's to observe, and it counts the trigger too — which is
    // what the guard in the trigger's on_click is for.
    .on_mouse_down_out((e, cx) => {
      // The list paints in an overlay layer, so a press ON it is reported
      // here as an outside press too — GPUI's hit test never reached the
      // element. The report carries the surface's own box; a position inside
      // it is a press on the list (a row, the search field) and stays.
      const b = e.bounds;
      const lp = e.local_position;
      if (b && lp && lp.x >= 0 && lp.y >= 0 && lp.x <= b.width && lp.y <= b.height) {
        return;
      }
      st.pressClosedAt = Date.now();
      setOpen(false, cx);
    })
    .child(search_row)
    .when(empty !== null, (el) => el.child(empty!))
    .children(rows);

  // The root: role, controlled open, keyboard transfer. The trigger's
  // bounds anchor the popup; the list is the popup's content only while
  // open, which is what closing it means.
  return Combobox.new(opts.id)
    .disabled(opts.disabled === true)
    .open(opts.disabled === true ? false : st.open)
    .track_focus(st.trigger_focus)
    .content_focus_handle(st.list_focus)
    .on_open_change((open, cx) => {
      // The root reports changes it made itself: Escape, an outside press,
      // Enter or ↓ opening the shut list. Script changes (a trigger press,
      // a choice) report themselves through setOpen instead.
      if (opts.disabled === true) return;
      setOpen(open, cx);
    })
    .on_confirm((_e, cx) => {
      const it = filtered[st.highlight];
      if (it) choose(it.value, cx);
    })
    .child(
      Popup.new(`combobox-${opts.id}-popup`, trigger)
        // Anchors are read content-corner-to-trigger-corner: top_left pins
        // the content's top-left to the trigger's bottom-left, which opens
        // the list DOWN like a combobox dropdown (bottom_left would rise
        // above the trigger). The surface clamps into the window.
        .anchor("top_left")
        .when(opts.disabled !== true && st.open, (el) => el.content(content)),
    );
}
