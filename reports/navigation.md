# navigation — NavigationMenu, TableOfContents

Group file: `src/navigation.ts` (exports `shadNavigationMenu`,
`shadTableOfContents`, plus alias exports `NavigationMenu`,
`TableOfContents`, types `NavigationMenuLink`, `NavigationMenuLinkEntry`,
`NavigationMenuDropdownEntry`, `NavigationMenuEntry`, `NavigationMenuOptions`,
`TableOfContentsItem`, `TableOfContentsScrollLink`, `TableOfContentsOptions`,
and re-exports `tokens`/`with_alpha` so the group bundle is self-contained).
Mini-demo: `tools/mini/navigation/` (mod `navigation`, validated live in
lanes 7 and 1, `/tmp/hs-val-navigation` left in place; lane released).
Validation home results file: `/tmp/hs-val-navigation/data/results.json` —
final content has every expected key and `"done": true`, with zero
`disabled*` keys.

NavigationMenu is built on gpui-base's `Popover` primitive
(`Popover.new(id)` with `.trigger()`, `.content()`, `.open()`,
`.on_open_change()`, `.anchor()`), the same controlled philosophy as
Tabs/DropdownMenu: the mod owns each dropdown's `open` and every
highlight/active flag. TableOfContents is plain elements plus the runtime's
real anchor scrolling (`ScrollHandle.scroll_to_item`); the active item is
controlled because no API reports which heading is on screen.

## NavigationMenu — passed (honest subset)

| Feature | Verified how |
|---|---|
| Bar of top-level entries renders (dropdown triggers, plain links, active, disabled) | OCR of dark base shot reads `Components v Pricing v Support Docs About Changelog`; light OCR the same (`P Nelli` = OCR noise on `About`) |
| Trigger styling (h 36, px-4, rounded_md, bg-background, text-sm font-medium) | Dark: trigger interior `#09090b`, glyph core `#fafafa`; light: interior `#ffffff`, glyph core `#18181b` (pixel sampling at the trigger row) |
| Chevron on dropdown triggers (shadcn's ChevronDown) | `svg()` glyph pixels found in the trigger's icon slot (14 bright px, window 386-398/209-222); the svg path must be app-home-relative (`mods/navigation/…`) — bare names render nothing |
| Chevron swaps while open (shadcn animates rotate-180) | ASCII pixel map of the chevron slot: closed = V (apex at bottom, y 209-214), open = Λ (apex at top) |
| Trigger hover: accent bg | Pointer rest on Components: `#27272a` accent span across the trigger (`/tmp/nav-dd-hover.png`, runs at trigger row); on plain link Docs: `#27272a` over the link (`/tmp/nav-docs-hover.png`) |
| Open/active trigger tint (shadcn `data-[state=open]` accent/50) | Active `About` entry sampled `#18181a` (accent `#27272a` at 50% over `#09090b`, dark) and `#f9f9fa` (over `#ffffff`, light); open trigger while hovered = full accent `#27272a` |
| Panel opens BELOW the trigger (shadcn viewport position) | Open shot: panel spans window y 240-388 with trigger at 199-235. NOTE: `.anchor("bottom_left")` pins the surface's bottom edge to the trigger's bottom edge — the panel renders ABOVE the trigger (verified empirically before fixing); `"top_left"` is the below-the-trigger position and is the component default |
| Panel surface (rounded_md, border, bg-popover, p-2, shadow_md) | Dark: interior `#09090b`, border `#27272a` along all panel edges (x 302-738, y 240-386); light: interior `#ffffff`, border `#e4e4e7` (x 300-738, y 240-388), shadow pixels `#f4f4f5` around the light panel |
| Link grid (shadcn's columns demo layout) | 2-column `columns: 2` panel: col 1 `Button`/`Card` at window x 314, col 2 `Dialog`/`Getting started` at x 530 (wordpos); `Pricing` entry defaults to 1 column (`Free`/`Pro` stacked, OCR) |
| Panel link: title + description + icon | OCR reads `Button / Variants, sizes and icons. / Card / Surfaces for content. / Dialog / Modal overlays. / Getting started / First steps with the library.`; check.svg icon renders in the Button link (16px slot) |
| Panel link hover: accent bg | Pointer rest on a panel link: `#27272a` span (dark, runs 525-730), `#f4f4f5` (light, runs 525-730) |
| Panel link click fires onSelect | `results.json` `link-item` after clicking "Getting started"; the panel stays open (shadcn/radix parity — the demo then closes it, `link-item-closed` also flipped, final shot identical to base) |
| Controlled open/close | `dropdown-opened` after trigger click; `dropdown-closed` after Escape (shot then pixel-identical to base); outside click closes (Pricing panel closed, shot diff exactly in the panel region, 1661 px at x 416-644/y 194-380) |
| Plain top-level link click | `plain-link` + the demo's `docs clicked:` line flips to `true` (OCR) |
| Disabled plain link: dimmed, no hover, inert | Glyph core 124/242 ≈ half (dark), 146/46 (light); no accent on hover (bg stays `#09090b` through the row); click → shot identical, no `disabled` key ever written |
| Disabled dropdown trigger: dimmed, no hover, inert | Glyph 126 vs 235 (Docs) dark; click → shot identical, no results key. PITFALL found: `.disabled(true)` on the trigger element does NOT stop the Popover primitive from opening on press (verified: panel appeared under a disabled trigger). Fixed by not wrapping a disabled entry in a Popover at all — no popover, nothing to open |
| Light theme | Trigger `#ffffff`, active tint `#f9f9fa`, panel `#ffffff`, border `#e4e4e7`, disabled dimming ~146 vs 46 — all re-sampled after the appearance flip, same live process (colors resolve through `tokens()` per render) |

## TableOfContents — passed (partial: no auto active tracking)

| Feature | Verified how |
|---|---|
| List of heading links with level indentation | OCR: `Overview Installation Quick start Theming Advanced`; Quick start/Theming (level 2) indented 16px vs level-1 rows (wordpos x 317 vs 301) |
| Muted styling (shadcn: text-muted-foreground) | Non-active glyph core `#a1a1aa`-family ≈ 155 (dark), ≈ 125 (light) vs background |
| Controlled active highlight (shadcn: font-medium + foreground) | After clicking Quick start: its glyph core jumps to ≈ 243 (`#fafafa`, dark) / ≈ 30 (`#18181b`, light) while neighbors stay 155/125 |
| Anchor click scrolls the linked document (`scroll_to_item`) | Click "Advanced" → `toc-anchor` + the document area visibly scrolls: OCR before `Overview/Installation/Quick start` at top, after `Quick start/Theming/Advanced` (target revealed). Clicking an already-visible target ("Quick start") leaves the scroll in place — the API's documented "already visible children stay put" behavior, observed as no scroll change |
| Hover: foreground text color | Wired via `.hover(s => s.text_color(foreground))` on every row (same code path as the verified accent-hover rows in the panel links); not separately pixel-shot |

## Public API (options objects)

`NavigationMenu(opts)` / alias of `shadNavigationMenu`:
- `id: string | number` (root bar element id)
- `items: NavigationMenuEntry[]`
- `aria?: string`

`NavigationMenuDropdownEntry` (a top-level trigger + panel):
- `kind?: "dropdown"` (default)
- `label: string`
- `links: NavigationMenuLink[]` — `{ title, description?, icon?: Element (16px), onSelect?(cx) }`
- `open: boolean`, `onOpenChange(open, cx)` — controlled
- `columns?: number` — panel link grid width (default 2 when > 3 links, else 1)
- `chevron?: Element` — 12px icon (single-use: fresh element each render); `chevronOpen?: Element` — shown while open instead (shadcn's rotated chevron)
- `disabled?: boolean`
- `anchor?: Anchor` — default `"top_left"` = panel below the trigger
- `aria?: string`

`NavigationMenuLinkEntry` (a top-level plain link):
- `kind: "link"`
- `label?: string`, `child?: Element`
- `active?: boolean` (controlled active tint)
- `disabled?: boolean`
- `onSelect?(cx)`
- `aria?: string`

`TableOfContents(opts)` / alias of `shadTableOfContents`:
- `id: string`
- `items: { label, level?: 1|2|3 }[]`
- `active: number` (−1 none; controlled — see skipped features)
- `scroll?: { handle: ScrollHandle; childIndices?: number[] }` — when given, clicking item i calls `handle.scroll_to_item(childIndices?.[i] ?? i)`; the handle must be created in `init` and attached to the document area with `.track_scroll(handle)`, and the headings must be DIRECT children of that area
- `onSelect?(index, cx)`
- `aria?: string`

## Skipped / partial features (exact reasons)

- **NavigationMenu viewport** (the shared, animated, width-transitioning
  panel container under the bar): there is no surface that is anchored to the
  *bar* rather than to a trigger — a Popover's content is anchored to its own
  trigger only. Each dropdown therefore has its own per-trigger panel.
  Needed Herdr API: a popover anchored to a container element.
- **Chevron rotation animation** (shadcn rotates the icon 180° over 300ms):
  no transform/rotation animation API for elements. Substituted with an
  `chevronOpen` element swap (verified by pixel maps) — the closest honest
  equivalent; instant, not animated.
- **NavigationMenuOrientation "vertical"**: the root is a horizontal `h_flex`
  (shadcn's own default); a vertical variant would only be the same parts in
  a `v_flex` — left out to keep the tested surface honest.
- **Keyboard navigation inside panels** (arrows/Enter over links): Popover
  `track_focus` + per-row `on_key_down` would be needed; not built here
  (pointer interactions verified). The menus group's report documents the
  same machinery on the same primitive — a candidate follow-up, not shipped
  untested in this group.
- **TableOfContents auto active tracking** (shadcn highlights the heading
  currently on screen): the runtime offers no element-position readback —
  `ScrollPosition.offset()/content_size()/viewport_size()` give the scroll
  extent, but a mod cannot learn where each heading element sits inside the
  scrolled content, so "which heading is visible" cannot be computed.
  Needed Herdr API: an element-offset-in-scroll-container query (or an
  IntersectionObserver equivalent). The active item is controlled by the mod.
- **TableOfContents on_scroll_hook**: shadcn's demo keeps the tree mounted
  and auto-expands; not applicable without the tracking above.
- **shadcn animations** (viewport fade/zoom, indicator arrow slide): no
  animation API for anchored surfaces; panels open instantly, and the
  indicator (the small rotated square under the open item) is not drawn — it
  belongs to the viewport that doesn't exist (see above).

## tokens.ts / index.ts needs for the coordinator

- No new tokens needed; all colors come through `tokens()` as-is.
- index.ts suggestion:
  `export { shadNavigationMenu as NavigationMenu, shadTableOfContents as TableOfContents } from "./navigation";`
  plus the option types (`NavigationMenuEntry` is the union mod authors
  touch most). `src/navigation.ts` already re-exports `tokens`/`with_alpha`
  for group bundles.

## Validation evidence pointers

- `check passed` for `tools/mini/navigation` (`herdr-app check`, default
  palette).
- Final results file `/tmp/hs-val-navigation/data/results.json` — all 6
  expected keys (`dropdown-opened`, `dropdown-closed`, `link-item`,
  `link-item-closed`, `plain-link`, `toc-anchor`) + `done: true`; zero
  `disabled` keys.
- Shots (dark): `/tmp/g0.png` (base), `/tmp/g1.png` (panel open below
  trigger, 2-col grid), `/tmp/g2.png` (after Escape, identical to base),
  `/tmp/g5.png` (disabled Support clicked — 39 px diff = only the demo's
  `docs clicked` text), `/tmp/g7a.png` (TOC Quick start active, scroll stays),
  `/tmp/g7b.png` (Advanced revealed — doc scrolled),
  `/tmp/f-sup-a|b.png` (disabled dropdown click identical),
  `/tmp/nav-dd-hover.png`, `/tmp/nav-docs-hover.png` (hover accent),
  `/tmp/f-toc-re.png`.
- Shots (light): `/tmp/f-light-base.png`, `/tmp/f-light-open.png` (panel
  `#ffffff`/`#e4e4e7`), `/tmp/f-light-link-hover.png` (link hover `#f4f4f5`),
  `/tmp/f-light-toc1.png` (TOC active `#18181b` vs muted `#71717a`).
- `npx tsc --noEmit`: no errors in `src/navigation.ts` (project exit 0).
