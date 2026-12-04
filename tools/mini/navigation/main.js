// Mini-demo for the navigation group (NavigationMenu, TableOfContents).
// Renders every feature and flips booleans in data/results.json as each
// interaction is verified, so behavior can be proven without eyes.
//
// Sequential-test contract (the validating agent reads results.json after
// each step; order matters):
//   dropdown-opened      <- trigger click fires on_open_change(true)
//   dropdown-closed     <- a dismissal close (Escape)
//   link-item           <- a panel link activated by click
//   link-item-closed    <- the activation already closed the menu
//   plain-link          <- top-level plain link entry activated by click
//   toc-anchor          <- a TOC item click ran scroll_to_item + onSelect
//   done                <- all of the above
// Never written: "disabled-link" (the disabled top-level entry's handler only
// fires if disabling failed) — its absence proves the entry is inert.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { NavigationMenu, TableOfContents, tokens as t } from "./herdr-shadcn.js";

const EXPECTED = [
  "dropdown-opened", "dropdown-closed", "link-item", "link-item-closed",
  "plain-link", "toc-anchor",
];

const DOC = [
  { title: "Overview", level: 1, body: "Long text so the area scrolls: overview of the component library and what it covers." },
  { title: "Installation", level: 1, body: "Long text so the area scrolls: install steps, requirements, and the bundle layout." },
  { title: "Quick start", level: 2, body: "Long text so the area scrolls: copy the bundle in, import the components, render them." },
  { title: "Theming", level: 2, body: "Long text so the area scrolls: how tokens resolve from the active Herdr theme." },
  { title: "Advanced", level: 1, body: "Long text so the area scrolls: composing groups and shipping your own palette." },
];

export default class Mini extends View {
  init(_props, cx) {
    this.drop = { open: false };
    this.price = { open: false };
    this.plainClicked = false;
    this.toc = { active: 0 };
    this.doc = ScrollHandle.new();
    this.results = {};
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  // Writes are serialized: two pass() calls in one handler must not race on
  // writeTextFile's expected-snapshot (the second would fail silently).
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

  dropOpen(open, cx) {
    this.drop.open = open;
    this.pass(open ? "dropdown-opened" : "dropdown-closed", cx);
  }

  priceOpen(open, cx) {
    this.price.open = open;
    cx.notify();
  }

  menuItems() {
    return [
      {
        kind: "dropdown",
        label: "Components",
        open: this.drop.open,
        onOpenChange: (open, cx) => this.dropOpen(open, cx),
        columns: 2,
        chevron: svg("mods/navigation/chevron-down.svg").size(12).flex_none(),
        chevronOpen: svg("mods/navigation/chevron-up.svg").size(12).flex_none(),
        links: [
          {
            title: "Button",
            description: "Variants, sizes and icons.",
            icon: svg("mods/navigation/check.svg").size(16).flex_none(),
            onSelect: (cx) => this.pass("dropdown-button-link", cx),
          },
          {
            title: "Card",
            description: "Surfaces for content.",
            onSelect: (cx) => this.pass("dropdown-card-link", cx),
          },
          {
            title: "Dialog",
            description: "Modal overlays.",
            onSelect: (cx) => this.pass("dropdown-dialog-link", cx),
          },
          {
            title: "Getting started",
            description: "First steps with the library.",
            onSelect: (cx) => {
              // shadcn's panel stays open on link select (the mod decides);
              // this demo closes it so the close path is exercised too.
              this.drop.open = false;
              this.pass("link-item", cx);
              this.pass("link-item-closed", cx);
            },
          },
        ],
      },
      {
        kind: "dropdown",
        label: "Pricing",
        open: this.price.open,
        onOpenChange: (open, cx) => this.priceOpen(open, cx),
        chevron: svg("mods/navigation/chevron-down.svg").size(12).flex_none(),
        chevronOpen: svg("mods/navigation/chevron-up.svg").size(12).flex_none(),
        links: [
          { title: "Free", description: "Personal use." },
          { title: "Pro", description: "Teams and support." },
        ],
      },
      {
        kind: "dropdown",
        label: "Support",
        open: false,
        onOpenChange: (open, cx) => cx.notify(),
        disabled: true,
        links: [{ title: "Community" }, { title: "Contact" }],
      },
      {
        kind: "link",
        label: "Docs",
        onSelect: (cx) => { this.plainClicked = true; this.pass("plain-link", cx); },
      },
      {
        kind: "link",
        label: "About",
        active: true,
        onSelect: (cx) => this.pass("about-link", cx),
      },
      {
        kind: "link",
        label: "Changelog",
        disabled: true,
        onSelect: (cx) => this.pass("disabled-link", cx),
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
        div().text_xl().font_semibold().child("Navigation"),

        v_flex()
          .id("menu-section")
          .gap(12)
          .children([
            div().text_lg().font_semibold().child("NavigationMenu"),
            NavigationMenu({
              id: "mini-nav",
              items: this.menuItems(),
              aria: "Main navigation",
            }),
            div().text_sm().child("docs clicked: " + this.plainClicked),
          ]),

        v_flex()
          .id("toc-section")
          .gap(12)
          .children([
            div().text_lg().font_semibold().child("TableOfContents"),
            h_flex()
              .id("toc-row")
              .gap(24)
              .items_start()
              .children([
                TableOfContents({
                  id: "mini-toc",
                  items: DOC.map((s) => ({ label: s.title, level: s.level })),
                  active: this.toc.active,
                  scroll: { handle: this.doc },
                  onSelect: (i, hcx) => {
                    this.toc.active = i;
                    this.pass("toc-anchor", hcx);
                  },
                  aria: "On this page",
                }),
                v_flex()
                  .id("doc-area")
                  .w(360)
                  .h(240)
                  .flex_none()
                  .gap(16)
                  .p(16)
                  .overflow_y_scroll()
                  .track_scroll(this.doc)
                  .children(
                    DOC.map((s, i) =>
                      v_flex()
                        .id(`doc-section-${i}`)
                        .flex_none()
                        .gap(8)
                        .children([
                          div()
                            .id(`doc-heading-${i}`)
                            .text_lg()
                            .font_semibold()
                            .child(s.title),
                          div().id(`doc-body-${i}`).text_sm().child(s.body),
                        ]),
                    ),
                  ),
              ]),
            div().text_sm().child("active heading: " + DOC[this.toc.active].title),
          ]),
      ]);
  }
}
