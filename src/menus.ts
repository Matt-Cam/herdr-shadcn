// herdr-shadcn menus: shadcn/ui's DropdownMenu, ContextMenu and Menubar on
// gpui-base's Popover primitive (anchored surface, press handling,
// outside-press/Escape dismissal).
//
// A menu is one options object: a trigger, a list of rows and the controlled
// open/highlight state the mod owns — the same controlled philosophy as Tabs
// and Checkbox. Rows cover shadcn's parts: item, label, separator,
// checkbox-item, radio-item and shortcut hints (styled text only).
//
// Keyboard navigation (arrows + Enter) is available whenever the mod passes a
// FocusHandle it created in `init`: Popover.track_focus moves the keyboard
// into the surface when it opens, and the rows handle up/down/enter. Escape
// and outside-press dismissal are Popover's own and fire on_open_change.
//
// Known limits, honest to the runtime API: the surface is anchored to a
// corner of the *trigger*, so a ContextMenu opens at the chosen corner of the
// area, not at the pointer (no pointer-anchored popover exists). Submenus
// need a second Popover inside a content slot and are not built here.

import { div, svg } from "gpui-kit";
import type { Anchor, Context, Element, FocusHandle, NativeElement } from "gpui-kit";
import { h_flex, v_flex, Popover } from "gpui-base";
import { shadButton } from "./button";
import { tokens, with_alpha } from "./tokens";

export type MenuItemKind = "item" | "label" | "separator" | "checkbox" | "radio";

export interface MenuItemSpec {
  /** Row type; default "item". */
  kind?: MenuItemKind;
  /** Text of the row (items, labels, checkbox and radio rows). */
  label?: string;
  /** Optional 16px icon element (e.g. `svg("icon.svg").size(16)`). */
  icon?: Element;
  /** Right-aligned hint text, styled only — no keys are bound. */
  shortcut?: string;
  disabled?: boolean;
  /** shadcn's item variant="destructive": destructive text and hover tint. */
  destructive?: boolean;
  /** Controlled state of a checkbox/radio row indicator. */
  checked?: boolean;
  /** Fires on activation (click, or Enter on a highlighted row). */
  onSelect?: (cx: Context) => void;
}

export interface DropdownMenuOptions {
  /** Popover id — one per menu. */
  id: string | number;
  /** Trigger element; consumed by the Popover's trigger slot. */
  trigger?: Element;
  /** Convenience: outline-button trigger from this label when no element is given. */
  triggerLabel?: string;
  items: MenuItemSpec[];
  /** Controlled open state. */
  open: boolean;
  onOpenChange: (open: boolean, cx: Context) => void;
  /** Corner of the trigger the surface is pinned to. Default "bottom_left". */
  anchor?: Anchor;
  /** Keyboard focus handle (create once in init) — enables arrows/Enter. */
  focus?: FocusHandle;
  /** Index of the keyboard-highlighted row, -1 for none. */
  highlight?: number;
  onHighlight?: (index: number, cx: Context) => void;
  /**
   * Path of the check-mark SVG (in the mod's own folder) drawn inside a
   * checked checkbox row. Default "check.svg".
   */
  checkSvg?: string;
  aria?: string;
}

export interface ContextMenuOptions {
  id: string | number;
  /** The area the menu opens over — right-press on it opens the menu. */
  trigger: Element;
  items: MenuItemSpec[];
  open: boolean;
  onOpenChange: (open: boolean, cx: Context) => void;
  /** Corner of the *trigger area* the surface is pinned to (not the pointer). Default "top_left". */
  anchor?: Anchor;
  focus?: FocusHandle;
  highlight?: number;
  onHighlight?: (index: number, cx: Context) => void;
  checkSvg?: string;
  aria?: string;
}

export interface MenubarMenuSpec {
  label: string;
  items: MenuItemSpec[];
}

export interface MenubarOptions {
  id: string | number;
  menus: MenubarMenuSpec[];
  /** Index of the open menu, -1 when closed (controlled). */
  openIndex: number;
  /** Open-state change of menu `index` (one menu at a time, like shadcn). */
  onOpenChange: (index: number, open: boolean, cx: Context) => void;
  /** Shared keyboard handle for whichever menu is open. */
  focus?: FocusHandle;
  /** Index of the keyboard-highlighted row in the open menu, -1 for none. */
  highlight?: number;
  onHighlight?: (index: number, cx: Context) => void;
  checkSvg?: string;
  aria?: string;
}

function isSelectableRow(it: MenuItemSpec): boolean {
  const kind = it.kind ?? "item";
  return kind !== "label" && kind !== "separator" && it.disabled !== true;
}

interface SurfaceOptions {
  id: string | number;
  items: MenuItemSpec[];
  focus?: FocusHandle;
  highlight?: number;
  onHighlight?: (index: number, cx: Context) => void;
  onActivate: (index: number, cx: Context) => void;
  checkSvg: string;
  aria?: string;
}

function checkedBox(
  t: ReturnType<typeof tokens>,
  checked: boolean,
  path: string,
  rowId: string,
): NativeElement {
  let box = h_flex()
    .id(`${rowId}-box`)
    .w(14)
    .h(14)
    .flex_none()
    .rounded(4)
    .border(1)
    .border_color(checked ? t.primary : t.input);
  if (checked) {
    box = box
      .bg(t.primary)
      .items_center()
      .justify_center()
      .child(svg(path).size(12).flex_none().text_color(t.primary_foreground));
  }
  return box;
}

function radioMark(
  t: ReturnType<typeof tokens>,
  checked: boolean,
  rowId: string,
): NativeElement {
  let dot = h_flex()
    .id(`${rowId}-dot`)
    .w(14)
    .h(14)
    .flex_none()
    .rounded_full()
    .border(1)
    .border_color(checked ? t.primary : t.input)
    .items_center()
    .justify_center();
  if (checked) {
    dot = dot.child(
      div().id(`${rowId}-dot-on`).w(6).h(6).flex_none().rounded_full().bg(t.primary),
    );
  }
  return dot;
}

function buildRow(o: SurfaceOptions, it: MenuItemSpec, i: number): NativeElement {
  const t = tokens();
  const kind = it.kind ?? "item";
  const rowId = `${o.id}-row-${i}`;

  // shadcn's DropdownMenuSeparator: 1px rule between the content's padding.
  if (kind === "separator") {
    return div().id(rowId).h(1).my(4).flex_none().bg(t.border);
  }
  // shadcn's DropdownMenuLabel: an unselectable group heading.
  if (kind === "label") {
    return div()
      .id(rowId)
      .px(8)
      .py(6)
      .text_sm()
      .font_medium()
      .child(it.label ?? "");
  }

  const selectable = isSelectableRow(it);
  const highlighted = selectable && (o.highlight ?? -1) === i;
  // shadcn hovers: accent bg + accent foreground; destructive keeps its
  // destructive text over a destructive/10 tint.
  const restBg = it.destructive ? with_alpha(t.destructive, 0.1) : t.accent;
  const restFg = it.destructive ? t.destructive : t.accent_foreground;

  const children: (Element | string)[] = [];
  if (kind === "checkbox") {
    children.push(checkedBox(t, it.checked === true, o.checkSvg, rowId));
  } else if (kind === "radio") {
    children.push(radioMark(t, it.checked === true, rowId));
  } else if (it.icon) {
    children.push(
      h_flex().id(`${rowId}-icon`).w(16).h(16).flex_none().child(it.icon),
    );
  }
  children.push(div().id(`${rowId}-label`).flex_1().child(it.label ?? ""));
  if (it.shortcut) {
    children.push(
      div()
        .id(`${rowId}-shortcut`)
        .flex_none()
        .text_xs()
        .text_color(t.muted_foreground)
        .child(it.shortcut),
    );
  }

  let row = h_flex()
    .id(rowId)
    .px(8)
    .py(6)
    .gap(8)
    .items_center()
    .rounded_sm()
    .text_sm()
    .role(
      kind === "checkbox" ? "menu_item_check_box"
      : kind === "radio" ? "menu_item_radio"
      : "menu_item",
    )
    .accessibility_label(it.label ?? "")
    .text_color(it.destructive ? t.destructive : t.popover_foreground)
    .children(children);

  if (!selectable) {
    return row.disabled(true).opacity(0.5);
  }
  return row
    .cursor_pointer()
    .hover((s) => s.bg(restBg).text_color(restFg))
    .when(highlighted, (el) => el.bg(restBg).text_color(restFg))
    .on_click((_e, cx) => o.onActivate(i, cx));
}

function buildSurface(o: SurfaceOptions): NativeElement {
  const t = tokens();

  // shadcn content: min-w-8rem rounded-md border bg-popover p-1 shadow-md.
  let root = v_flex()
    .id(`${o.id}-content`)
    .min_w(128)
    .p(4)
    .rounded_md()
    .border(1)
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .shadow_md()
    .role("menu")
    .accessibility_label(o.aria ?? "Menu")
    .children(o.items.map((it, i) => buildRow(o, it, i)));

  if (o.focus) {
    root = root.track_focus(o.focus);
    if (o.onHighlight) {
      const sel: number[] = [];
      o.items.forEach((it, i) => {
        if (isSelectableRow(it)) sel.push(i);
      });
      root = root.on_key_down((e, cx) => {
        const cur = o.highlight ?? -1;
        const pos = sel.indexOf(cur);
        if (e.key === "down" && sel.length > 0) {
          o.onHighlight!(sel[pos < 0 ? 0 : Math.min(pos + 1, sel.length - 1)], cx);
        } else if (e.key === "up" && sel.length > 0) {
          o.onHighlight!(sel[pos < 0 ? sel.length - 1 : Math.max(pos - 1, 0)], cx);
        } else if ((e.key === "enter" || e.key === "return") && cur >= 0) {
          o.onActivate(cur, cx);
        }
      });
    }
  }
  return root;
}

export function shadDropdownMenu(opts: DropdownMenuOptions): NativeElement {
  const onActivate = (i: number, cx: Context) => {
    opts.onOpenChange(false, cx);
    opts.items[i].onSelect?.(cx);
  };
  const trigger =
    opts.trigger ??
    shadButton({
      id: `${opts.id}-trigger`,
      label: opts.triggerLabel ?? "Open",
      variant: "outline",
    });
  return Popover.new(opts.id)
    .open(opts.open === true)
    .on_open_change((open, cx) => opts.onOpenChange(open, cx))
    .anchor(opts.anchor ?? "bottom_left")
    .when(!!opts.focus, (el) => el.track_focus(opts.focus!))
    .trigger(trigger)
    .content(
      buildSurface({
        id: opts.id,
        items: opts.items,
        focus: opts.focus,
        highlight: opts.highlight,
        onHighlight: opts.onHighlight,
        onActivate,
        checkSvg: opts.checkSvg ?? "check.svg",
        aria: opts.aria,
      }),
    );
}

export function shadContextMenu(opts: ContextMenuOptions): NativeElement {
  const onActivate = (i: number, cx: Context) => {
    opts.onOpenChange(false, cx);
    opts.items[i].onSelect?.(cx);
  };
  return Popover.new(opts.id)
    .open(opts.open === true)
    .on_open_change((open, cx) => opts.onOpenChange(open, cx))
    .anchor(opts.anchor ?? "top_left")
    .mouse_button("right")
    .when(!!opts.focus, (el) => el.track_focus(opts.focus!))
    .trigger(opts.trigger)
    .content(
      buildSurface({
        id: opts.id,
        items: opts.items,
        focus: opts.focus,
        highlight: opts.highlight,
        onHighlight: opts.onHighlight,
        onActivate,
        checkSvg: opts.checkSvg ?? "check.svg",
        aria: opts.aria,
      }),
    );
}

export function shadMenubar(opts: MenubarOptions): NativeElement {
  const t = tokens();
  return h_flex()
    .id(String(opts.id))
    .flex_none()
    .items_center()
    .gap(2)
    .p(4)
    .role("menu_bar")
    .accessibility_label(opts.aria ?? "Menubar")
    .children(
      opts.menus.map((menu, i) => {
        const open = opts.openIndex === i;
        const onActivate = (row: number, cx: Context) => {
          opts.onOpenChange(i, false, cx);
          menu.items[row].onSelect?.(cx);
        };
        // shadcn's MenubarTrigger: px-2 py-1 text-sm font-medium, accent
        // background while open or hovered.
        const trigger = h_flex()
          .id(`${opts.id}-trigger-${i}`)
          .flex_none()
          .px(8)
          .py(4)
          .rounded_sm()
          .text_sm()
          .font_medium()
          .text_color(open ? t.accent_foreground : t.foreground)
          .when(open, (el) => el.bg(t.accent))
          .cursor_pointer()
          .hover((s) => s.bg(t.accent).text_color(t.accent_foreground))
          .on_hover((hovered, cx) => {
            // shadcn's menubar switches to a hovered trigger while a menu is open.
            if (hovered && opts.openIndex >= 0 && opts.openIndex !== i) {
              opts.onOpenChange(i, true, cx);
            }
          })
          .child(menu.label);
        return Popover.new(`${opts.id}-menu-${i}`)
          .open(open)
          .on_open_change((o, cx) => opts.onOpenChange(i, o, cx))
          .anchor("bottom_left")
          .when(!!opts.focus, (el) => el.track_focus(opts.focus!))
          .trigger(trigger)
          .content(
            buildSurface({
              id: `${opts.id}-menu-${i}`,
              items: menu.items,
              focus: open ? opts.focus : undefined,
              highlight: open ? opts.highlight : undefined,
              onHighlight: opts.onHighlight,
              onActivate,
              checkSvg: opts.checkSvg ?? "check.svg",
              aria: menu.label,
            }),
          );
      }),
    );
}

// shadcn part names, so mods can import the group bundle directly; the
// coordinator's index.ts re-exports the shad* names the same way.
export {
  shadDropdownMenu as DropdownMenu,
  shadContextMenu as ContextMenu,
  shadMenubar as Menubar,
};

// Re-exported so the group bundle carries the tokens with the components,
// like the skeleton's mini-demo import expects.
export { tokens, with_alpha } from "./tokens";
export type { ShadcnTokens } from "./tokens";
