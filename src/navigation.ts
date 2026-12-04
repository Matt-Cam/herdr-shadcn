// herdr-shadcn navigation: shadcn/ui's NavigationMenu (honest subset) and
// TableOfContents on the runtime's real primitives.
//
// NavigationMenu is a horizontal bar of top-level entries: plain links or
// trigger+popover panels, exactly the parts the runtime can draw honestly.
// A trigger is a gpui-base Popover whose trigger slot holds the styled
// button and whose content slot holds the panel of links (title +
// description, shadcn's NavigationMenuLink); the mod owns the controlled
// open state, the same philosophy as Tabs/DropdownMenu. Active highlighting
// is controlled too (shadcn's `data-[active=true]` on a link) — nothing can
// observe routes in a mod, so the mod passes `active` per link.
//
// TableOfContents is a list of heading links. Clicking an item scrolls the
// linked document child into view through a `ScrollHandle`
// (`scroll_to_item`), which is the runtime's real anchor behavior; the
// highlighted item is controlled (`active`), because no API reports which
// heading is on screen (see the report for the exact gap).
//
// Honest subset, documented: no viewport animation, no orientation option,
// no indicator arrow, no scroll-position active tracking. See
// reports/navigation.md for every skipped feature and the API it would need.

import { div } from "gpui-kit";
import type { Anchor, Color, Context, Element, NativeElement } from "gpui-kit";
import type { ScrollHandle } from "gpui-base";
import { h_flex, v_flex, Popover } from "gpui-base";
import { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// NavigationMenu

/** A link block inside a panel: shadcn's NavigationMenuLink (title + description). */
export interface NavigationMenuLink {
  /** Link heading, shadcn's title. */
  title: string;
  /** Secondary line under the title. */
  description?: string;
  /** Optional 16px icon element shown beside the title. */
  icon?: Element;
  onSelect?: (cx: Context) => void;
}

/** A top-level entry that is a plain link (shadcn's NavigationMenuLink). */
export interface NavigationMenuLinkEntry {
  kind: "link";
  /** Text label; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside)) the label. */
  child?: Element;
  /** Controlled active highlight (shadcn's `data-[active=true]`). */
  active?: boolean;
  disabled?: boolean;
  onSelect?: (cx: Context) => void;
  /** Screen-reader label; defaults to the text label. */
  aria?: string;
}

/** A top-level entry that opens a panel: shadcn's trigger + content. */
export interface NavigationMenuDropdownEntry {
  kind?: "dropdown";
  /** Trigger label. */
  label: string;
  /** Panel links (shadcn's content links). */
  links: NavigationMenuLink[];
  /** Controlled open state of this entry's popover. */
  open: boolean;
  onOpenChange: (open: boolean, cx: Context) => void;
  /** Panel link columns (shadcn's demo grid). Default 2 when more than 3
   *  links, else 1. */
  columns?: number;
  /** 12px chevron element (shadcn's ChevronDown). Single-use: a fresh
   *  element per render pass (the mod builds entries per render anyway). */
  chevron?: Element;
  /** Shown while open instead of `chevron` (the rotated icon shadcn animates). */
  chevronOpen?: Element;
  disabled?: boolean;
  /** Corner of the trigger the panel is pinned to. Default "top_left"
   *  (surface below the trigger, like shadcn's viewport). */
  anchor?: Anchor;
  aria?: string;
}

export type NavigationMenuEntry =
  | NavigationMenuLinkEntry
  | NavigationMenuDropdownEntry;

export interface NavigationMenuOptions {
  /** Component id for the bar element. */
  id: string | number;
  items: NavigationMenuEntry[];
  aria?: string;
}

const TRIGGER_H = 36; // shadcn h-9
const TRIGGER_PX = 16; // px-4

function triggerSurface(
  t: ReturnType<typeof tokens>,
  open: boolean,
  active: boolean,
): { bg: Color; fg: Color } {
  // shadcn: bg-background normally, accent/50 + accent-foreground while open
  // or active, accent on hover.
  return {
    bg: open || active ? with_alpha(t.accent, 0.5) : t.background,
    fg: open || active ? t.accent_foreground : t.foreground,
  };
}

function buildLinkPanelItem(
  id: string,
  link: NavigationMenuLink,
): NativeElement {
  const t = tokens();
  const kids: (Element | string)[] = [];
  if (link.icon) {
    kids.push(
      h_flex().id(`${id}-icon`).w(16).h(16).flex_none().items_center().child(link.icon),
    );
  }
  kids.push(div().id(`${id}-title`).font_medium().child(link.title));
  if (link.description) {
    kids.push(
      div()
        .id(`${id}-desc`)
        .text_sm()
        .text_color(t.muted_foreground)
        .child(link.description),
    );
  }

  // shadcn NavigationMenuLink: flex-col rounded-sm p-2 text-sm, accent
  // background on hover, muted description.
  let item = v_flex()
    .id(id)
    .flex_none()
    .w(208)
    .gap(4)
    .px(8)
    .py(8)
    .rounded_sm()
    .text_sm()
    .role("default_button")
    .accessibility_label(link.title)
    .text_color(t.popover_foreground)
    .children(kids);
  item = item
    .cursor_pointer()
    .hover((s) => s.bg(t.accent));
  if (link.onSelect) {
    item = item.on_click((_e, cx) => link.onSelect!(cx));
  }
  return item;
}

function buildPanel(
  id: string,
  links: NavigationMenuLink[],
  columns: number,
  aria?: string,
): NativeElement {
  const t = tokens();
  const cols: NativeElement[] = [];
  const width = Math.ceil(links.length / columns);
  for (let c = 0; c < columns; c++) {
    const slice = links.slice(c * width, (c + 1) * width);
    if (slice.length === 0) continue;
    cols.push(
      v_flex()
        .id(`${id}-col-${c}`)
        .flex_none()
        .gap(8)
        .children(
          slice.map((l, i) => buildLinkPanelItem(`${id}-link-${c}-${i}`, l)),
        ),
    );
  }
  // shadcn content: rounded-md border bg-popover p-2 shadow, links in a
  // grid of `columns` columns.
  return h_flex()
    .id(`${id}-content`)
    .flex_none()
    .gap(8)
    .p(8)
    .rounded_md()
    .border(1)
    .border_color(t.border)
    .bg(t.popover)
    .text_color(t.popover_foreground)
    .shadow_md()
    .role("menu")
    .accessibility_label(aria ?? "Navigation menu panel")
    .children(cols);
}

export function shadNavigationMenu(opts: NavigationMenuOptions): NativeElement {
  const t = tokens();
  return h_flex()
    .id(String(opts.id))
    .flex_none()
    .items_center()
    .gap(4) // shadcn list gap-1
    .p(4)
    .role("navigation")
    .accessibility_label(opts.aria ?? "Navigation menu")
    .children(
      opts.items.map((entry, i) => {
        const itemId = `${opts.id}-item-${i}`;

        if (entry.kind === "link") {
          // Top-level link: trigger styling without a chevron, active tint
          // controlled by the mod.
          const surf = triggerSurface(t, false, entry.active === true);
          const hoverFg = t.accent_foreground;
          let link = h_flex()
            .id(itemId)
            .flex_none()
            .h(TRIGGER_H)
            .px(TRIGGER_PX)
            .items_center()
            .rounded_md()
            .text_sm()
            .font_medium()
            .role("default_button")
            .accessibility_label(entry.aria ?? entry.label ?? "Navigation link")
            .text_color(surf.fg)
            .bg(surf.bg)
            .child(entry.child ?? entry.label ?? "");
          if (entry.disabled === true) {
            return link.disabled(true).opacity(0.5);
          }
          return link
            .cursor_pointer()
            .hover((s) => s.bg(t.accent).text_color(hoverFg))
            .on_click((_e, cx) => entry.onSelect?.(cx));
        }

        const open = entry.open === true;
        const chevron =
          (open ? entry.chevronOpen ?? entry.chevron : entry.chevron) ?? null;
        const surf = triggerSurface(t, open, false);
        const kids: (Element | string)[] = [entry.label];
        if (chevron) {
          kids.push(
            h_flex().id(`${itemId}-chev`).w(12).h(12).flex_none().child(chevron),
          );
        }
        let trigger = h_flex()
          .id(itemId)
          .flex_none()
          .h(TRIGGER_H)
          .px(TRIGGER_PX)
          .gap(4) // shadcn chevron ml-1
          .items_center()
          .rounded_md()
          .text_sm()
          .font_medium()
          .role("default_button")
          .accessibility_label(entry.aria ?? entry.label)
          .text_color(surf.fg)
          .bg(surf.bg)
          .children(kids);

        const columns =
          entry.columns ?? (entry.links.length > 3 ? 2 : 1);

        if (entry.disabled === true) {
          // A disabled entry gets no Popover at all: the primitive's press
          // is wired onto the trigger element itself, and `.disabled(true)`
          // on it does not stop the popover from opening (verified live).
          return trigger.disabled(true).opacity(0.5);
        }
        trigger = trigger
          .cursor_pointer()
          .hover((s) =>
            open ? s.bg(t.accent) : s.bg(t.accent).text_color(t.accent_foreground),
          );

        return Popover.new(itemId)
          .open(open)
          .on_open_change((o, cx) => entry.onOpenChange(o, cx))
          .anchor(entry.anchor ?? "top_left")
          .trigger(trigger)
          .content(buildPanel(itemId, entry.links, columns, entry.aria));
      }),
    );
}

// ---------------------------------------------------------------------------
// TableOfContents

export interface TableOfContentsItem {
  /** Heading text. */
  label: string;
  /** Heading depth, 1 (no indent) .. 3; shadcn indents deeper levels. */
  level?: 1 | 2 | 3;
}

export interface TableOfContentsScrollLink {
  /** Handle attached to the document area with `track_scroll`. */
  handle: ScrollHandle;
  /** Zero-based DIRECT-child index of each heading in that area. Defaults to the item index. */
  childIndices?: number[];
}

export interface TableOfContentsOptions {
  id: string;
  items: TableOfContentsItem[];
  /** Controlled highlighted item index, -1 for none. */
  active: number;
  /**
   * Anchor scrolling: when given, clicking item i reveals
   * `childIndices[i]` (default i) — a direct child of the scrolling area —
   * through `ScrollHandle.scroll_to_item`.
   */
  scroll?: TableOfContentsScrollLink;
  onSelect?: (index: number, cx: Context) => void;
  aria?: string;
}

export function shadTableOfContents(opts: TableOfContentsOptions): NativeElement {
  const t = tokens();
  return v_flex()
    .id(String(opts.id))
    .flex_none()
    .gap(2)
    .role("doc_toc")
    .accessibility_label(opts.aria ?? "Table of contents")
    .children(
      opts.items.map((item, i) => {
        const active = opts.active === i;
        const indent = (item.level ?? 1) - 1;
        // shadcn toc-link: text-sm muted-foreground, foreground while active,
        // no underline until hover.
        let row = h_flex()
          .id(`${opts.id}-item-${i}`)
          .flex_none()
          .px(8 + indent * 16)
          .py(4)
          .items_center()
          .rounded_sm()
          .text_sm()
          .role("default_button")
          .accessibility_label(item.label)
          .text_color(active ? t.foreground : t.muted_foreground)
          .when(active, (el) => el.font_medium())
          .child(item.label);
        row = row.cursor_pointer().hover((s) => s.text_color(t.foreground));
        return row.on_click((_e, cx) => {
          const child =
            opts.scroll?.childIndices?.[i] ?? i;
          if (opts.scroll) opts.scroll.handle.scroll_to_item(child);
          opts.onSelect?.(i, cx);
        });
      }),
    );
}

// shadcn part names, so mods can import the group bundle directly; the
// coordinator's index.ts re-exports the shad* names the same way.
export {
  shadNavigationMenu as NavigationMenu,
  shadTableOfContents as TableOfContents,
};

// Re-exported so the group bundle carries the tokens with the components,
// like the skeleton's mini-demo import expects.
export { tokens, with_alpha } from "./tokens";
export type { ShadcnTokens } from "./tokens";
