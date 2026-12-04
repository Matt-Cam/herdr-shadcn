# SKIPPED.md

Everything left out, and why. Per-component exhaustive detail (with the exact
Herdr API each feature would need) lives in `reports/<group>.md`; this file is
the summary. Every component that shipped passed its full validation loop:
headless `herdr-app check`, live render in both shadcn themes, and every
interaction verified through state files, pixel/OCR evidence or shot diffs.

## Skipped components (no honest way to build them)

- **Resizable** — no mod-embeddable split-pane primitive exists (Herdr's
  resizable panes are app-level, not exposed to mods). Needed API: a
  draggable divider element with size callbacks.
- **Sidebar** — an app-level layout, not a component a mod can render.
  Needed API: layout-tree access from mod code.
- **Sonner** — covered by Toast (a styled wrapper over Herdr's own
  `notify()` toast layer; the shell renders it).
- **TableOfContents auto active-tracking** — shipped as a controlled
  component, but shadcn's "highlight the heading on screen" cannot exist:
  no element-position readback from a scroll container. Needed API: an
  element-offset-in-container query (IntersectionObserver equivalent).

## Recurring runtime gaps behind the feature-level skips

These are the same few missing APIs, named once (per-component detail in
`reports/`):

- **No element animation API** — no looping pulse (Skeleton is static), no
  open/close fade/slide for overlays and menus (instant), no chevron
  rotation (icon swap instead), no Switch thumb slide (re-laid-out each
  render). Needed: declarative element animation/transitions.
- **No box-shadow** — shadcn's 3px focus ring (`ring-ring/50`) is drawn as a
  1px ring border everywhere (verified on Button, Checkbox, Toggle).
- **No pointer-anchored popover nesting** — no submenus, ContextMenu opens at
  the trigger corner (not the right-click point), NavigationMenu has no
  shared animated viewport (per-trigger panels instead). Needed: pointer- or
  row-anchored surfaces.
- **No drag deltas to mods** — Drawer's drag-to-dismiss is visual-handle
  only; Carousel is buttons/scroll, no drag. Needed: pointer-drag events.
- **No element measurement at render time** — AspectRatio is fixed-px
  (width + ratio), responsive breakpoints don't exist (AlertDialog renders
  the sm+ layout only), Skeleton percent widths are wrong so only "100%"
  is accepted.
- **Group focus / keyboard roving** — ToggleGroup has no roving tabindex;
  Menubar has no ←/→ between open menus. Needed: group-scoped focus.
- **Shell-owned tooltip** — delay fixed (~500 ms), no placement options, no
  element content (HoverCard is the rich-hover component), pointer-driven
  only (no focus-triggered show), no open callbacks.
- **Overlay close notification** — the opening mod can't observe a dialog's
  close (`onOpenChange`), and Esc reaches the shell's close before the
  overlay mod for dialog-kind overlays (window-kind sheets/drawers keep
  their own handlers; verified).

## Component-specific notes

- **Switch**: `track_focus` is dropped by the primitive — no focus ring
  possible. Needed: focus support on `Switch`.
- **AccordionTrigger**: hover styles on the trigger are ignored by the shell
  (underline lives on the label); item dimming is painted, not opacity.
- **Select**: focus does not persist on the trigger after a selection; no
  Space-to-open (documented in `reports/select.md`).
- **Input**: element-level focus styles don't reach inside an editor handle —
  the focus ring is opt-in via a `focused` flag the mod drives from the
  state's `on("focus")`/`on("blur")` events. Needed: `state.is_focused()`.
- **Textarea/NumberInput/InputGroup**: the state's focus/blur events never
  fire in this runtime version (0.1.20); same opt-in `focused` flag pattern
  (the mini flips it from probe buttons).
- **Charts (Bar/Line)**: an honest explicit-data subset — single series,
  fixed-px geometry, no Recharts config/animation/crosshair.
- **Skeleton pulse**: static block (see animation gap above).
- **Tooltip visual**: the shell's tooltip layer does not render under the
  headless Xvfb validation environment — the chained call is type-checked,
  `check`-passed and sweep-tested against the wired element list; visual
  confirmation on a real display remains.

## Environment facts (why some verification differs)

- Mods cannot import outside their own folder — each mod bundles its own
  copy of the library (see INSTALL.md).
- The runtime does not ship `gpui-component` (the .d.ts declares it, but
  herdr-app 0.1.20 rejects the import) — porting was the only path.
- `herdr-app check` renders with the default palette, not the active theme —
  theme look is proven by live shots in both appearances.
- Herdr theme JSON `colors` entries flow natively into `theme()` — the two
  shadcn themes ship as plain theme files, and every component falls back
  to stock Herdr tokens (solid/raised/blocked/hover/dim) so mods stay
  legible under graphite/ink/moss/paper without installing them (verified).
