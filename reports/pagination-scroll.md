# herdr-shadcn — pagination-scroll group report

Group: **pagination-scroll** — src/pagination-scroll.ts, tools/mini/pagination-scroll/,
reports/pagination-scroll.md. All colors via `tokens()` at render time; no hardcoded
colors. shadcn source of truth (fetched):
`registry/new-york-v4/ui/pagination.tsx` (nav mx-auto flex w-full justify-center;
content gap-1; link = ghost/outline-when-active at icon size h-9 w-9; Previous/Next =
ghost px-2.5 chevron + label; ellipsis = size-9 flex center aria-hidden) and
`registry/new-york-v4/ui/scroll-area.tsx` (relative root; viewport size-full; vertical
w-2.5 / horizontal h-2.5 bars along the edges; radix default visibility = "hover").

Validation vehicle: `tools/mini/pagination-scroll/` (mini-mod, lane 5, home
`/tmp/hs-val-pagination-scroll`, Xvfb :105). `herdr-app check` → **check passed**
with the final bundle (run after the last source edit; the mini mod also carries
chevron-left.svg / chevron-right.svg). Evidence abbreviations:
- `check` = `herdr-app check /tmp/hs-val-pagination-scroll/mods/pagination-scroll`
- `shot` = `herdr-app shot` PNG + `tools/px.py` sample/runs/diff
- `ocr` = `tools/px.py ocr` (cropped bands, scales 3–6)
- `xdotool` = mousemove/click/wheel on lane display; outcomes read from
  `$HOME/data/results.json` or pixel/OCR evidence
- final results: `{"pagination-page-click":true,"pagination-next-click":true,
  "pagination-prev-click":true,"pagination-small-click":true,"scrollarea-wheel":true,
  "scrollarea-jump-last":true,"scrollarea-horizontal-jump":true,"done":true}`
- shots kept in /tmp: ps-final-dark.png, f-hover9/f-hover3.png, f-click9/10/prev.png,
  f-page1c.png, f-small3.png, f-vbar.png, f-wheel.png, f-jumplast.png, f-backtop.png,
  f-card7.png, f-c1/c2/c3.png, f-bothbars2.png, f-light2.png, f-dark-final.png

Verified runtime facts this group is built around (all found live):
- The `Pagination` primitive renders nothing — it is the navigation landmark only;
  `pagination_items(page, total, visible)` is legal from render and supplies the
  window (verified: page 7 of 12 → `1 … 5 6 7 8 9 … 12`; page 9 → `1 … 7 8 9 10 11 12`).
- A `Button`'s hover/active/focus styles and its click handler are independent: a
  press that lands can show focus while `on_click` is missing (found by
  accidentally clicking in the gap between buttons — pixel-locate every target,
  don't estimate).
- **`Scrollbar.new(id)` (the both-axes bar) placed `.absolute().inset_0()` eats
  EVERY click in the whole pane** (its hit area escapes its root) — clicks anywhere
  in the mod silently stop working while it is mounted. `Scrollbar.vertical(id)` /
  `Scrollbar.horizontal(id)` in the same placement stay contained. Fixed by mounting
  two single-axis bars with the same name for `orientation: "both"`; both drive the
  same scroller and both thumbs render.
- The scroll-area root MUST be a flex container (`v_flex().relative()`): inside a
  plain `div()` the `size_full()` scroller lays out content-sized, never scrolls,
  and the paired bar logs `Scrollbar("…") drives nothing` persistently (the
  documented d.ts example and extras' Carousel both use a v_flex root).
- The first-frame `Scrollbar("…") drives nothing` warning is benign (fires before
  the first layout pass; the bar demonstrably renders and tracks afterwards — same
  as the extras group found). With a flex root it appears exactly once per view load.
- Wheel events propagate to every scrollable ancestor: a notch over an inner
  ScrollArea scrolls the inner area AND the outer page. `xdotool click 4/5` =
  wheel up/down; `click 6` = wheel LEFT; `click 7` = wheel RIGHT.
- The mini mod's pane is not the full window (view column ≈ x285–1254 in a
  1280-wide window); map interaction coordinates from the shot, not the window.

---

## Pagination (composed `shadPagination`) — passed

Public API: `{ id: string; page: number (1-based, controlled — the mod owns it);
total_pages: number; visible_pages?: number (default 7, base clamps to ≥5);
on_page_change?: (page, cx) => void; show_labels?: boolean (default true —
"Previous"/"Next" text beside the chevrons); icon_prev?/icon_next?: Element
(chevron svgs, default "‹"/"›" text glyphs); aria?: string (default
"Pagination") }`.

| Feature | Verified |
|---|---|
| Navigation landmark + announced label | code path (`accessibility_label`); `check` passes |
| nav w-full centered, content gap-1 (shadcn row) | `shot`/`ocr`: row centered, 36px buttons 4px apart (border boxes 36px at e.g. x664-699) |
| Windowed page links from `pagination_items` | `ocr`: page 7/12 → "< Previous 1 . 5 6 7 8 9 . 12 > Next"; page 9 → "1 . 7 8 9 10 11 12" |
| Inactive link = ghost (transparent, text foreground) | `shot` f-dark-final: ghost "3" button bg #09090b (background) until hover |
| Active link = outline variant (bg background, border input) + selected state | `px` runs: active box 36px with #27272a borders dark (x664-699) / #e4e4e7 borders light, interior #ffffff; moves with the current page (box followed page 7→9→10) |
| Hover ghost → bg accent | `xdotool mousemove` + `px`: "9" and "3" buttons paint #27272a (dark accent) across the button; neighbors stay background; `px.py diff` = only that button band changed |
| Focus ring | `px` runs: clicked page shows #d4d4d8 (ring) 1px border (d4d4d8 pixels at box edges) |
| Page click callback (controlled) | `xdotool click` on "9" → results `pagination-page-click:true`, caption "current page: 9" (`ocr`) |
| Previous / Next move one page | results `pagination-next-click` / `pagination-prev-click` true; captions 10 then 9 (`ocr`); active outline followed |
| Previous/Next disabled at the ends (dimmed AND blocks press) | page 1: prev glyph max brightness 388 vs 720 enabled (≈50% opacity) dark; light 132,132,133 vs #18181b; pointer over it → no hover bg; click → page stays 1, no new result. Small row at page 3/3: ">" glyph 339 vs 605 enabled |
| Chevron svg icons | shipped chevron-left/right.svg in the mini mod, `svg("mods/pagination-scroll/chevron-left.svg").size(16)` — visible in shots (bright 16px glyph cluster left of "Previous") |
| Chevron glyph fallback (no icon supplied) | "‹"/"›" glyphs render (bright 7px glyphs at row ends in the label-less 3-page Pagination, `px` clusters) |
| show_labels: false (icon-only siblings) | 3-page instance renders "‹ 1 2 3 ›" — 5 boxes 36px apart (`px` cluster scan) |
| Ellipsis renders muted, inert | `ocr`: "." entries read at the gap positions; `px`: glyph ~#71717a-class brightness, inside a 36px box, no button border/hover (clicking the ellipsis box does nothing — found live) |
| Dark colors | bg #09090b, accent #27272a, borders #27272a, text #fafafa, ring #d4d4d8 (`px` samples) |
| Light colors | f-light2.png: active box #ffffff + #e4e4e7 border, ghost text #18181b, disabled glyph (132,132,133) |

Note: shadcn's ellipsis is `aria-hidden` and inert; base's `PaginationEntry.ellipsis`
names the inclusive page range it stands for (usable as a jump-to control). This port
keeps it inert per shadcn; a mod wanting jump-ellipses can compose its own row from
the part helpers below.

## Pagination parts — passed (exercised via the composed nav)

- `shadPaginationLink({ id; label?; children?; active?; disabled?; aria?; px?;
  on_click?: (cx) => void })` — one page link (ghost / outline+selected when
  active). Exercised: every page button in both demo paginations (clicks, hover,
  active styling).
- `shadPaginationPrevious` / `shadPaginationNext` (`{ id; page; total_pages;
  on_page_change?: (page, cx) => void; label?: boolean (default true); icon?:
  Element }`) — sibling buttons with chevron + optional label, disabled at the
  ends. Exercised: next/prev clicks, disabled-end dimming/blocking, svgs and glyph
  fallback, labels on/off.
- `shadPaginationEllipsis({ id?; icon?: Element })` — the muted 36px "…".
  Exercised: rendered in both long windows (dark + light).
- `shadPaginationSibling` — the shared sibling factory both of the above wrap.

Runtime note: shadcn's PaginationContent/PaginationItem are a `<ul>/<li>` layout
pair; here the row layout (flex row, gap-1, centered) lives on the Pagination root
itself and each link is its own item, so those two wrappers do not exist.

## ScrollArea (`shadScrollArea`) — passed

Public API: `{ id: string (pairs scroller + Scrollbar by name; one name per area);
children: Element | Element[] (mounted DIRECTLY on the scroller — scroll_to_item
and the ScrollHandle address zero-based direct children, so no wrapper element);
orientation?: "vertical" | "horizontal" | "both" (default vertical); height?:
number (definite outer height; omitted → flex_1().min_h(0) — one or the other is
needed for a non-zero layout); width?: number (omitted → w_full);
scrollbar_mode?: "scrolling" | "hover" | "always" (default "hover", radix's
default); handle?: ScrollHandle (created in init, attached via track_scroll);
on_scroll_wheel?: (event, cx) => void; aria?: string }`.

| Feature | Verified |
|---|---|
| Vertical overflow scroll via wheel | `xdotool click 5` ×4 over a 200px box with 12×36px rows → rows 1-6 advance to 5-10 (`ocr` f-wheel.png) |
| Vertical scrollbar renders + tracks (hover mode shows during scroll) | shot taken mid-notch f-vbar.png: 6px bar at the box's right edge, thumb 93px ≈ 200/432 ratio, at the top before scrolling; absent again at rest (`px` column scans) |
| `on_scroll_wheel` | results `scrollarea-wheel:true` (handler fires with |delta.y|>0) |
| ScrollHandle + track_scroll + scroll_to_item down | "Jump to last row" button → `handle.scroll_to_item(11)` → rows 8-12 visible (`ocr` f-jumplast.png), results `scrollarea-jump-last:true` |
| scroll_to_item up | "Back to top" → rows 1-6 visible again (`ocr` f-backtop.png) |
| Horizontal overflow scroll | 8×150px cards in a 1248px box: `xdotool click 7` (wheel right) ×4 → cards advance 1-7 → 3-8 (`ocr` f-h0/f-h1/f-h2.png); wheel-left (click 6) reverses |
| Horizontal always-mode bar renders | `px` on the horizontal box: 6px bar along the bottom edge spanning the box (theme-colored track; cards' 150px borders counted alongside) |
| scroll_to_item horizontal | "Scroll to card 7" → `handle.scroll_to_item(7)` → cards 3-8 visible, Card 7 on screen (`ocr` f-card7.png), results `scrollarea-horizontal-jump:true` |
| Both axes: vertical wheel | wheel-down inside the 360×200 box with 600px-wide rows → rows 1-4 advance to 5-8 (`ocr` f-c1.png) |
| Both axes: horizontal wheel | wheel-right ×6 → row text shifts, clipped tail "‘or more" visible (`ocr` f-c3.png) |
| Both axes: two bars render + track | shot mid-scroll f-bothbars2.png: vertical bar 6px at the right edge (thumb near the end position) AND horizontal bar along the bottom edge (`px` scans) |
| Dark colors | bar/theme colors from the runtime theme; box background #09090b, row borders #27272a (`px`) |
| Light colors | row borders #e4e4e7, text #18181b (f-light2.png `px` scans: 36px-spaced #e4e4e7 runs x285-1254) |
| a11y name on the scroller | code path (`aria` → `accessibility_label`); `check` passes |

### Skipped / out of scope (with reasons)
- **Ellipsis as a jump control**: shadcn's PaginationEllipsis is aria-hidden and
  inert; kept inert (see note above). Needed API for more: none — it is a
  deliberate shadcn-fidelity choice; compose a custom row from the part helpers if
  wanted.
- **Keyboard navigation of page links / scrolling**: `tab_index` is honoured by
  Button, but synthesising Tab/Arrow typing through the lane display was not part
  of this loop (pointer-only per the brief's xdotool toolset). Focus styling IS
  verified (ring on the focused page button).
- **Drag-to-scroll / dragging the thumb**: no verified pointer-drag path from
  xdotool (same finding as the extras group). Wheel + `scroll_to_item` are the
  verified means of motion.
- **Scrollbar "hover" mode showing on pointer rest**: in this runtime the bar
  appears during scroll activity and fades at rest — pointer rest alone (verified:
  a hover-only shot showed no bar) does not show it. This is the runtime's
  definition of the mode, not shadcn's radix "show on hover" — documented, not
  worked around. "always" renders persistently (verified).
- **`scroll_size` / `viewport_from_layout` bar options**: not needed for plain
  scroll areas; they exist for list-window/table use cases outside this group.

### tokens.ts / index.ts needs for the coordinator
- tokens.ts: **none** — every color used (foreground, background, input, accent,
  accent_foreground, muted_foreground, ring) exists.
- index.ts: export `shadPagination, shadPaginationLink, shadPaginationPrevious,
  shadPaginationNext, shadPaginationSibling, shadPaginationEllipsis,
  shadScrollArea` (types: `PaginationOptions, PaginationLinkOptions,
  PaginationSiblingOptions, PaginationEllipsisOptions, PaginationDirection,
  ScrollAreaOptions, ScrollAreaOrientation`), plus the `tokens`/`with_alpha`
  re-export if not already exported.

---

## Mini-demo & artifacts
- `tools/mini/pagination-scroll/` = mod.json + main.js + herdr-shadcn.js (esbuild
  bundle of src/pagination-scroll.ts, per the brief's command) + chevron-left.svg
  + chevron-right.svg. Rebuild: the brief's esbuild command, then copy to the lane
  home and open a fresh tab (hot reload needs a new `tab.new`, not just a copy —
  observed live).
- Final interaction state in `/tmp/hs-val-pagination-scroll/data/results.json`:
  all 7 tests true + `done: true`.
- Lane 5 stopped and released; `/tmp/hs-val-pagination-scroll` left in place.
