# Overlays — Dialog, AlertDialog, Sheet, Drawer

Group file `src/overlays.ts`, mini-demo `tools/mini/overlays/` (mod name
`overlays`). All four components are the CONTENT of herdr overlays:
`openDialog`/`openSheet`/`openDrawer` re-open the mod itself with
`props()` (herdr `openOverlay`), the overlay copy renders the panel, and
closes itself with `closeOverlay(props().overlay)`.

Validation: `herdr-app check` passed (final bundle, main + every overlay
role). Live lane (Xvfb :108, `/tmp/hs-val-overlays`): every interaction
verified by `$HOME_DIR/data/results.json` (11 keys, `"done": true`) and/or
pixel evidence from `tools/px.py` on screenshots, in **both** themes.

Final results.json:

```json
{
 "dialog-footer-close": true, "dialog-x-close": true,
 "alert-cancel": true, "alert-action": true,
 "sheet-footer-close": true, "sheet-x-close": true,
 "sheet-scrim-close": true, "sheet-esc-close": true,
 "drawer-footer-close": true, "drawer-scrim-close": true,
 "drawer-esc-close": true, "done": true
}
```

## Dialog — passed

shadcn `dialog` content: rounded-lg (`rounded_lg`) bordered panel, `p-6`
`gap-4` (`p(24)`/`gap(16)`), header (title `text_lg` semibold + description
`text_sm` muted), right-aligned footer row, close ✕ absolute top-4/right-4
(opacity 70 → 100 + accent bg on hover). Opened via `openDialog` (herdr
dialog kind: centered, dims the window, Esc/click-beside close it — shell
behavior). `frame: "none"`: the factory draws the shadcn chrome itself.

| Feature | Evidence |
|---|---|
| check (structure) | `herdr-app check` → `check passed` (role dialog) |
| renders (dark) | `/tmp/ov-dialog-d4.png`: panel border #27272a x401-878 y317-502, bg #09090b; OCR "Edit profile / Make changes… / Dialog body…" |
| renders (light) | `/tmp/ov-dialog-light.png`: border #e4e4e7 (x400/x879), bg #ffffff |
| dims window | page bg #09090b → #060607 under the open dialog (`px.py sample`) |
| footer button closes | `dialog-footer-close: true` + 241k-px shot diff (dialog+dim removed) |
| ✕ closes | `dialog-x-close: true` + 192k-px diff; ✕ hover verified (749-px diff, opacity 0.7→1) |
| footer hover | `px.py diff` 554 px inside the button bbox; #fafafa → #e2e2e2 (primary/90) |
| Esc closes | shot diff: dialog gone after `xdotool key Escape` (shell-provided; see skips) |
| click beside closes (non-modal) | 247k-px diff, `overlays: []` after clicking outside the panel |
| modal: click beside does NOT close | "Dialog modal test": identical shot + overlay still open after outside click; Esc still closed it |
| both themes | dark shots above + light: bg #ffffff, border #e4e4e7, primary button #18181b |

Public API — `Dialog(opts: DialogOptions)`, plus parts `DialogHeader({title,
description})`, `DialogTitle(text)`, `DialogDescription(text)`,
`DialogFooter(elements[])`, `DialogClose({overlay?, onClose?, id?})`.
`DialogOptions`: `title?, description?, children?: Element[], footer?:
Element[], showClose? (default true), aria?, overlay? (id from
props().overlay), onClose?` (replaces default close).

## AlertDialog — passed

shadcn `alert-dialog` content: Dialog body without ✕ plus a footer with an
outline Cancel and a destructive action button (shadcn "Continue"; demo
"Delete"). Both buttons close the overlay by default; `closeOnAction`/
`closeOnCancel` can keep it open (e.g. to close after async work).

| Feature | Evidence |
|---|---|
| check | `check passed` (role alert) |
| renders + destructive action (dark) | `/tmp/ov-alert-open.png`: destructive button #7f1d1d at x788-854 y434-469 (px find), panel border #27272a |
| renders (light) | `/tmp/ov-alert-light.png`: destructive #dc2626 found (px find), panel bg #ffffff |
| cancel closes | `alert-cancel: true` (outline button click, dialog gone — next open worked) |
| action closes | `alert-action: true` |
| both themes | above |

Public API — `AlertDialog(opts: AlertDialogOptions)`:
`title, description?, children?: Element[], cancelLabel? ("Cancel"),
actionLabel? ("Continue"), destructive? (default true), onAction?,
onCancel?, closeOnAction?/closeOnCancel? (default true), aria?, cancelId?/
actionId?, overlay?, onClose?`.

## Sheet — passed

shadcn `sheet` content: a full-window layer with a scrim (shadcn's literal
`bg-black/50`) and an edge-pinned panel (bg-background, `shadow_lg`, one
border on the edge that meets the screen — border-l for right, …, header
`p-4` `gap-1.5`, footer `mt-auto` `p-4`, ✕ top-right). Opened via
`openSheet` as a herdr `window`-kind overlay (`width: 1, height: 1`,
`frame: "none"`), so the panel spans the full window edge without needing
the window size. Mouse-down propagation is stopped so the window can't be
dragged (shadcn sheets can't); a scrim click and Esc close it.

| Feature | Evidence |
|---|---|
| check | `check passed` (role sheet) |
| right: panel + scrim (dark) | border #27272a full height at x896; scrim dims page #fafafa→#7d7d7d and #09090b→#040405; panel bg #09090b |
| left / top / bottom (dark) | border at x383 (left, w384), y259 (top, 260 thick), y560 (bottom = 820-260); each closed via Esc |
| right (light) | `/tmp/ov-sheet-light.png`: panel #ffffff, border #e4e4e7, scrim #ffffff→#7f7f7f |
| scrim click closes | `sheet-scrim-close: true` + sheet gone (shot diff) |
| ✕ closes | sheet closed by ✕ click (192k-px diff; position inside the ✕ bbox only) — same `sheet-x-close` key as scrim (see results) |
| content click closes | `sheet-footer-close: true` (row click; 192k-px diff) |
| Esc closes | `sheet-esc-close: true` (window kind: our handler, focused via `cx.timer.after` + `track_focus`) |
| footer button | same shadButton+on_click path as the Dialog footer (verified there); the lane's app toast covered this button's spot during the live run |

Public API — `Sheet(opts: SheetOptions)`, parts `SheetHeader`,
`SheetTitle`, `SheetDescription`, `SheetFooter`.
`SheetOptions`: `side? ("left"|"right"|"top"|"bottom", default right),
size? (thickness px, default 384), title?, description?, children?,
footer?, showClose? (default true), scrim? (default true), aria?, overlay?,
onClose?`.

## Drawer — passed (partial: no drag-to-dismiss)

shadcn `drawer` (vaul) content: bottom sheet across the full width,
`rounded-t-lg` + top border, drag handle (w-100 h-8 rounded-full muted,
`mx_auto` centered — visual only), centered header, `mt-auto` footer.
Opened via `openDrawer` (same full-window window-kind overlay as Sheet).

| Feature | Evidence |
|---|---|
| check | `check passed` (role drawer) |
| renders (dark) | `/tmp/ov-drawer3.png`: top border y500 (= 820-320), scrim #040405 above, handle #27272a centered x590-689 y515-522, OCR "Drawer / A bottom sheet with a drag handle (visual only). / Item one/two/three" |
| renders (light) | `/tmp/ov-drawer-light.png`: border #e4e4e7 y500, bg #ffffff, handle #f4f4f5 x590-689, scrim #ffffff→#7f7f7f |
| content click closes | `drawer-footer-close: true` |
| scrim click closes | `drawer-scrim-close: true` |
| Esc closes | `drawer-esc-close: true` |

Public API — `Drawer(opts: DrawerOptions)`, parts `DrawerHeader`,
`DrawerTitle`, `DrawerDescription`, `DrawerFooter`. `DrawerOptions`:
`size? (height px, default 320), title?, description?, children?, footer?,
showHandle? (default true), showClose? (default false — shadcn's Drawer has
no ✕), scrim? (default true), aria?, overlay?, onClose?`.

## Opening/closing helpers

- `openDialog(spec: OpenDialogSpec): string` — wraps herdr `openOverlay`
  (`kind` default `"dialog"`, `frame: "none"`): `mod` (your mod's folder
  name), `kind?, width?, height?, modal?, key?, keep?, at?, props?`
  (OverlaySpec passthrough minus frame). Returns the overlay id.
- `openSheet(spec: OpenSheetSpec): string` — `{mod, side?, size?, key?,
  props?}`; opens the full-window window-kind overlay, merges
  `side`/`sheetSize` into props.
- `openDrawer(spec: OpenDrawerSpec): string` — `{mod, size?, key?,
  props?}`; merges `drawerSize`.
- `closeDialog(id)` = `closeOverlay(id)`.
- `overlayEscape({overlay?, onClose?})` — ready-made `on_key_down` handler
  that closes on Esc. Register it on the element that holds the focus
  handle (see runtime notes).

All helpers verified live by the opens/closes above; call them from
handlers only (never render; `window()` is null during check — the demo
opens only from clicks, and `herdr-app check` passes).

## Skipped features (exact reasons + needed API)

- **Open/close animations** (fade/zoom for Dialog, slide for Sheet/Drawer):
  herdr's `openOverlay` has no animation support and mods have no
  per-frame animation without a `cx.timer` redraw loop (which the brief
  forbids adding). Needed API: animated overlay enter/exit.
- **Drawer drag-to-dismiss** (vaul's pull-down): the runtime reports no
  drag deltas to a mod; a window-kind overlay can be *moved* by presses the
  mod doesn't stop, but "moved" ≠ "dragged-to-dismiss with velocity". The
  handle is visual only. Needed API: pointer-drag deltas (or overlay
  dismiss-on-drag) for `window` overlays.
- **Mod-side Esc interception for dialog-kind overlays**: the shell closes
  the top dialog on Esc before the overlay copy's `on_key_down` runs, even
  when the copy's focus handle is focused (verified: dialog closed by Esc
  with no result recorded, while the same handler works for window-kind
  sheets/drawers). Esc still closes dialogs — that part is fine; what is
  skipped is the mod being able to react/prevent. Needed API: key delivery
  to the focused overlay mod before the shell's Esc binding.
- **`onOpenChange` / open-state callbacks** for the opener: `openOverlay`
  has no callback when the overlay closes; a mod cannot observe another
  copy's close. (Not needed for the shadcn visual contract; noted because
  shadcn has `onOpenChange`.) Needed API: overlay close notification to the
  opening mod.
- **AlertDialog centered header on small screens**: we render the sm+
  (left-aligned) layout only; there is no responsive breakpoint API.

## Runtime facts learned (for the coordinator / README)

- `h_flex`/`v_flex` children do **not** stretch on the cross axis by
  default: a full-area scrim sibling needs `.h_full()` (in an h_flex) /
  `.w_full()` (in a v_flex) or it collapses to content height.
- Key events dispatch to the focused element and bubble **up**: an
  `on_key_down` on a descendant of the `track_focus` root never fires. The
  mod's root must carry the focus handle and the Esc handler (the panels
  also register one, for mods that focus the panel itself).
- A closing overlay copy's pending async work dies with it: write any
  results files **before** `closeOverlay` and close in the write's `.then`
  (see `saveThen` in the mini demo).
- `window`-kind overlays are dragged by any press the mod doesn't stop; the
  Sheet/Drawer layers stop mouse-down propagation everywhere to match
  shadcn's not-draggable sheets.
- The app's toast mod renders above window overlays (bottom-right corner);
  it covered the Sheet/Drawer footer button in the live lane — a test
  environment artifact, not a component issue.
- The scrim is shadcn's literal `bg-black/50` (`with_alpha("#000000",
  0.5)`), theme-independent upstream by design; every other color comes
  from `tokens()`.

## tokens.ts / index.ts needs

- tokens.ts: **none** (no new tokens; the scrim hardcodes shadcn's literal
  black/50 deliberately).
- index.ts (coordinator): suggested exports from `./overlays`:
  `Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
  DialogClose, AlertDialog, Sheet, SheetHeader, SheetTitle,
  SheetDescription, SheetFooter, Drawer, DrawerHeader, DrawerTitle,
  DrawerDescription, DrawerFooter, overlayEscape, openDialog, openSheet,
  openDrawer, closeDialog` (+ the option types). The group bundle
  additionally re-exports `tokens` and `Button` (from `./button`) so a
  mini mod needs no other imports; dedupe at integration.
