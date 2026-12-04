// herdr-shadcn toggle controls: shadcn/ui's Checkbox, Switch, Toggle,
// ToggleGroup, RadioGroup and Radio on gpui-base's headless control
// primitives. Every primitive is controlled — the mod keeps the value and
// passes it back in, and `on_change` hands the new value out (Radio reports
// only `true`, since a radio cannot deselect itself).
//
// None of the primitives draw anything, so the box, the pill, the pressed
// look and the indicators are all drawn here with theme colors from tokens().

import { Checkbox, Switch, Toggle, ToggleGroup, Radio, RadioGroup } from "gpui-base";
import type { Axis } from "gpui-kit";
import { PathBuilder } from "gpui-kit";
import type { Color, Context, Element, FocusHandle, NativeElement } from "gpui-kit";
import { div } from "gpui-kit";
import { tokens, with_alpha } from "./tokens";

export { tokens, with_alpha };


// ---------------------------------------------------------------------------
// Shared helpers

type ChangeHandler<T> = (value: T, cx: Context) => void;

/** shadcn paints `dark:bg-input/30`-style fills. The GPUI window
 *  appearance does not follow Herdr's theme setting (it reports the
 *  platform appearance, which stays "light" under the validation
 *  Xvfb lanes), so the palette's own polarity is measured instead:
 *  a theme whose background is darker than its foreground is dark. */
function luma(color: Color): number {
  const hex = String(color as unknown as string);
  const part = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return 0.299 * part(0) + 0.587 * part(1) + 0.114 * part(2);
}

function is_dark(t: ReturnType<typeof tokens>): boolean {
  return luma(t.background) < luma(t.foreground);
}

/** The lucide check shadcn uses on Checkbox, drawn as native geometry so the
 *  library needs no icon file shipped beside it. Coordinates are percentages
 *  of the element's own bounds. Falls back to a text checkmark headlessly. */
function check_mark(color: Color): Element {
  try {
    return window
      .paint_path(
        PathBuilder.stroke(1.5)
          .move_to("83%", "25%")
          .line_to("37.5%", "70.8%")
          .line_to("16.7%", "50%")
          .build(),
        color,
      )
      .size(16);
  } catch {
    return div()
      .size(16)
      .flex()
      .items_center()
      .justify_center()
      .text_color(color)
      .child("✓");
  }
}

// ---------------------------------------------------------------------------
// Checkbox — shadcn: 16px box, rounded-[4px], border-input; checked: bg +
// border primary with a check in primary-foreground.

export interface CheckboxOptions {
  /** Component id (one per checkbox). */
  id: string | number;
  /** Controlled state; the mod owns it and passes it back in. */
  checked: boolean;
  /** Called with the new value on activation (click or keyboard). */
  onChange?: ChangeHandler<boolean>;
  disabled?: boolean;
  /** Screen-reader label. */
  aria?: string;
  /** Text label beside the box; clicking it toggles too. */
  label?: string;
  /** Arbitrary content beside the box instead of (not beside) the label. */
  child?: Element;
  /** Hover note, in Herdr's own tooltip style. */
  tooltip?: string;
  /** Created once in `init` via `cx.focus_handle()`; gives the focus ring. */
  focus_handle?: FocusHandle;
}

export function shadCheckbox(opts: CheckboxOptions): NativeElement {
  const t = tokens();
  const dark = is_dark(t);
  const border = opts.checked ? t.primary : t.input;
  let bg: Color | null = null;
  if (opts.checked) bg = t.primary;
  else if (dark) bg = with_alpha(t.input, 0.3);

  let e = Checkbox.new(opts.id)
    .disabled(opts.disabled === true)
    .checked(opts.checked)
    .w(16)
    .h(16)
    .flex_none()
    .flex()
    .items_center()
    .justify_center()
    .rounded(4)
    .border(1)
    .border_color(border);

  if (bg !== null) e = e.bg(bg);
  if (opts.checked) e = e.child(check_mark(t.primary_foreground));
  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((checked, cx) => opts.onChange!(checked, cx));

  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  e = e.cursor_pointer();
  const box = e;
  if (!opts.label && !opts.child) return box;

  // Row: the label is a sibling of the box, so a click on it cannot double
  // with the primitive's own activation. No handler on the row itself.
  const label = opts.child
    ? opts.child
    : div().text_sm().child(opts.label ?? "");
  return div()
    .id(`checkbox-row-${opts.id}`)
    .flex()
    .flex_row()
    .items_center()
    .gap(8)
    .cursor_pointer()
    .child(box)
    .child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(!opts.checked, cx)));
}

// ---------------------------------------------------------------------------
// Switch — shadcn: a rounded pill (w-8 h-[1.15rem] default, w-6 h-3.5 sm)
// with a 16px/12px thumb that slides to the other end when checked.

export type SwitchSize = "sm" | "default";

export interface SwitchOptions {
  id: string | number;
  checked: boolean;
  onChange?: ChangeHandler<boolean>;
  size?: SwitchSize;
  disabled?: boolean;
  aria?: string;
  tooltip?: string;
}

export function shadSwitch(opts: SwitchOptions): NativeElement {
  const t = tokens();
  const dark = is_dark(t);
  const size = opts.size ?? "default";
  const dims = size === "sm" ? { w: 24, h: 14, thumb: 12 } : { w: 32, h: 18, thumb: 16 };

  // shadcn: checked bg-primary, unchecked bg-input (dark: input/80); thumb
  // bg-background, dark: primary-foreground when checked, foreground when not.
  const track = opts.checked ? t.primary : dark ? with_alpha(t.input, 0.8) : t.input;
  const thumb = dark
    ? opts.checked
      ? t.primary_foreground
      : t.foreground
    : t.background;

  let e = Switch.new(opts.id)
    .disabled(opts.disabled === true)
    .checked(opts.checked)
    .flex()
    .flex_none()
    .items_center()
    .w(dims.w)
    .h(dims.h)
    .p(1)
    .rounded_full()
    .bg(track)
    .when(opts.checked, (s) => s.justify_end())
    .when(!opts.checked, (s) => s.justify_start())
    .child(div().size(dims.thumb).flex_none().rounded_full().bg(thumb));

  if (opts.aria) e = e.accessibility_label(opts.aria);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.onChange) e = e.on_change((checked, cx) => opts.onChange!(checked, cx));

  // The primitive drops track_focus and builds its own focus handle, so no
  // focus ring can be attached here (see the report).
  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  return e.cursor_pointer();
}

// ---------------------------------------------------------------------------
// Toggle — shadcn: a pressed-button. Base: transparent, hover muted; on:
// accent background. Outline adds a border. Sizes 32/36/40.

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "sm" | "default" | "lg";

export interface ToggleOptions {
  id: string | number;
  /** Controlled pressed state. */
  pressed: boolean;
  onChange?: ChangeHandler<boolean>;
  variant?: ToggleVariant;
  size?: ToggleSize;
  disabled?: boolean;
  /** Text label; use `child` for icons. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  aria?: string;
  tooltip?: string;
  focus_handle?: FocusHandle;
}

const TOGGLE_H: Record<ToggleSize, number> = { sm: 32, default: 36, lg: 40 };
const TOGGLE_MIN_W: Record<ToggleSize, number> = { sm: 32, default: 36, lg: 40 };
const TOGGLE_PX: Record<ToggleSize, number> = { sm: 6, default: 8, lg: 10 };

/** One toggle, parameterized so ToggleGroup can join corners. */
function toggle_item(
  id: string | number,
  pressed: boolean,
  opts: {
    variant?: ToggleVariant;
    size?: ToggleSize;
    disabled?: boolean;
    label?: string;
    child?: Element;
    aria?: string;
    tooltip?: string;
    focus_handle?: FocusHandle;
    onChange?: ChangeHandler<boolean>;
    corner: "all" | "left" | "right" | "none";
    border_left?: boolean;
  },
): NativeElement {
  const t = tokens();
  const variant = opts.variant ?? "default";
  const size = opts.size ?? "default";

  let e = Toggle.new(id)
    .disabled(opts.disabled === true)
    .pressed(pressed)
    .flex()
    .flex_none()
    .items_center()
    .justify_center()
    .gap(8)
    .h(TOGGLE_H[size])
    .min_w(TOGGLE_MIN_W[size])
    .px(TOGGLE_PX[size])
    .text_sm()
    .font_medium()
    .when(opts.corner === "all", (s) => s.rounded_md())
    .when(opts.corner === "left", (s) => s.rounded_l_md())
    .when(opts.corner === "right", (s) => s.rounded_r_md())
    .when(variant === "outline", (s) => s.border(1).border_color(t.input))
    .when(variant === "outline" && opts.border_left === false, (s) => s.border_l(0));

  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((value, cx) => opts.onChange!(value, cx));
  e = e.child(opts.child ?? opts.label ?? "");

  // shadcn: on -> bg-accent text-accent-foreground; off+hover -> muted.
  // The pressed look stays on when disabled (shadcn keeps data-[state=on]
  // colors and only halves the opacity).
  if (pressed) {
    e = e.bg(t.accent).text_color(t.accent_foreground);
  } else {
    e = e.text_color(t.foreground);
  }

  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();

  e = e.cursor_pointer();
  if (pressed) {
    if (variant === "outline") e = e.hover((s) => s.border_color(t.ring));
  } else {
    e = e.hover((s) =>
      variant === "outline"
        ? s.bg(t.accent).text_color(t.accent_foreground)
        : s.bg(t.muted).text_color(t.muted_foreground),
    );
  }
  return e.active((s) => s.opacity(0.8));
}

export function shadToggle(opts: ToggleOptions): NativeElement {
  return toggle_item(opts.id, opts.pressed, { ...opts, corner: "all" });
}

// ---------------------------------------------------------------------------
// ToggleGroup — shadcn: a row of joined toggles. The group holds no state;
// this factory reads the mod's selection and reports the next one. `single`
// allows deselecting the active item (radix behavior), `multiple` is a set.

export interface ToggleGroupItemOption {
  value: string;
  label?: string;
  child?: Element;
  disabled?: boolean;
}

export interface ToggleGroupOptions {
  id: string | number;
  items: ToggleGroupItemOption[];
  /** Selected values: `string | null` for single, `string[]` for multiple. */
  value: string | null | string[];
  /** single (default, shadcn `type="single"`) or multiple (`type="multiple"`). */
  type?: "single" | "multiple";
  variant?: ToggleVariant;
  size?: ToggleSize;
  /** Gap in px between items; 0 (shadcn default) joins them edge to edge. */
  spacing?: number;
  disabled?: boolean;
  onChange?: ChangeHandler<string | null | string[]>;
  aria?: string;
  orientation?: Axis;
}

export function shadToggleGroup(opts: ToggleGroupOptions): NativeElement {
  const multiple = opts.type === "multiple";
  const selected: string[] =
    opts.value == null ? [] : Array.isArray(opts.value) ? opts.value : [opts.value];
  const last = opts.items.length - 1;

  return ToggleGroup.new(opts.id)
    .flex()
    .flex_none()
    .items_center()
    .gap(opts.spacing ?? 0)
    .when(opts.orientation === "vertical", (s) => s.flex_col())
    .when(opts.orientation !== "vertical", (s) => s.flex_row())
    .axis(opts.orientation ?? "horizontal")
    .when(opts.aria, (s) => s.accessibility_label(opts.aria!))
    .children(
      opts.items.map((item, i) => {
        const pressed = selected.includes(item.value);
        return toggle_item(`${opts.id}-${item.value}`, pressed, {
          variant: opts.variant,
          size: opts.size,
          disabled: opts.disabled === true || item.disabled === true,
          label: item.label,
          child: item.child,
          aria: item.label,
          onChange: (value, cx) => {
            if (!opts.onChange) return;
            if (multiple) {
              const set = value
                ? [...selected, item.value]
                : selected.filter((v) => v !== item.value);
              opts.onChange(set, cx);
            } else {
              opts.onChange(value ? item.value : null, cx);
            }
          },
          corner:
            (opts.spacing ?? 0) > 0 || last === 0
              ? "all"
              : i === 0
                ? "left"
                : i === last
                  ? "right"
                  : "none",
          border_left: i > 0 ? false : true,
        });
      }),
    );
}

// ---------------------------------------------------------------------------
// RadioGroup / Radio — shadcn: a 16px circle, border-input; checked: a filled
// primary dot inside. The group holds no selection — each Radio reports
// `true` and the mod moves its own value.

export interface RadioOptions {
  id: string | number;
  checked: boolean;
  onChange?: ChangeHandler<boolean>;
  disabled?: boolean;
  label?: string;
  child?: Element;
  aria?: string;
  tooltip?: string;
  focus_handle?: FocusHandle;
}

function radio_item(
  id: string | number,
  checked: boolean,
  opts: RadioOptions & { position?: number; total?: number },
): NativeElement {
  const t = tokens();
  const dark = is_dark(t);

  let e = Radio.new(id)
    .disabled(opts.disabled === true)
    .checked(checked)
    .w(16)
    .h(16)
    .flex_none()
    .flex()
    .items_center()
    .justify_center()
    .rounded_full()
    .border(1)
    .border_color(checked ? t.primary : t.input)
    .when(dark && !checked, (s) => s.bg(with_alpha(t.input, 0.3)))
    .when(checked, (s) =>
      s.child(div().size(8).flex_none().rounded_full().bg(t.primary)),
    );

  if (opts.position && opts.total) e = e.set_position(opts.position, opts.total);
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label!);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  if (opts.focus_handle) {
    e = e.track_focus(opts.focus_handle).focus((s) => s.border_color(t.ring));
  }
  if (opts.onChange) e = e.on_change((value, cx) => opts.onChange!(value, cx));

  if (opts.disabled === true) return e.opacity(0.5).cursor_not_allowed();
  e = e.cursor_pointer();
  const circle = e;
  if (!opts.label && !opts.child) return circle;

  const label = opts.child
    ? opts.child
    : div().text_sm().child(opts.label ?? "");
  return div()
    .id(`radio-row-${opts.id}`)
    .flex()
    .flex_row()
    .items_center()
    .gap(8)
    .cursor_pointer()
    .child(circle)
    .child(label.cursor_pointer().on_click((_e, cx) => opts.onChange?.(true, cx)));
}

export function shadRadio(opts: RadioOptions): NativeElement {
  return radio_item(opts.id, opts.checked, opts);
}

export interface RadioGroupItemOption {
  value: string;
  label?: string;
  child?: Element;
  disabled?: boolean;
}

export interface RadioGroupOptions {
  id: string | number;
  items: RadioGroupItemOption[];
  /** Selected value, or null for none. */
  value: string | null;
  onChange?: ChangeHandler<string | null>;
  disabled?: boolean;
  aria?: string;
  orientation?: Axis;
}

export function shadRadioGroup(opts: RadioGroupOptions): NativeElement {
  return RadioGroup.new(opts.id)
    .flex()
    .flex_none()
    .gap(12)
    .when(opts.orientation === "horizontal", (s) => s.flex_row())
    .when(opts.orientation !== "horizontal", (s) => s.flex_col())
    .axis(opts.orientation === "horizontal" ? "horizontal" : "vertical")
    .when(opts.aria, (s) => s.accessibility_label(opts.aria!))
    .children(
      opts.items.map((item, i) =>
        radio_item(`${opts.id}-${item.value}`, opts.value === item.value, {
          id: `${opts.id}-${item.value}`,
          checked: opts.value === item.value,
          disabled: opts.disabled === true || item.disabled === true,
          label: item.label,
          child: item.child,
          aria: item.label,
          position: i + 1,
          total: opts.items.length,
          onChange: (value, cx) => opts.onChange?.(item.value, cx),
        }),
      ),
    );
}
