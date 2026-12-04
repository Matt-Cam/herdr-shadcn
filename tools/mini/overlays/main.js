// Mini-demo for the overlays group: Dialog, AlertDialog, Sheet, Drawer.
// The main copy renders one trigger button per overlay; opening one re-opens
// this same mod as an overlay (herdr openOverlay) with props {role}, and that
// copy renders the panel. Every interaction flips a boolean in
// <appHome>/data/results.json; "done" appears once every test passed.
//
// An overlay copy's pending async work dies with it, so results are WRITTEN
// first and the overlay is closed only after the write settles.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome, props, checking } from "herdr";
import {
  Dialog, AlertDialog, Sheet, Drawer,
  openDialog, openSheet, openDrawer, closeDialog, overlayEscape,
  Button, tokens as t,
} from "./herdr-shadcn.js";

const TESTS = [
  "dialog-footer-close", "dialog-x-close",
  "alert-cancel", "alert-action",
  "sheet-footer-close", "sheet-x-close", "sheet-scrim-close", "sheet-esc-close",
  "drawer-footer-close", "drawer-scrim-close", "drawer-esc-close",
];

export default class Mini extends View {
  init(_props, cx) {
    const p = props() ?? {};
    this.role = p.role ?? "main";
    this.dismissKey = p.dismissKey ?? null;   // results key for X/scrim/Esc
    this.overlayId = p.overlay ?? null;
    this.sheetSize = p.sheetSize ?? 384;
    this.drawerSize = p.drawerSize ?? 320;
    this.sheetSide = p.side ?? "right";
    this.results = {};
    this.saved = null;
    this.handle = cx.focus_handle();
    if (this.role !== "main") {
      // Window-kind overlays don't take the keyboard on open: focus ourselves
      // so Escape reaches the panel (and dialogs, so Esc hits our handler first).
      cx.timer.after(200, () => this.handle.focus());
    }
    if (!checking()) {
      readTextFile(appHome() + "/data/results.json")
        .then((c) => { this.saved = c; })
        .catch(() => {});
    }
  }

  // Records `name` in results.json, then (optionally) closes the overlay —
  // only after the write has settled, so the copy's work outlives it.
  saveThen(name, closeId, cx) {
    if (checking()) { cx.notify(); return; }
    const path = appHome() + "/data/results.json";
    const finish = (current) => {
      let r = {};
      try { r = current ? JSON.parse(current) : {}; } catch (e) { r = {}; }
      if (name) r[name] = true;
      if (TESTS.every((k) => r[k])) r.done = true;
      const next = JSON.stringify(r, null, 1);
      writeTextFile(path, next, current ?? null)
        .then(() => { this.saved = next; })
        .catch(() => {})
        .then(() => { if (closeId) closeDialog(closeId); });
    };
    readTextFile(path).then(finish).catch(() => finish(null));
    cx.notify();
  }

  // Close (recording this.dismissKey) when the panel is dismissed without
  // its own footer button: the ✕, the scrim, Escape.
  dismissed() {
    const key = this.dismissKey;
    const id = this.overlayId;
    return (cx) => this.saveThen(key, id, cx);
  }

  section(title, kids) {
    return v_flex().gap(8).children([
      div().text_sm().font_medium().text_color(t().foreground).child(title),
      h_flex().flex_wrap().gap(8).children(kids),
    ]);
  }

  page() {
    const open = (id, label, fn) =>
      Button({ id, label }).on_click((_e, _cx) => fn());
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Overlays"),
        this.section("Dialog", [
          open("open-dialog", "Open Dialog", () =>
            openDialog({ mod: "overlays", width: 480, props: { role: "dialog", dismissKey: "dialog-x-close" } })),
          open("open-dialog-esc", "Dialog Esc test", () =>
            openDialog({ mod: "overlays", width: 480, props: { role: "dialog", dismissKey: "dialog-esc-close" } })),
          open("open-dialog-modal", "Dialog modal test", () =>
            openDialog({ mod: "overlays", width: 480, modal: true, props: { role: "dialog", dismissKey: "dialog-x-close" } })),
        ]),
        this.section("AlertDialog", [
          open("open-alert", "Open AlertDialog", () =>
            openDialog({ mod: "overlays", width: 480, props: { role: "alert" } })),
        ]),
        this.section("Sheet", [
          open("open-sheet-right", "Sheet right", () =>
            openSheet({ mod: "overlays", side: "right", props: { role: "sheet", dismissKey: "sheet-x-close" } })),
          open("open-sheet-left", "Sheet left", () =>
            openSheet({ mod: "overlays", side: "left", props: { role: "sheet", dismissKey: "sheet-x-close" } })),
          open("open-sheet-top", "Sheet top", () =>
            openSheet({ mod: "overlays", side: "top", size: 260, props: { role: "sheet", dismissKey: "sheet-x-close" } })),
          open("open-sheet-bottom", "Sheet bottom", () =>
            openSheet({ mod: "overlays", side: "bottom", size: 260, props: { role: "sheet", dismissKey: "sheet-x-close" } })),
          open("open-sheet-scrim", "Sheet scrim test", () =>
            openSheet({ mod: "overlays", side: "right", props: { role: "sheet", dismissKey: "sheet-scrim-close" } })),
          open("open-sheet-esc", "Sheet Esc test", () =>
            openSheet({ mod: "overlays", side: "right", props: { role: "sheet", dismissKey: "sheet-esc-close" } })),
        ]),
        this.section("Drawer", [
          open("open-drawer", "Open Drawer", () =>
            openDrawer({ mod: "overlays", props: { role: "drawer" } })),
          open("open-drawer-scrim", "Drawer scrim test", () =>
            openDrawer({ mod: "overlays", props: { role: "drawer", dismissKey: "drawer-scrim-close" } })),
          open("open-drawer-esc", "Drawer Esc test", () =>
            openDrawer({ mod: "overlays", props: { role: "drawer", dismissKey: "drawer-esc-close" } })),
        ]),
      ]);
  }

  panel(cx) {
    const id = this.overlayId;
    switch (this.role) {
      case "dialog":
        return Dialog({
          title: "Edit profile",
          description: "Make changes to your profile here. Click save when you're done.",
          overlay: id,
          onClose: this.dismissed(),
          children: [div().text_sm().text_color(t().foreground).child("Dialog body: free content between header and footer.")],
          footer: [Button({ id: "dialog-got-it", label: "Got it" }).on_click((_e, cx) => this.saveThen("dialog-footer-close", id, cx))],
        });
      case "alert":
        return AlertDialog({
          title: "Are you absolutely sure?",
          description: "This action cannot be undone. This will permanently delete your account from our servers.",
          cancelLabel: "Cancel",
          actionLabel: "Delete",
          destructive: true,
          overlay: id,
          closeOnCancel: false,
          closeOnAction: false,
          onCancel: (cx) => this.saveThen("alert-cancel", id, cx),
          onAction: (cx) => this.saveThen("alert-action", id, cx),
        });
      case "sheet": {
        const rows = ["Profile", "Account", "Appearance", "Notifications", "Billing"].map((r) =>
          h_flex().h(36).px(16).items_center().rounded_md()
            .hover((s) => s.bg(t().accent))
            .on_click((_e, cx) => this.saveThen("sheet-footer-close", id, cx))
            .child(div().text_sm().text_color(t().foreground).child(r)));
        return Sheet({
          side: this.sheetSide,
          size: this.sheetSize,
          title: "Sheet " + this.sheetSide,
          description: "An edge panel with a scrim; the ✕, the scrim and Escape all close it.",
          overlay: id,
          onClose: this.dismissed(),
          children: [v_flex().px(8).gap(4).children(rows)],
          footer: [Button({ id: "sheet-apply", label: "Apply changes" }).on_click((_e, cx) => this.saveThen("sheet-footer-close", id, cx))],
        });
      }
      case "drawer": {
        const rows = ["Item one", "Item two", "Item three"].map((r) =>
          h_flex().h(36).px(16).items_center().rounded_md()
            .hover((s) => s.bg(t().accent))
            .on_click((_e, cx) => this.saveThen("drawer-footer-close", id, cx))
            .child(div().text_sm().text_color(t().foreground).child(r)));
        return Drawer({
          size: this.drawerSize,
          title: "Drawer",
          description: "A bottom sheet with a drag handle (visual only).",
          overlay: id,
          onClose: this.dismissed(),
          children: [v_flex().px(8).gap(4).children(rows)],
          footer: [Button({ id: "drawer-submit", label: "Submit" }).on_click((_e, cx) => this.saveThen("drawer-footer-close", id, cx))],
        });
      }
      default:
        return this.page();
    }
  }

  render() {
    return v_flex()
      .id("overlays-root")
      .w_full()
      .h_full()
      .track_focus(this.handle)
      // Key events dispatch to the focused element and bubble up: the root
      // carries the focus handle, so Escape is handled here (the panels also
      // register it, for mods that focus the panel itself).
      .when(this.role !== "main", (el) =>
        el.on_key_down(overlayEscape({ overlay: this.overlayId, onClose: this.dismissed() })))
      .child(this.panel());
  }
}
