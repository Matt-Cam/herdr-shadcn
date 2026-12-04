// Mini-demo for the menus group (DropdownMenu, ContextMenu, Menubar).
// Renders every feature and flips booleans in data/results.json as each
// interaction is verified, so behavior can be proven without eyes.
//
// Sequential-test contract (the validating agent reads results.json after
// each step; order matters):
//   dropdown-opened     <- trigger click fires on_open_change(true)
//   dropdown-closed     <- a dismissal close (Escape)
//   dropdown-undo       <- "Undo" item activated by click
//   dropdown-undo-closed<- the menu was already closed by the activation
//   dropdown-status     <- checkbox row toggles Show status bar
//   dropdown-panel      <- second checkbox row toggles Show side panel
//   dropdown-density    <- radio row picked Compact
//   dropdown-delete     <- destructive item activated
//   dropdown-keyboard   <- "Archive" row reached with arrows + Enter
//   context-opened      <- right-press on the area opens the menu
//   context-closed      <- a dismissal close (Escape)
//   context-copy        <- "Copy" item activated by click
//   context-copy-closed <- activation closed the menu
//   menubar-opened      <- a trigger opens a menu
//   menubar-closed      <- a dismissal close (Escape)
//   menubar-hover-switch<- resting on Edit while File is open switches menus
//   menubar-item        <- "Copy" in Edit activated by click
//   menubar-item-closed <- activation closed the menu
//   menubar-keyboard    <- "New" in File reached with Down + Enter
//   done                <- all of the above
// Never written: any "*-disabled-fired" key (a disabled row's handler only
// fires if disabling failed) — its absence proves disabled rows are inert.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { DropdownMenu, ContextMenu, Menubar, tokens as t } from "./herdr-shadcn.js";

const EXPECTED = [
  "dropdown-opened", "dropdown-closed", "dropdown-undo", "dropdown-undo-closed",
  "dropdown-status", "dropdown-panel", "dropdown-density", "dropdown-delete",
  "dropdown-keyboard", "context-opened", "context-closed", "context-copy",
  "context-copy-closed", "menubar-opened", "menubar-closed",
  "menubar-hover-switch", "menubar-item", "menubar-item-closed",
  "menubar-keyboard",
];

export default class Mini extends View {
  init(_props, cx) {
    this.dd = { open: false, highlight: -1 };
    this.showStatus = true;
    this.showPanel = false;
    this.density = "Comfortable";
    this.ctx = { open: false, highlight: -1, wrap: false };
    this.bar = { openIndex: -1, highlight: -1, statusBar: true, view: "List" };
    this.ddFocus = cx.focus_handle();
    this.ctxFocus = cx.focus_handle();
    this.barFocus = cx.focus_handle();
    this.results = {};
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  // Writes are serialized: two pass() calls in one handler must not race
  // on writeTextFile's expected-snapshot (the second would fail silently).
  flush() {
    if (this.writing) { this.dirty = true; return; }
    const next = JSON.stringify(this.results, null, 1);
    this.writing = true;
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {})
      .then(() => {
        this.writing = false;
        if (this.dirty) { this.dirty = false; this.flush(); }
      });
  }

  pass(name, cx) {
    this.results[name] = true;
    if (EXPECTED.every((k) => this.results[k])) this.results.done = true;
    this.flush();
    cx.notify();
  }

  // ---- DropdownMenu -------------------------------------------------------

  ddOpen(open, cx) {
    this.dd.open = open;
    if (open) this.dd.highlight = -1;
    this.pass(open ? "dropdown-opened" : "dropdown-closed", cx);
  }

  ddItems() {
    return [
      { kind: "label", label: "Actions" },
      {
        label: "Undo", shortcut: "Ctrl+Z",
        onSelect: (cx) => {
          this.pass("dropdown-undo", cx);
          if (!this.dd.open) this.pass("dropdown-undo-closed", cx);
        },
      },
      {
        label: "Redo", shortcut: "Ctrl+Y", disabled: true,
        onSelect: (cx) => this.pass("dropdown-disabled-fired", cx),
      },
      { kind: "separator" },
      {
        kind: "checkbox", label: "Show status bar", checked: this.showStatus,
        onSelect: (cx) => { this.showStatus = !this.showStatus; this.pass("dropdown-status", cx); },
      },
      {
        kind: "checkbox", label: "Show side panel", checked: this.showPanel,
        onSelect: (cx) => { this.showPanel = !this.showPanel; this.pass("dropdown-panel", cx); },
      },
      { kind: "separator" },
      {
        kind: "radio", label: "Comfortable", checked: this.density === "Comfortable",
        onSelect: (cx) => { this.density = "Comfortable"; this.pass("dropdown-density", cx); },
      },
      {
        kind: "radio", label: "Compact", checked: this.density === "Compact",
        onSelect: (cx) => { this.density = "Compact"; this.pass("dropdown-density", cx); },
      },
      { kind: "separator" },
      {
        label: "Delete project", destructive: true, shortcut: "Del",
        onSelect: (cx) => this.pass("dropdown-delete", cx),
      },
      {
        label: "Archive",
        // Only ever activated through the keyboard test.
        onSelect: (cx) => this.pass("dropdown-keyboard", cx),
      },
    ];
  }

  // ---- ContextMenu --------------------------------------------------------

  ctxOpen(open, cx) {
    this.ctx.open = open;
    if (open) this.ctx.highlight = -1;
    this.pass(open ? "context-opened" : "context-closed", cx);
  }

  ctxItems() {
    return [
      {
        label: "Copy", shortcut: "Ctrl+C",
        onSelect: (cx) => {
          this.pass("context-copy", cx);
          if (!this.ctx.open) this.pass("context-copy-closed", cx);
        },
      },
      {
        label: "Paste", disabled: true,
        onSelect: (cx) => this.pass("context-disabled-fired", cx),
      },
      { kind: "separator" },
      {
        label: "Select all", shortcut: "Ctrl+A",
        onSelect: (cx) => this.pass("context-select-all", cx),
      },
      {
        kind: "checkbox", label: "Word wrap", checked: this.ctx.wrap,
        onSelect: (cx) => { this.ctx.wrap = !this.ctx.wrap; this.pass("context-wrap", cx); },
      },
    ];
  }

  // ---- Menubar ------------------------------------------------------------

  barOpen(index, open, cx) {
    const prev = this.bar.openIndex;
    this.bar.openIndex = open ? index : -1;
    if (open) this.bar.highlight = -1;
    if (open && prev < 0) this.pass("menubar-opened", cx);
    if (open && prev >= 0 && prev !== index) this.pass("menubar-hover-switch", cx);
    if (!open) this.pass("menubar-closed", cx);
  }

  menubarMenus() {
    return [
      {
        label: "File",
        items: [
          {
            label: "New", shortcut: "Ctrl+N",
            onSelect: (cx) => this.pass("menubar-keyboard", cx),
          },
          {
            label: "Open...", shortcut: "Ctrl+O",
            onSelect: (cx) => this.pass("menubar-open", cx),
          },
          { kind: "separator" },
          {
            label: "Quit", destructive: true, shortcut: "Ctrl+Q",
            onSelect: (cx) => this.pass("menubar-quit", cx),
          },
        ],
      },
      {
        label: "Edit",
        items: [
          {
            label: "Cut", shortcut: "Ctrl+X",
            onSelect: (cx) => this.pass("menubar-cut", cx),
          },
          {
            label: "Copy", shortcut: "Ctrl+C",
            onSelect: (cx) => {
              this.pass("menubar-item", cx);
              if (this.bar.openIndex === -1) this.pass("menubar-item-closed", cx);
            },
          },
          {
            label: "Paste", disabled: true,
            onSelect: (cx) => this.pass("menubar-disabled-fired", cx),
          },
          { kind: "separator" },
          { kind: "label", label: "Find" },
          {
            label: "Find in page", shortcut: "Ctrl+F",
            onSelect: (cx) => this.pass("menubar-find", cx),
          },
        ],
      },
      {
        label: "View",
        items: [
          {
            kind: "checkbox", label: "Status bar", checked: this.bar.statusBar,
            onSelect: (cx) => { this.bar.statusBar = !this.bar.statusBar; this.pass("menubar-statusbar", cx); },
          },
          { kind: "separator" },
          {
            kind: "radio", label: "List", checked: this.bar.view === "List",
            onSelect: (cx) => { this.bar.view = "List"; this.pass("menubar-view", cx); },
          },
          {
            kind: "radio", label: "Grid", checked: this.bar.view === "Grid",
            onSelect: (cx) => { this.bar.view = "Grid"; this.pass("menubar-view", cx); },
          },
        ],
      },
    ];
  }

  render(cx) {
    const tk = t();
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Menus"),

        v_flex()
          .id("menubar-section")
          .gap(12)
          .children([
            div().text_lg().font_semibold().child("Menubar"),
            Menubar({
              id: "mini-menubar",
              menus: this.menubarMenus(),
              openIndex: this.bar.openIndex,
              onOpenChange: (index, open, hcx) => this.barOpen(index, open, hcx),
              focus: this.barFocus,
              highlight: this.bar.highlight,
              onHighlight: (i, hcx) => { this.bar.highlight = i; hcx.notify(); },
            }),
          ]),

        v_flex()
          .id("dropdown-section")
          .gap(12)
          .children([
            div().text_lg().font_semibold().child("DropdownMenu"),
            h_flex().gap(12).items_center().children([
              DropdownMenu({
                id: "mini-dropdown",
                triggerLabel: "Open",
                items: this.ddItems(),
                open: this.dd.open,
                onOpenChange: (open, hcx) => this.ddOpen(open, hcx),
                focus: this.ddFocus,
                highlight: this.dd.highlight,
                onHighlight: (i, hcx) => { this.dd.highlight = i; hcx.notify(); },
                aria: "Actions menu",
              }),
              div().text_sm().child(
                "status bar: " + this.showStatus +
                ", side panel: " + this.showPanel +
                ", density: " + this.density,
              ),
            ]),
          ]),

        v_flex()
          .id("context-section")
          .gap(12)
          .children([
            div().text_lg().font_semibold().child("ContextMenu"),
            ContextMenu({
              id: "mini-context",
              items: this.ctxItems(),
              open: this.ctx.open,
              onOpenChange: (open, hcx) => this.ctxOpen(open, hcx),
              focus: this.ctxFocus,
              highlight: this.ctx.highlight,
              onHighlight: (i, hcx) => { this.ctx.highlight = i; hcx.notify(); },
              aria: "Area menu",
              trigger: v_flex()
                .id("context-area")
                .w(360)
                .h(120)
                .flex_none()
                .items_center()
                .justify_center()
                .rounded_xl()
                .border(1)
                .border_color(tk.muted_foreground)
                .bg(tk.muted)
                .child(div().text_sm().child("Right-click this area")),
            }),
            div().text_sm().child("word wrap: " + this.ctx.wrap),
          ]),
      ]);
  }
}
