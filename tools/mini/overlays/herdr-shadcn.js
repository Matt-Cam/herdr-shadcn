// src/overlays.ts
import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { openOverlay, closeOverlay } from "herdr";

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

// src/button.ts
import { Button } from "gpui-base";
var HEIGHT = { sm: 32, default: 36, lg: 40, icon: 36 };
var PAD_X = { sm: 12, default: 16, lg: 16, icon: 0 };
function shadButton(opts) {
  const variant = opts.variant ?? "default";
  const size = opts.size ?? "default";
  const t = tokens();
  const el = Button.new(opts.id).disabled(opts.disabled === true);
  let bg = null;
  let fg = t.foreground;
  let bgHover = null;
  let fgHover = null;
  let border = null;
  let underline = false;
  switch (variant) {
    case "default":
      bg = t.primary;
      fg = t.primary_foreground;
      bgHover = with_alpha(t.primary, 0.9);
      break;
    case "secondary":
      bg = t.secondary;
      fg = t.secondary_foreground;
      bgHover = with_alpha(t.secondary, 0.8);
      break;
    case "destructive":
      bg = t.destructive;
      fg = t.destructive_foreground;
      bgHover = with_alpha(t.destructive, 0.9);
      break;
    case "outline":
      bg = t.background;
      fg = t.foreground;
      border = t.input;
      bgHover = t.accent;
      fgHover = t.accent_foreground;
      break;
    case "ghost":
      bg = null;
      fg = t.foreground;
      bgHover = t.accent;
      fgHover = t.accent_foreground;
      break;
    case "link":
      bg = null;
      fg = t.primary;
      underline = true;
      break;
  }
  let e = el.h(HEIGHT[size]).px(PAD_X[size]).gap(size === "icon" ? 0 : 8).items_center().justify_center().rounded_md().text_sm().font_medium().text_color(fg);
  if (size === "icon") e = e.w(HEIGHT[size]);
  if (bg !== null) e = e.bg(bg);
  if (border !== null) e = e.border(1).border_color(border);
  if (underline) e = e.underline();
  if (opts.aria ?? opts.label) e = e.accessibility_label(opts.aria ?? opts.label);
  if (opts.tooltip) e = e.tooltip(opts.tooltip);
  e = e.child(opts.child ?? opts.label ?? "");
  if (!opts.disabled) {
    e = e.cursor_pointer();
    const applyHover = (s) => {
      let h = s;
      if (bgHover !== null) h = h.bg(bgHover);
      if (fgHover !== null) h = h.text_color(fgHover);
      return h;
    };
    e = e.hover((s) => applyHover(s)).active((s) => s.opacity(0.8)).focus((s) => s.border_color(t.ring).border(1));
  } else {
    e = e.opacity(0.5);
  }
  return e;
}

// src/overlays.ts
function closeAction(opts) {
  return (cx) => {
    if (opts.onClose) opts.onClose(cx);
    else if (opts.overlay) closeOverlay(opts.overlay);
  };
}
function overlayEscape(opts) {
  return (e, cx) => {
    if (e.key === "escape") {
      closeAction(opts)(cx);
      cx.stop_propagation();
    }
  };
}
function DialogClose(opts) {
  const t = tokens();
  return h_flex().id(opts.id ?? "dialog-close").absolute().top(16).right(16).size(28).flex_none().items_center().justify_center().rounded_sm().text_size(16).text_color(t.foreground).opacity(0.7).accessibility_label("Close").cursor_pointer().hover((s) => s.opacity(1).bg(t.accent)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => closeAction(opts)(cx)).child("\u2715");
}
function DialogTitle(title) {
  return div().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}
function DialogDescription(description) {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}
function DialogHeader(opts) {
  return v_flex().gap(8).flex_none().when(Boolean(opts.title), (el) => el.child(DialogTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(DialogDescription(opts.description)));
}
function DialogFooter(footer) {
  return h_flex().flex_none().gap(8).justify_end().children(footer);
}
function Dialog(opts) {
  const t = tokens();
  return v_flex().id("dialog-content").relative().w_full().gap(16).p(24).rounded_lg().border_1().border_color(t.border).bg(t.background).shadow_lg().when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).on_key_down(overlayEscape(opts)).child(DialogHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(DialogFooter(opts.footer))).when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose(opts)));
}
function AlertDialog(opts) {
  const destructive = opts.destructive ?? true;
  const cancel = shadButton({
    id: opts.cancelId ?? "alert-cancel",
    label: opts.cancelLabel ?? "Cancel",
    variant: "outline"
  }).on_click((_e, cx) => {
    if (opts.onCancel) opts.onCancel(cx);
    if (opts.closeOnCancel ?? true) closeAction(opts)(cx);
  });
  const action = shadButton({
    id: opts.actionId ?? "alert-action",
    label: opts.actionLabel ?? "Continue",
    variant: destructive ? "destructive" : "default"
  }).on_click((_e, cx) => {
    if (opts.onAction) opts.onAction(cx);
    if (opts.closeOnAction ?? true) closeAction(opts)(cx);
  });
  return Dialog({
    title: opts.title,
    description: opts.description,
    children: opts.children,
    showClose: false,
    // shadcn's AlertDialog has no ✕: pick a button.
    aria: opts.aria ?? opts.title,
    overlay: opts.overlay,
    onClose: opts.onClose,
    footer: [cancel, action]
  });
}
function SheetTitle(title) {
  return div().font_semibold().text_color(tokens().foreground).child(title);
}
function SheetDescription(description) {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}
function SheetHeader(opts) {
  return v_flex().flex_none().p(16).gap(6).when(Boolean(opts.title), (el) => el.child(SheetTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(SheetDescription(opts.description)));
}
function SheetFooter(footer) {
  return h_flex().mt_auto().flex_none().p(16).gap(8).children(footer);
}
function Scrim(close, id, cross) {
  return (cross === "h" ? div().h_full() : div().w_full()).id(id).flex_1().min_w(0).min_h(0).bg(with_alpha("#000000", 0.5)).accessibility_label("Close").on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => close(cx));
}
function Sheet(opts) {
  const t = tokens();
  const side = opts.side ?? "right";
  const thickness = opts.size ?? 384;
  const close = closeAction(opts);
  const vertical = side === "left" || side === "right";
  const panel = (vertical ? v_flex().h_full() : v_flex()).id(`sheet-panel-${side}`).relative().flex_none().gap(16).bg(t.background).shadow_lg().when(vertical, (el) => el.w(thickness)).when(!vertical, (el) => el.h(thickness).w_full()).when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).when(side === "right", (el) => el.border_l_1().border_color(t.border)).when(side === "left", (el) => el.border_r_1().border_color(t.border)).when(side === "top", (el) => el.border_b_1().border_color(t.border)).when(side === "bottom", (el) => el.border_t_1().border_color(t.border)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_key_down(overlayEscape(opts)).child(SheetHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(SheetFooter(opts.footer))).when((opts.showClose ?? true) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));
  const layer = (vertical ? h_flex().size_full() : v_flex().size_full()).id(`sheet-${side}`);
  if (opts.scrim === false) {
    return layer.child(panel);
  }
  const scrim = Scrim(close, `sheet-scrim-${side}`, vertical ? "h" : "w");
  const ordered = side === "left" || side === "top" ? [panel, scrim] : [scrim, panel];
  return layer.children(ordered);
}
function DrawerTitle(title) {
  return div().text_lg().font_semibold().text_color(tokens().foreground).child(title);
}
function DrawerDescription(description) {
  return div().text_sm().text_color(tokens().muted_foreground).child(description);
}
function DrawerHeader(opts) {
  return v_flex().flex_none().p(16).gap(6).items_center().when(Boolean(opts.title), (el) => el.child(DrawerTitle(opts.title))).when(Boolean(opts.description), (el) => el.child(DrawerDescription(opts.description)));
}
function DrawerFooter(footer) {
  return v_flex().mt_auto().flex_none().p(16).gap(8).children(footer);
}
function Drawer(opts) {
  const t = tokens();
  const close = closeAction(opts);
  const height = opts.size ?? 320;
  const panel = v_flex().id("drawer-panel").relative().flex_none().w_full().h(height).bg(t.background).rounded_t_lg().border_t_1().border_color(t.border).shadow_lg().when(Boolean(opts.title ?? opts.aria), (el) => el.accessibility_label(opts.aria ?? opts.title)).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_key_down(overlayEscape(opts)).when(opts.showHandle ?? true, (el) => el.child(div().id("drawer-handle").mt(14).mx_auto().w(100).h(8).flex_none().rounded_full().bg(t.muted))).child(DrawerHeader({ title: opts.title, description: opts.description })).when(Boolean(opts.children), (el) => el.children(opts.children)).when(Boolean(opts.footer), (el) => el.child(DrawerFooter(opts.footer))).when((opts.showClose ?? false) && Boolean(opts.overlay ?? opts.onClose), (el) => el.child(DialogClose({ overlay: opts.overlay, onClose: opts.onClose })));
  const layer = v_flex().id("drawer-layer").size_full();
  if (opts.scrim === false) return layer.child(panel);
  return layer.child(Scrim(close, "drawer-scrim", "w")).child(panel);
}
function openDialog(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: spec.kind ?? "dialog",
    frame: "none",
    ...spec.width !== void 0 ? { width: spec.width } : {},
    ...spec.height !== void 0 ? { height: spec.height } : {},
    ...spec.modal !== void 0 ? { modal: spec.modal } : {},
    ...spec.key !== void 0 ? { key: spec.key } : {},
    ...spec.keep !== void 0 ? { keep: spec.keep } : {},
    ...spec.at !== void 0 ? { at: spec.at } : {},
    ...spec.props !== void 0 ? { props: spec.props } : {}
  });
}
function openSheet(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...spec.key !== void 0 ? { key: spec.key } : {},
    props: {
      ...spec.props ?? {},
      side: spec.side ?? "right",
      sheetSize: spec.size ?? 384
    }
  });
}
function openDrawer(spec) {
  return openOverlay({
    mod: spec.mod,
    kind: "window",
    frame: "none",
    width: 1,
    height: 1,
    ...spec.key !== void 0 ? { key: spec.key } : {},
    props: {
      ...spec.props ?? {},
      drawerSize: spec.size ?? 320
    }
  });
}
function closeDialog(id) {
  return closeOverlay(id);
}
export {
  AlertDialog,
  shadButton as Button,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  closeDialog,
  openDialog,
  openDrawer,
  openSheet,
  overlayEscape,
  tokens,
  with_alpha
};
