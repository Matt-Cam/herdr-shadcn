// herdr-shadcn Command: shadcn/ui's command palette (cmdk) — a rounded
// popover-styled surface holding a search input and a filtered, grouped
// item list, where the keyboard arrows move a highlight and Enter runs
// the highlighted item's handler.
//
// shadcn's Command is the cmdk headless primitive; Herdr's runtime has no
// equivalent, so this builds the palette from plain elements plus a
// retained InputState: the surface (a v_flex) owns the keyboard through
// `track_focus`, and its `on_key_down` runs the arrows/Enter while the
// input's editor (a focus child of the surface) holds the keyboard for
// typing — key events travel the focus path up to the surface, which is
// exactly how the runtime delivers them (see gpui-kit.d.ts on_key_down).
//
// Controlled like every gpui-base component: query, highlight and the
// row window all live in a state object the mod creates ONCE in `init`
// via `newCommandState(...)` and hands back on every render. Typing only
// reaches the filter after a repaint, so the mod must register
// `state.input.on("change", (_e, cx) => cx.notify())` (the state accepts
// one handler per event, which is why this factory never registers one).

import { Input, InputState, h_flex, v_flex } from "gpui-base";
import { div } from "gpui-kit";
import type { Context, Element, FocusHandle, NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

// Re-exported so a mini-demo bundling only this file gets the palette
// (the shipped dist bundle re-exports these from index.ts instead).
export { tokens, with_alpha } from "./tokens";

export interface CommandItem {
  /** Identity reported to on_select; also matched by the filter. */
  value: string;
  /** What the row shows. */
  label: string;
  /** Optional group heading; consecutive items sharing one merge under it. */
  group?: string;
  /** Right-aligned hint text (shadcn CommandShortcut), styled only. */
  shortcut?: string;
  /** Optional leading icon; a styled `svg(...)` element. */
  icon?: Element;
  /** Renders dimmed and blocks both click and Enter. */
  disabled?: boolean;
}

/** Everything the command keeps between renders. */
export interface CommandState {
  /** The search field's retained text state (created in `init`). */
  input: InputState;
  /** Keyboard handle on the palette surface (typing keeps the editor's). */
  focus: FocusHandle;
  /** Index into the filtered list of the highlighted row. */
  highlight: number;
  /** First drawn row of the windowed list (arrow keys and the wheel move it). */
  scroll: number;
}

export function newCommandState(
  cx: Context,
  options: { placeholder?: string } = {},
): CommandState {
  // Needs a live host call, so like every retained state this belongs in
  // `init` (or an event handler) — never in `render`.
  return {
    input: InputState.new({ placeholder: options.placeholder ?? "Type a command..." }),
    focus: cx.focus_handle(),
    highlight: 0,
    scroll: 0,
  };
}

export interface CommandOptions {
  /** Component id for the surface (one per command, stable across renders). */
  id: string | number;
  /** Retained state created once in `init` via `newCommandState`. */
  state: CommandState;
  /** The items to filter and run. */
  items: CommandItem[];
  /** Called with the item's value when Enter runs the highlighted row or a row is clicked. */
  on_select: (value: string, cx: Context) => void;
  /** Palette width. */
  width?: number;
  /** Rows the list shows before it windows (arrow keys scroll the window). */
  max_rows?: number;
  /** Empty-state text; shadcn's is a centered muted "No results found." */
  empty_text?: string;
  /** Search-field icon; a styled `svg(...)` element. */
  search_icon?: Element;
  /** Screen-reader label for the palette. */
  aria?: string;
}

const ROW_H = 32;

export function shadCommand(opts: CommandOptions): NativeElement {
  const t = tokens();
  const st = opts.state;
  const width = opts.width ?? 320;
  const max_rows = opts.max_rows ?? 8;

  // The filter runs over the query the search field holds right now; the
  // mod's change handler repainted the view, so this is the fresh value.
  const query = st.input.value().toLowerCase();
  const filtered = opts.items.filter(
    (it) =>
      it.label.toLowerCase().includes(query) ||
      it.value.toLowerCase().includes(query),
  );
  if (st.highlight >= filtered.length) {
    st.highlight = Math.max(0, filtered.length - 1);
  }

  const run = (idx: number, cx: Context) => {
    const it = filtered[idx];
    if (!it || it.disabled === true) return;
    opts.on_select(it.value, cx);
  };

  // Windowing over the flat filtered list; group headings are drawn inside
  // the window whenever the group changes between consecutive rows.
  let start = Math.max(0, Math.min(st.scroll, filtered.length - 1));
  if (st.highlight < start) start = st.highlight;
  if (st.highlight >= start + max_rows) start = st.highlight - max_rows + 1;
  start = Math.max(0, Math.min(start, Math.max(0, filtered.length - max_rows)));
  st.scroll = start;

  const search = h_flex()
    .id(`command-${opts.id}-search`)
    .h(36)
    .px(8)
    .items_center()
    .gap(8)
    .flex_none()
    .border_b_1()
    .border_color(t.border)
    .child(
      opts.search_icon ??
        div().w(16).flex_none().text_color(t.muted_foreground).child("⌕"),
    )
    // bg_transparent like shadcn's bare command input — the surface frames it.
    .child(Input.new(st.input).flex_1().h_full().text_sm().cursor_text());

  const list_children: NativeElement[] = [];
  let prev_group: string | undefined | null = null;
  for (let i = 0; i < max_rows && start + i < filtered.length; i++) {
    const idx = start + i;
    const it = filtered[idx];
    if (it.group !== undefined && it.group !== prev_group) {
      list_children.push(
        div()
          .id(`command-${opts.id}-group-${it.group}`)
          .px(8)
          .py(6)
          .text_xs()
          .font_medium()
          .text_color(t.muted_foreground)
          .child(it.group),
      );
    }
    prev_group = it.group;

    const highlighted = idx === st.highlight;
    const disabled = it.disabled === true;
    let row = h_flex()
      .id(`command-${opts.id}-item-${it.value}`)
      .role("list_box_option")
      .set_position(idx + 1, filtered.length)
      .when(highlighted, (el) => el.aria_active_descendant())
      .h(ROW_H)
      .px(8)
      .items_center()
      .gap(8)
      .rounded_sm()
      .text_sm()
      .child(
        it.icon ??
          div().w(16).flex_none().child(""),
      )
      .child(div().flex_1().truncate().child(it.label));
    if (it.shortcut !== undefined) {
      row = row.child(
        div().ml_auto().text_xs().text_color(t.muted_foreground).child(it.shortcut),
      );
    }
    if (disabled) {
      // Dimmed AND inert: no hover, no click, no keyboard (run() refuses it).
      row = row.opacity(0.5);
    } else {
      row = row
        .cursor_pointer()
        .text_color(t.popover_foreground)
        .when(highlighted, (el) => el.bg(t.accent).text_color(t.accent_foreground))
        .hover((s) => s.bg(t.accent).text_color(t.accent_foreground))
        .on_click((_e, cx) => {
          st.highlight = idx;
          run(idx, cx);
        });
    }
    list_children.push(row);
  }

  if (filtered.length === 0) {
    list_children.push(
      div()
        .id(`command-${opts.id}-empty`)
        .py(24)
        .text_sm()
        .text_color(t.muted_foreground)
        .child(opts.empty_text ?? "No results found."),
    );
  }

  // The palette surface: owns the keyboard (typing keeps it in the editor
  // child) and runs the arrows/Enter itself — there is no headless root
  // that would do either for a script-built list.
  return v_flex()
    .id(`command-${opts.id}`)
    .track_focus(st.focus)
    .w(width)
    .flex_none()
    .rounded_md()
    .border_1()
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .shadow_sm()
    .overflow_hidden()
    .accessibility_label(opts.aria ?? "Command palette")
    .on_key_down((e, cx) => {
      const k = e.key;
      if (k === "down" || k === "up") {
        // Move to the next/previous enabled row, wrapping past disabled
        // rows (cmdk's disabled items are not focusable).
        if (filtered.length === 0) return;
        const dir = k === "down" ? 1 : -1;
        let next = st.highlight;
        for (let step = 0; step < filtered.length; step++) {
          next = (next + dir + filtered.length) % filtered.length;
          if (filtered[next].disabled !== true) break;
        }
        st.highlight = next;
        cx.stop_propagation();
        cx.notify();
      } else if (k === "enter" || k === "return") {
        const it = filtered[st.highlight];
        if (!it || it.disabled === true) return;
        cx.stop_propagation();
        run(st.highlight, cx);
      }
    })
    .on_scroll_wheel((e, cx) => {
      // Wheel down shows later rows (GPUI reports a negative y while
      // scrolling content upward), matching the picker's convention. When
      // the window moves the wheel is consumed — the palette's list is the
      // shadcn scroll container, not the page it sits in.
      if (filtered.length <= max_rows) return;
      const next = Math.max(
        0,
        Math.min(st.scroll + (e.delta.y < 0 ? 1 : -1), filtered.length - max_rows),
      );
      if (next === st.scroll) return;
      st.scroll = next;
      cx.stop_propagation();
      cx.notify();
    })
    .child(search)
    .child(
      v_flex()
        .id(`command-${opts.id}-list`)
        .p(4)
        .children(list_children),
    );
}
