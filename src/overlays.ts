// herdr-shadcn overlays: shadcn/ui's Dialog, AlertDialog, Sheet and Drawer as
// content panels for Herdr overlays.
//
// The runtime primitive is herdr's `openOverlay` (dialog/popup/window kinds),
// which re-opens the mod itself with `props()` — so the "component" here is
// the styled CONTENT the overlay copy renders, plus helpers that open it:
//   openDialog / openSheet / openDrawer  (from a click handler, never render)
// The mod's own init/render reads `props()` to decide which panel to draw,
// and closes itself with `closeOverlay(props().overlay)`.
//
// Differences from shadcn (API limits, not styling): there is no slide/fade
// animation. A dialog-kind overlay dims the window and closes on Esc and on
// a click beside it (the shell does it; the mod cannot intercept Esc there).
// A sheet/drawer is a full-window `window`-kind overlay: the factory draws
// the scrim itself and pins the panel to an edge, stops mouse-down
// propagation (shadcn sheets aren't draggable) and handles Esc itself —
// but for that the MOD's root must carry the focus handle + the key handler
// (keys dispatch to the focused element and bubble up; see the mini demo).

import { div } from "gpui-kit";
import type { Context, Element, KeyEvent, NativeElement } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { openOverlay, closeOverlay } from "herdr";
import { tokens, with_alpha } from "./tokens";
import { shadButton } from "./button";

// ---------------------------------------------------------------------------
// close plumbing

export interface Closeable {
  /** The overlay id (from `props().overlay` in the overlay copy). */
  overlay?: string;
  /** Replaces the default close (`closeOverlay(overlay)`). */
  onClose?: (cx: Context) => void;
}

function closeAction(opts: Closeable): (cx: Context) => void {
  return (cx: Context) => {
    if (opts.onClose) opts.onClose(cx);
    else if (opts.overlay) closeOverlay(opts.overlay);
  };
}

/** An `on_key_down` handler that closes the overlay on Esc (window-kind
 *  overlays don't close themselves; dialogs/popups already do). */
export function overlayEscape(opts: Closeable): (e: KeyEvent, cx: Context) => void {
  return (e, cx) => {
    if (e.key === "escape") {
      closeAction(opts)(cx);
      cx.stop_propagation();
    }
  };
}

/** The "✕" shadcn puts at the top-right of Dialog/Sheet content. */
export function DialogClose(opts: Closeable & { id?: string }): NativeElement {
  const t = tokens();
  return h_flex()
    .id(opts.id ?? "dialog-close")
    .absolute()
    .top(16)
    .right(16)
    .size(28)
    .flex_none()
    .items_center()
    .justify_center()
    .rounded_sm()
    .text_size(16)
    .text_color(t.foreground)
    .opacity(0.7)
    .accessibility_label("Close")
    .cursor_pointer()
    .hover((s) => s.opacity(1).bg(t.accent))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => closeAction(opts)(cx))
    .child("✕");
}

// ---------------------------------------------------------------------------
// Dialog (shadcn dialog): rounded-lg bordered panel, p-6, gap-4, header with
// title (text-lg semibold) + description (text-sm muted), footer row at the
// end, close "✕" at top-right.

export interface DialogOptions extends Closeable {
  title?: string;
  description?: string;
  /** Free content between the header and the footer. */
  children?: Element[];
  /** Right-aligned action row (use shadButton). */
  footer?: Element[];
  /** shadcn's showCloseButton; the ✕ needs `overlay` or `onClose`. */
  showClose?: boolean;
  /** Screen-reader name for the panel; defaults to the title. */
  aria?: string;
}

export function DialogTitle(title: string): NativeElement {
  return div().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}

export function DialogDescription(description: string): NativeElement {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}

export function DialogHeader(opts: { title?: string; description?: string }): NativeElement {
  return v_flex()
    .gap(8)
    .flex_none()
    .when(Boolean(opts.title), (el) => el.child(DialogTitle(opts.title!)))
    .when(Boolean(opts.description), (el) => el.child(DialogDescription(opts.description!)));
}

export function DialogFooter(footer: Element[]): NativeElement {
  return h_flex().flex_none().gap(8).justify_end().children(footer);
}

export function Dialog(opts: DialogOptions): NativeElement {
  const t = tokens();
  return v_flex()
    .id("dialog-content")
    .relative()
    .w_full()
    .gap(16)
    .p(24)
    .rounded_lg()
    .border_1()
    .border_color(t.border)
    .bg(t.background)
    .shadow_lg()
    .when(Boolean(opts.title ?? opts.aria), (el) =>
      el.accessibility_label(opts.aria ?? opts.title!))
    .on_key_down(overlayEscape(opts))
    .child(DialogHeader({ title: opts.title, description: opts.description }))
    .when(Boolean(opts.children), (el) => el.children(opts.children!))
    .when(Boolean(opts.footer), (el) => el.child(DialogFooter(opts.footer!)))
    .when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) =>
      el.child(DialogClose(opts)));
}

// ---------------------------------------------------------------------------
// AlertDialog: Dialog content + a cancel (outline) / action (destructive)
// button row. Both close the overlay; `onAction` runs before the close.

export interface AlertDialogOptions extends Closeable {
  title: string;
  description?: string;
  /** Free content between the description and the footer. */
  children?: Element[];
  cancelLabel?: string;
  actionLabel?: string;
  /** Destructive action button (shadcn's destructive variant). Default true. */
  destructive?: boolean;
  /** Runs when the action button is clicked (before the overlay closes). */
  onAction?: (cx: Context) => void;
  onCancel?: (cx: Context) => void;
  /** Close the overlay after the action/cancel button (default true; set
   *  false to close it yourself, e.g. after async work). */
  closeOnAction?: boolean;
  closeOnCancel?: boolean;
  /** Screen-reader name for the panel; defaults to the title. */
  aria?: string;
  /** Button ids (each gpui-base Button needs one). */
  cancelId?: string;
  actionId?: string;
}

export function AlertDialog(opts: AlertDialogOptions): NativeElement {
  const destructive = opts.destructive ?? true;
  const cancel = shadButton({
    id: opts.cancelId ?? "alert-cancel",
    label: opts.cancelLabel ?? "Cancel",
    variant: "outline",
  }).on_click((_e, cx) => {
    if (opts.onCancel) opts.onCancel(cx);
    if (opts.closeOnCancel ?? true) closeAction(opts)(cx);
  });
  const action = shadButton({
    id: opts.actionId ?? "alert-action",
    label: opts.actionLabel ?? "Continue",
    variant: destructive ? "destructive" : "default",
  }).on_click((_e, cx) => {
    if (opts.onAction) opts.onAction(cx);
    if (opts.closeOnAction ?? true) closeAction(opts)(cx);
  });
  return Dialog({
    title: opts.title,
    description: opts.description,
    children: opts.children,
    showClose: false, // shadcn's AlertDialog has no ✕: pick a button.
    aria: opts.aria ?? opts.title,
    overlay: opts.overlay,
    onClose: opts.onClose,
    footer: [cancel, action],
  });
}

// ---------------------------------------------------------------------------
// Sheet (shadcn sheet): a full-window layer with a dim scrim and a panel
// pinned to one edge (bg-background, shadow-lg, one border on the edge that
// meets the screen — border-l for a right sheet, …, header p-4, footer
// mt-auto p-4, close "✕" at the panel's top-right). The layer stops
// mouse-down propagation so the window-kind overlay it lives in cannot be
// dragged (shadcn sheets can't), and a click on the scrim closes it.
//
// The scrim is shadcn's literal `bg-black/50` (theme-independent upstream);
// every other color comes from tokens().

export type SheetSide = "left" | "right" | "top" | "bottom";

export interface SheetOptions extends Closeable {
  /** Which edge to pin the panel to; also the single border's side. */
  side?: SheetSide;
  /** Panel thickness in px (width for left/right, height for top/bottom). */
  size?: number;
  title?: string;
  description?: string;
  /** Free content between the header and the footer (pad it yourself). */
  children?: Element[];
  footer?: Element[];
  showClose?: boolean;
  /** Draw the dim scrim behind the panel. Default true. */
  scrim?: boolean;
  aria?: string;
}

export function SheetTitle(title: string): NativeElement {
  return div().font_semibold().text_color(tokens().foreground).child(title);
}

export function SheetDescription(description: string): NativeElement {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}

export function SheetHeader(opts: { title?: string; description?: string }): NativeElement {
  return v_flex()
    .flex_none()
    .p(16)
    .gap(6)
    .when(Boolean(opts.title), (el) => el.child(SheetTitle(opts.title!)))
    .when(Boolean(opts.description), (el) => el.child(SheetDescription(opts.description!)));
}

export function SheetFooter(footer: Element[]): NativeElement {
  return h_flex().mt_auto().flex_none().p(16).gap(8).children(footer);
}

/** shadcn's overlay scrim (bg-black/50); a click on it closes the sheet.
 *  `cross` fills the layer's cross axis (h_flex/v_flex children don't
 *  stretch on their own). */
function Scrim(close: (cx: Context) => void, id: string, cross: "h" | "w"): NativeElement {
  return (cross === "h" ? div().h_full() : div().w_full())
    .id(id)
    .flex_1()
    .min_w(0)
    .min_h(0)
    .bg(with_alpha("#000000", 0.5))
    .accessibility_label("Close")
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => close(cx));
}

export function Sheet(opts: SheetOptions): NativeElement {
  const t = tokens();
  const side = opts.side ?? "right";
  const thickness = opts.size ?? 384;
  const close = closeAction(opts);
  const vertical = side === "left" || side === "right";

  const panel = (vertical ? v_flex().h_full() : v_flex())
    .id(`sheet-panel-${side}`)
    .relative()
    .flex_none()
    .gap(16)
    .bg(t.background)
    .shadow_lg()
    .when(vertical, (el) => el.w(thickness))
    .when(!vertical, (el) => el.h(thickness).w_full())
    .when(Boolean(opts.title ?? opts.aria), (el) =>
      el.accessibility_label(opts.aria ?? opts.title!))
    // One border on the edge that meets the rest of the screen (shadcn).
    .when(side === "right", (el) => el.border_l_1().border_color(t.border))
    .when(side === "left", (el) => el.border_r_1().border_color(t.border))
    .when(side === "top", (el) => el.border_b_1().border_color(t.border))
    .when(side === "bottom", (el) => el.border_t_1().border_color(t.border))
    // The whole layer is one window-kind overlay; shadcn sheets are not
    // draggable, so stop the drag press on the panel too.
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_key_down(overlayEscape(opts))
    .child(SheetHeader({ title: opts.title, description: opts.description }))
    .when(Boolean(opts.children), (el) => el.children(opts.children!))
    .when(Boolean(opts.footer), (el) => el.child(SheetFooter(opts.footer!)))
    .when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) =>
      el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));

  const layer = (vertical ? h_flex().size_full() : v_flex().size_full()).id(`sheet-${side}`);
  if (opts.scrim === false) {
    return layer.child(panel);
  }
  const scrim = Scrim(close, `sheet-scrim-${side}`, vertical ? "h" : "w");
  const ordered = side === "left" || side === "top" ? [panel, scrim] : [scrim, panel];
  return layer.children(ordered);
}

// ---------------------------------------------------------------------------
// Drawer (shadcn drawer / vaul): a bottom sheet with a drag handle, rounded
// top corners, a centered header and a footer. Drag-to-dismiss needs drag
// deltas the overlay API doesn't report, so the handle is visual only.

export interface DrawerOptions extends Closeable {
  /** Drawer height in px. Default 320. */
  size?: number;
  title?: string;
  description?: string;
  children?: Element[];
  footer?: Element[];
  /** The grab handle shadcn draws at the top (visual only). Default true. */
  showHandle?: boolean;
  /** shadcn's Drawer has no ✕; on by default only for parity. */
  showClose?: boolean;
  scrim?: boolean;
  aria?: string;
}

export function DrawerTitle(title: string): NativeElement {
  return div().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}

export function DrawerDescription(description: string): NativeElement {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}

export function DrawerHeader(opts: { title?: string; description?: string }): NativeElement {
  return v_flex()
    .flex_none()
    .p(16)
    .gap(6)
    .items_center() // shadcn centers a bottom drawer's header text
    .when(Boolean(opts.title), (el) => el.child(DrawerTitle(opts.title!)))
    .when(Boolean(opts.description), (el) => el.child(DrawerDescription(opts.description!)));
}

export function DrawerFooter(footer: Element[]): NativeElement {
  return v_flex().mt_auto().flex_none().p(16).gap(8).children(footer);
}

export function Drawer(opts: DrawerOptions): NativeElement {
  const t = tokens();
  const close = closeAction(opts);
  const height = opts.size ?? 320;

  const panel = v_flex()
    .id("drawer-panel")
    .relative()
    .flex_none()
    .w_full()
    .h(height)
    .bg(t.background)
    .rounded_t_lg()
    .border_t_1()
    .border_color(t.border)
    .shadow_lg()
    .when(Boolean(opts.title ?? opts.aria), (el) =>
      el.accessibility_label(opts.aria ?? opts.title!))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_key_down(overlayEscape(opts))
    .when(opts.showHandle ?? true, (el) =>
      el.child(div().id("drawer-handle").mt(14).mx_auto().w(100).h(8).flex_none().rounded_full().bg(t.muted)))
    .child(DrawerHeader({ title: opts.title, description: opts.description }))
    .when(Boolean(opts.children), (el) => el.children(opts.children!))
    .when(Boolean(opts.footer), (el) => el.child(DrawerFooter(opts.footer!)))
    .when((opts.showClose ?? false) && Boolean(opts.overlay ?? opts.onClose), (el) =>
      el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));

  const layer = v_flex().id("drawer-layer").size_full();
  if (opts.scrim === false) return layer.child(panel);
  return layer.child(Scrim(close, "drawer-scrim", "w")).child(panel);
}

// ---------------------------------------------------------------------------
// Opening helpers — herdr openOverlay wrappers. Call from a click handler,
// never from render (and never during `herdr-app check`: `window()` is null).
// The mod named `mod` is re-opened as an overlay with `props`; that copy
// reads `props().overlay` (its id) and draws the panel. `frame: "none"` — the
// factories above draw the shadcn chrome themselves.

export interface OpenDialogSpec {
  /** The mod to re-open as the overlay: your own mod's folder name. */
  mod: string;
  kind?: "dialog" | "popup" | "window";
  /** px, or up to 1 for a share of the window. */
  width?: number;
  height?: number;
  modal?: boolean;
  key?: string;
  keep?: boolean;
  at?: "pointer" | { x: number; y: number };
  /** Given to the overlay copy (it decides which panel to render). */
  props?: Record<string, unknown>;
}

/** Opens a Dialog/AlertDialog overlay (centered, dims the window, Esc and a
 *  click beside it close it). Returns the overlay id. */
export function openDialog(spec: OpenDialogSpec): string {
  return openOverlay({
    mod: spec.mod,
    kind: spec.kind ?? "dialog",
    frame: "none",
    ...(spec.width !== undefined ? { width: spec.width } : {}),
    ...(spec.height !== undefined ? { height: spec.height } : {}),
    ...(spec.modal !== undefined ? { modal: spec.modal } : {}),
    ...(spec.key !== undefined ? { key: spec.key } : {}),
    ...(spec.keep !== undefined ? { keep: spec.keep } : {}),
    ...(spec.at !== undefined ? { at: spec.at } : {}),
    ...(spec.props !== undefined ? { props: spec.props } : {}),
  });
}

export interface OpenSheetSpec {
  mod: string;
  /** Edge to pin the panel to; merged into props as `side`. Default right. */
  side?: SheetSide;
  /** Panel thickness in px; merged into props as `sheetSize` (default 384). */
  size?: number;
  key?: string;
  /** The overlay copy's props (merge target for side/sheetSize). */
  props?: Record<string, unknown>;
}

/** Opens a Sheet overlay: a full-window window-kind overlay whose content
 *  pins the panel to an edge. Returns the overlay id. */
export function openSheet(spec: OpenSheetSpec): string {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...(spec.key !== undefined ? { key: spec.key } : {}),
    props: {
      ...(spec.props ?? {}),
      side: spec.side ?? "right",
      sheetSize: spec.size ?? 384,
    },
  });
}

export interface OpenDrawerSpec {
  mod: string;
  /** Drawer height in px; merged into props as `drawerSize` (default 320). */
  size?: number;
  key?: string;
  props?: Record<string, unknown>;
}

/** Opens a Drawer (bottom sheet) overlay across the full window width. */
export function openDrawer(spec: OpenDrawerSpec): string {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...(spec.key !== undefined ? { key: spec.key } : {}),
    props: {
      ...(spec.props ?? {}),
      drawerSize: spec.size ?? 320,
    },
  });
}

/** Closes an overlay by id (an overlay copy closes with its own
 *  `closeOverlay(props().overlay)`). */
export function closeDialog(id: string): null {
  return closeOverlay(id);
}

// Re-exports so a group bundle built from this file carries what a mod
// needs (tokens and a footer Button) without importing them elsewhere.
export { tokens, with_alpha } from "./tokens";
export { shadButton as Button } from "./button";
