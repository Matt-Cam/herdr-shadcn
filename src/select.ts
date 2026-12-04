// herdr-shadcn Select: shadcn/ui's trigger button + popover list around
// gpui-base's headless Select root and Popup.
//
// The Select root owns the combobox role, the controlled `open` state and the
// keyboard handoff between the trigger and the list; it holds neither options
// nor a value, so this factory draws the trigger, the option rows and the
// checkmark itself and keeps the whole state controlled by the mod:
// value/open/highlight are passed in and reported back through callbacks.
// Focus handles are created once in the mod's `init` via `cx.focus_handle()`
// and passed here (never created in render).

import { Select, Popup, h_flex, v_flex } from "gpui-base";
import { div, svg } from "gpui-kit";
import type { Color, Context, FocusHandle, NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

export { tokens, with_alpha } from "./tokens";

export type SelectSize = "sm" | "default";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectOptions {
  /** Component id, required by gpui-base (one per Select). */
  id: string | number;
  /** The option list. */
  options: SelectOption[];
  /** Currently selected value; null shows the placeholder. */
  value: string | null;
  /** Controlled open state, owned by the mod. */
  open: boolean;
  /** The trigger's focus handle (created once in init). */
  trigger_focus: FocusHandle;
  /** The option list's focus handle (created once in init). */
  list_focus: FocusHandle;
  /** Index of the keyboard-highlighted option while open; -1 = none. */
  highlighted: number;
  /** Text shown while no value is selected. */
  placeholder?: string;
  size?: SelectSize;
  disabled?: boolean;
  /** Screen-reader label for the control. */
  aria?: string;
  /** svg icon paths as resolved by svg(path) — app-relative. */
  icons?: { chevron: string; check: string };
  /** Width of the open list, in px (shadcn sizes it to the trigger). */
  content_width?: number;
  /** Fixed trigger width in px; unset the trigger fills its container. */
  width?: number;
  /** A different option was chosen. */
  on_change?: (value: string, cx: Context) => void;
  /** The open state changed (trigger press, outside press, Escape, Enter). */
  on_open_change?: (open: boolean, cx: Context) => void;
  /** The keyboard highlight moved (arrow keys or pointer hover). */
  on_highlight?: (index: number, cx: Context) => void;
  /** The open list was dismissed with Escape. */
  on_dismiss?: (cx: Context) => void;
}

const HEIGHT: Record<SelectSize, number> = { sm: 32, default: 36 };

export function shadSelect(opts: SelectOptions): NativeElement {
  const t = tokens();
  const size = opts.size ?? "default";
  const n = opts.options.length;
  const icons = opts.icons ?? {
    chevron: "herdr-shadcn-demo/chevron-down.svg",
    check: "herdr-shadcn-demo/check.svg",
  };
  const selectedIdx = opts.options.findIndex((o) => o.value === opts.value);
  const disabled = opts.disabled === true;

  let triggerFocused = false;
  try {
    triggerFocused = opts.trigger_focus.is_focused();
  } catch {
    triggerFocused = false;
  }

  // shadcn SelectTrigger: h-9 sm:h-8, border-input, bg background, px-3,
  // text-sm, muted-foreground placeholder, chevron-down size-4 opacity-50,
  // focus ring on the border. Click toggles; when opening, the highlight
  // starts on the selected option (first enabled one otherwise).
  const label =
    selectedIdx >= 0 ? opts.options[selectedIdx].label : opts.placeholder ?? "Select";
  const labelColor: Color =
    selectedIdx >= 0 ? t.foreground : t.muted_foreground;

  let trigger = h_flex()
    .id(`${opts.id}-trigger`)
    .track_focus(opts.trigger_focus)
    .h(HEIGHT[size])
    .when(opts.width !== undefined, (el) => el.w(opts.width!))
    .when(opts.width === undefined, (el) => el.w_full())
    .px(12)
    .gap(8)
    .items_center()
    .justify_between()
    .rounded_md()
    .border(1)
    .border_color(triggerFocused || opts.open ? t.ring : t.input)
    .bg(t.background)
    .text_sm()
    .child(div().text_color(labelColor).child(label))
    .child(svg(icons.chevron).size(16).flex_none().text_color(t.muted_foreground));

  if (!disabled) {
    trigger = trigger
      .cursor_pointer()
      .hover((s) => s.border_color(t.ring))
      // Act on the press, not the release: a press while the list is open is
      // also reported to the list's on_mouse_down_out, and both sides must
      // agree on "close" in the same dispatch — a click-time toggle could
      // read a re-rendered state and reopen.
      .on_mouse_down("left", (_e, cx) => {
        if (opts.open) {
          opts.on_open_change?.(false, cx);
        } else {
          let start = selectedIdx;
          if (start < 0) {
            start = opts.options.findIndex((o) => !o.disabled);
          }
          opts.on_highlight?.(start, cx);
          opts.on_open_change?.(true, cx);
        }
      });
  } else {
    trigger = trigger.opacity(0.5);
  }

  // shadcn SelectContent/SelectItem: popover background, p-1 viewport,
  // rows py-1.5 pl-2 pr-8 rounded-sm text-sm with the check icon on the
  // right of the selected one; focus/hover -> accent. The highlighted row
  // also announces itself as the active descendant.
  const rows: NativeElement[] = opts.options.map((o, i) => {
    const isSel = o.value === opts.value;
    const isHi = i === opts.highlighted;
    let row = h_flex()
      .id(`${opts.id}-option-${i}`)
      .role("list_box_option")
      .aria_selected(isSel)
      .set_position(i + 1, n)
      .w_full()
      .h(32)
      .px(8)
      .items_center()
      .justify_between()
      .rounded_sm()
      .text_sm()
      .text_color(isHi ? t.accent_foreground : t.popover_foreground)
      .when(isHi, (el) => el.bg(t.accent).aria_active_descendant())
      .child(o.label)
      .child(isSel ? svg(icons.check).size(16) : div().w(16));

    if (!o.disabled && !disabled) {
      row = row
        .cursor_pointer()
        .hover((s) => s.bg(t.accent).text_color(t.accent_foreground))
        .on_hover((hovered, cx) => {
          if (hovered && opts.open) opts.on_highlight?.(i, cx);
        })
        .on_click((_e, cx) => {
          opts.trigger_focus.focus();
          opts.on_change?.(o.value, cx);
          opts.on_open_change?.(false, cx);
        });
    } else {
      row = row.opacity(0.5);
    }
    return row;
  });

  const list = v_flex()
    .id(`${opts.id}-list`)
    .track_focus(opts.list_focus)
    .role("list")
    .w(opts.content_width ?? 240)
    .p(4)
    .gap(2)
    .bg(t.popover)
    .border(1)
    .border_color(t.border)
    .rounded_md()
    .shadow_md()
    .children(rows)
    // shadcn closes on a press outside the content; the root does not do
    // this for a Popup-held list, so the list dismisses itself.
    .on_mouse_down_out((_e, cx) => {
      if (opts.open) opts.on_open_change?.(false, cx);
    })
    .on_key_down((e, cx) => {
      const k = e.keystroke;
      if (k === "up" || k === "down") {
        const dir = k === "down" ? 1 : -1;
        let i = opts.highlighted;
        if (i < 0) i = dir === 1 ? -1 : n;
        let next = i;
        for (let step = 0; step < n; step++) {
          next = (next + dir + n) % n;
          if (!opts.options[next].disabled) break;
        }
        if (!opts.options[next].disabled) opts.on_highlight?.(next, cx);
        cx.stop_propagation();
      } else if (k === "enter" || k === "return") {
        const o = opts.options[opts.highlighted];
        if (o && !o.disabled) {
          opts.trigger_focus.focus();
          opts.on_change?.(o.value, cx);
          opts.on_open_change?.(false, cx);
        }
        cx.stop_propagation();
      } else if (k === "escape") {
        opts.on_dismiss?.(cx);
        opts.on_open_change?.(false, cx);
        cx.stop_propagation();
      }
    });

  // The root: combobox semantics + keyboard handoff. `open` is fully
  // controlled; on_open_change reports trigger/outside presses and Escape,
  // on_confirm the Enter key (payload is empty — the highlighted option is
  // the one this factory was told about).
  return Select.new(opts.id)
    .accessibility_label(opts.aria ?? label)
    .disabled(disabled)
    .open(opts.open)
    .track_focus(opts.trigger_focus)
    .content_focus_handle(opts.list_focus)
    .on_open_change((open, cx) => {
      opts.on_open_change?.(open, cx);
    })
    .on_confirm((_e, cx) => {
      const o = opts.options[opts.highlighted];
      if (o && !o.disabled) {
        opts.trigger_focus.focus();
        opts.on_change?.(o.value, cx);
        opts.on_open_change?.(false, cx);
      }
    })
    .on_dismiss((_e, cx) => {
      opts.on_dismiss?.(cx);
      opts.on_open_change?.(false, cx);
    })
    .child(
      Popup.new(`${opts.id}-popup`, trigger)
        .anchor("top_left")
        .when(opts.open, (el) => el.content(list)),
    );
}
