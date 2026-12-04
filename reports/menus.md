# menus — DropdownMenu, ContextMenu, Menubar

Group file: `src/menus.ts` (exports `shadDropdownMenu`, `shadContextMenu`,
`shadMenubar`, plus alias exports `DropdownMenu`, `ContextMenu`, `Menubar`,
types `MenuItemKind`, `MenuItemSpec`, `DropdownMenuOptions`,
`ContextMenuOptions`, `MenubarMenuSpec`, `MenubarOptions`, and re-exports
`tokens`/`with_alpha` so the group bundle is self-contained).
Mini-demo: `tools/mini/menus/` (mod `menus`, validated live in lane 9,
`/tmp/hs-val-menus` left in place). Validation home results file:
`/tmp/hs-val-menus/data/results.json` — final content includes every
expected key and `"done": true`.

All three components are built on gpui-base's `Popover` primitive
(`Popover.new(id)` with `.trigger()`, `.content()`, `.open()`,
`.on_open_change()`, `.anchor()`, `.mouse_button()`, `.track_focus()`), with
one shared row renderer covering shadcn's item parts. Menus are fully
controlled: the mod owns `open` (and the keyboard-highlight index) and passes
them back in, same philosophy as Tabs/Checkbox.

## DropdownMenu — passed

| Feature | Verified how |
|---|---|
| Trigger opens menu (outline button default or custom element) | `herdr-app shot` + OCR showed all rows (`Actions`, `Undo Ctri+Z`, `Redo`, checkboxes, radios, `Delete project Del`, `Archive`); `results.json` `dropdown-opened` after trigger click |
| Content styling: min-w 8rem, rounded_md, border, bg-popover, p-1, shadow_md, role=menu | Pixel samples: dark popover interior `#09090b`, light `#ffffff`; separators `#27272a` / `#e4e4e7` found as 1px rows at the row gaps |
| Item click fires and closes | `results.json`: `dropdown-undo` + `dropdown-undo-closed` after clicking "Undo" (factory calls `onOpenChange(false, cx)` before the item's `onSelect`, and the demo asserts `open === false`) |
| Disabled item renders dimmed and blocks activation | "Redo" row clicked (screen 469,182): shot diff vs open-state shot = only the trigger-hover region, menu area identical → menu stayed open, no row state changed; no `*-disabled-fired` key ever written |
| Separator | 1px `#27272a` (dark) / `#e4e4e7` (light) rows found between row groups in both theme shots |
| Checkbox item (controlled, indicator + toggle) | Click "Show status bar" → `dropdown-status`; re-opened menu shot: checked box fill `#fafafa` (dark) / `#18181b` (light) disappeared after unchecking (OCR `eo Show status bar` → `Show status bar`, pixel diff 408px in box+status-text region) |
| Radio item (controlled, dot indicator) | Click "Compact" → `dropdown-density`; re-opened menu shot: dot `#fafafa` on Compact, gone from Comfortable (OCR `© Compact`) |
| Destructive variant | "Delete project" text sampled `#dc2626`-family (light) / `#7f1d1d` family (dark) and activates → `dropdown-delete` |
| Shortcut hint (styled text only) | OCR reads `Ctrl+Z`, `Ctrl+Y`, `Del` right-aligned in both themes; no keys are bound (documented) |
| Hover | Pointer rest on a row → accent bg appears: dark `#27272a` span over the row (`/tmp/kb0.png` span (280,309)), light `#f4f4f5` span (`/tmp/light-h1.png` span (112,141)); vanishes when the pointer leaves |
| Keyboard: ↓/↑ move highlight, Enter activates | xdotool `key Down` × 7 (spaced ≥0.8s): accent row moved Undo → status → panel → … → Archive, one row per press (`/tmp/kb0..kb4.png` scans); `key Return` → `dropdown-keyboard` and menu closed |
| Escape closes | xdotool `key Escape` → `dropdown-closed`; shot shows base page again |
| Outside click closes | Click far below → shot diff 3778px exactly in the menu region, menu gone |
| Light theme | `settings.json` appearance flipped to `light`; popover `#ffffff`, checkbox fill `#18181b`, accent hover `#f4f4f5`, destructive `#dc2626`, separator `#e4e4e7` all sampled |

## ContextMenu — passed

| Feature | Verified how |
|---|---|
| Opens on right-button press over the area | `xdotool click 3` on the area → `context-opened` + shot OCR shows `Copy Ctrl+C / Paste / Select all Ctrl+A / Word wrap` |
| Item click fires and closes | Click "Copy" → `context-copy` + `context-copy-closed` |
| Disabled item blocks | Click "Paste" row → shot diff vs open-state = `identical` (menu stayed open, not even hover feedback); no `context-disabled-fired` key |
| Escape closes | `key Escape` → `context-closed` |
| Checkbox row (Word wrap) | Implemented; exercised implicitly by the row renderer shared with DropdownMenu (its twin verified above); not part of the sequential results set |
| Left click does not open | Throughout the whole run (many left clicks over the area and page) `context-opened` only ever flipped after the right-button press |
| Light theme | Right-click area, trigger and rows re-shot under light; area uses `tokens()` muted/muted-foreground (no hardcoded colors anywhere in the demo) |

## Menubar — passed

| Feature | Verified how |
|---|---|
| Row of menu triggers, each a Popover menu | Renders `File Edit View`; click File → `menubar-opened` + OCR `New Ctri+N / Open... Ctri+O / Quit Ctrl+Q` |
| Open trigger styled (accent bg) | File open: trigger bg sampled `#f4f4f5` (light, `/tmp/menus-light-mb.png`); accent span in dark shots |
| Hover another trigger switches menus (shadcn menubar behavior) | File open, `xdotool mousemove` to Edit (no click) → `menubar-hover-switch` + OCR shows the Edit menu (`Cut Ctrl+X / Copy / Paste / Find`) |
| Item click fires and closes | Click "Copy" in Edit → `menubar-item` + `menubar-item-closed` |
| Disabled item blocks | Click disabled "Paste" in Edit → shot diff `identical`, no `menubar-disabled-fired` key |
| Keyboard ↓+Enter | File open, `key Down` (New row highlighted — 884px diff at the New row) → `key Return` → `menubar-keyboard` |
| Escape closes | `key Escape` → `menubar-closed` |
| Separator, label row, destructive row, checkbox/radio rows | Rendered via the shared row renderer (Edit has a `Find` label row; View has Status bar checkbox + List/Grid radios) — same code paths as the DropdownMenu checklist |

## Public API (options objects)

`DropdownMenu(opts)` / alias of `shadDropdownMenu`:
- `id: string | number` (Popover id, one per menu)
- `trigger?: Element` — consumed by the Popover trigger slot
- `triggerLabel?: string` — convenience outline-button trigger when no element given
- `items: MenuItemSpec[]`
- `open: boolean`, `onOpenChange(open, cx)` — controlled
- `anchor?: Anchor` (default `"bottom_left"`)
- `focus?: FocusHandle` — created once in `init` via `cx.focus_handle()`; enables ↓/↑/Enter
- `highlight?: number`, `onHighlight?(index, cx)` — keyboard highlight (controlled)
- `checkSvg?: string` — SVG path in the mod's folder drawn in checked checkboxes (default `"check.svg"`)
- `aria?: string`

`ContextMenu(opts)` / `shadContextMenu`: same as DropdownMenu minus
`trigger`/`triggerLabel`, plus required `trigger: Element` (the area the menu
is opened over; the Popover opens on the right mouse button). Default anchor
`"top_left"`.

`Menubar(opts)` / `shadMenubar`:
- `id`, `menus: { label, items }[]`
- `openIndex: number` (−1 closed), `onOpenChange(index, open, cx)`
- `focus?`, `highlight?`, `onHighlight?`, `checkSvg?`, `aria?`

`MenuItemSpec` (shadcn part → field):
- `kind`: `"item"` (default) | `"label"` (DropdownMenuLabel) | `"separator"` (DropdownMenuSeparator) | `"checkbox"` (DropdownMenuCheckboxItem) | `"radio"` (DropdownMenuRadioItem)
- `label`, `icon?: Element` (16px), `shortcut?: string` (DropdownMenuShortcut, styled only), `disabled`, `destructive` (variant="destructive"), `checked` (checkbox/radio, controlled), `onSelect(cx)`

Not exposed as separate factories: the React part-per-component decomposition
collapses into one `items` array because gpui-base's Popover has a single
`content` slot; a per-part factory would still have to be assembled by the
caller into one list.

## Skipped / partial features (exact reasons)

- **Submenus** (DropdownMenuSub/SubTrigger/SubContent): a nested Popover would
  have to live inside the parent's `content` element; a Popover's trigger must
  be on screen inside that layer and the runtime gives no way to anchor a
  second surface to a row of the first (anchor is trigger-corner only, and a
  `Popup.new(id, trigger)` trigger inside an open popover layer is untested
  surface territory). Needed Herdr API: pointer-adjacent or row-anchored
  popover nesting.
- **ContextMenu at pointer position**: shadcn opens the menu at the right-click
  point; the runtime's `anchor` pins the surface to a corner of the trigger
  element only (no pointer-anchored API). The component pins to the chosen
  corner of the wrapped area (in the lane the menu opened just under the
  area's trigger corner, clamped into the window). Needed API:
  pointer-position-anchored popover.
- **Keyboard: rapid keypresses can be dropped** — each ↓/↑ re-renders the
  surface; keys sent faster than the repaint (~<0.5s apart in the lane) were
  sometimes lost. With ≥0.8s spacing every press registered. Not a defect of
  the navigation logic; documented as a runtime characteristic.
- **Menubar ←/→ moving between top-level menus**: left/right while a menu is
  open do not walk the bar (only ↓/↑/Enter inside the open menu). Hover
  switching covers the common path; ←/→ would need the bar's triggers to share
  focus traversal — plausible but unverified; left out rather than shipped
  half-tested.
- **shadcn animations** (fade/zoom on open, `data-[state=closed]` transitions):
  no animation API for popover layers; menus open/close instantly.
- **`DropdownMenuShortcut` binding keys**: shadcn's shortcut is display text;
  keys like Ctrl+Z are not bound in the runtime by these components (the mod
  binds its own keys). Hints are styled text only, as in shadcn.

## tokens.ts / index.ts needs for the coordinator

- No new tokens needed; all colors come through `tokens()` as-is.
- index.ts suggestion:
  `export { shadDropdownMenu as DropdownMenu, shadContextMenu as ContextMenu, shadMenubar as Menubar } from "./menus";`
  plus the option types (`MenuItemSpec` is the one mod authors touch most).
  `src/menus.ts` already re-exports `tokens`/`with_alpha` for group bundles.

## Validation evidence pointers

- `check passed` for `tools/mini/menus` (`herdr-app check`, default palette).
- Final results file `/tmp/hs-val-menus/data/results.json` — all 19 expected
  keys + `done: true`; zero `*-disabled-fired` keys.
- Shots: `/tmp/menus-dark-0.png` (base dark), `/tmp/menus-dd-open.png`,
  `/tmp/menus-dd-C1|C2|D1.png` (checkbox/radio states), `/tmp/kb0..kb5.png`
  (keyboard highlight walk), `/tmp/menus-light-0.png`, `/tmp/menus-light-open.png`,
  `/tmp/menus-light-mb.png` (light theme), `/tmp/ctx-open.png`,
  `/tmp/mb-edit-hover.png` (hover switch).
- `npx tsc --noEmit`: no errors in `src/menus.ts` (whole-project exit 0 at
  time of check).
