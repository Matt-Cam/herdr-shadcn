# RECIPE — herdr-shadcn demo mod

A brief another agent could rebuild this mod (and the library it demos)
from, with an empty folder. Built and validated against herdr-app 0.1.20
(gpui-shell 0.7.1) on linux; the same files work on macOS.

## What it is

`mods/herdr-shadcn-demo/` — a mod that renders every herdr-shadcn component
in every variant, as a live reference. It bundles `herdr-shadcn.js`, the
compiled component library, inside its own folder (a Herdr mod can only
import its own files — that constraint is why the bundle lives there).

## Runtime facts you need

- A mod: `main.js` default-exports `class X extends View`; `init(props, cx)`
  runs once, `render(cx)` per frame. No `setTimeout`/`setInterval` (use
  `cx.timer`); no top-level await. Never keep a `cx` for later — every
  callback gets its own.
- Imports: `View, div, svg` from `"gpui-kit"`; components, `h_flex, v_flex`,
  `InputState` from `"gpui-base"`; `theme, checking, appHome, writeTextFile,
  readTextFile` from `"herdr"`. State objects (InputState, …) are created in
  `init`, never in `render`.
- `mod.json`: `{"place": "none"}` — opened with
  `herdr-app do tab.new '{"name": "shadcn demo", "mod": "herdr-shadcn-demo"}'`.
- Colors come from `theme()`: the two theme files below define shadcn/ui's
  zinc palette as `colors` overrides, which flow into `theme()` natively.
  The library falls back to stock Herdr tokens (solid/raised/blocked/hover)
  when a theme doesn't define shadcn names, so the mod stays legible
  everywhere.
- Validation: `herdr-app check <mod folder>` must pass; then open the mod in
  a running window and screenshot (`herdr-app shot`) in both themes.

## The library (bundle inside the mod folder)

TypeScript sources compiled with esbuild (ESM, externals: herdr, gpui,
gpui-kit, gpui-base, gpui-shell, gpui-fps). Every component is a factory
taking one options object, styled with shadcn/ui's tokens, radii
(rounded_md 6px controls, rounded_xl 12px cards) and sizes (36px default
control, 32 sm, 40 lg). Look/behavior reference: longbridge/gpui-component
(now gpui-kit) — ported, never imported; the runtime has no such module.
Color/spacing reference: shadcn/ui (zinc).

Components: Button (variants default/secondary/destructive/outline/ghost/
link; sizes sm/default/lg/icon; disabled, hover dim, focus ring), Card
(+Header/Title/Description/Content/Footer), Badge (default/secondary/
destructive/outline), Tabs (pill bar, controlled), Input (frame around
InputState; focus ring via a `focused` flag the mod drives from the state's
focus/blur events), plus everything listed in the repo README — all built
one at a time and validated per component (see SKIPPED.md for what can't
exist and why).

## The theme files (`themes/shadcn-light.json`, `themes/shadcn-dark.json`)

`{background, foreground, selection, cursor, ansi[16], colors: {…}}` where
`colors` carries the shadcn palette: primary/primary_foreground,
secondary, muted/muted_foreground, accent, destructive, border, input,
ring, card, popover. Light: primary #18181b on #ffffff; dark: primary
#fafafa on #09090b (zinc). Copy both into `~/.config/herdr-app/themes/`.
Pick per system lightness with a layout pair
`"theme": {"light": "shadcn-light", "dark": "shadcn-dark"}`.

## Build steps from scratch

1. Write the sources (one file per component group) against
   `~/.config/herdr-app/gpui-kit.d.ts` — the API authority.
2. `npx esbuild src/index.ts --bundle --format=esm --target=es2022
   --external:herdr --external:gpui --external:gpui-kit
   --external:gpui-base --external:gpui-shell --external:gpui-fps
   --outfile=mods/herdr-shadcn-demo/herdr-shadcn.js`
3. Write `main.js` rendering every component in every variant (the demo also
   writes an interaction-results file so agents can verify clicks/typing
   without reading pixels).
4. `herdr-app check`, then open in a window, screenshot light + dark,
   interact (click, hover, type), fix or skip-and-log what can't work.
5. Screenshot named `preview.png` beside the mod folder.

## Install (for a person's machine)

Copy `mods/herdr-shadcn-demo/` into `~/.config/herdr-app/mods/` and the two
theme files into `~/.config/herdr-app/themes/`; `herdr-app check` the mod,
then open it. The repo's INSTALL.md automates this and MIGRATE.md adopts
the components in existing mods.
