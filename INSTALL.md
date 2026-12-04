# INSTALL.md — instructions for your agent

You are installing herdr-shadcn (shadcn/ui-style components for Herdr
desktop mods) into this person's Herdr setup. Follow these steps exactly;
do not improvise alternatives.

## 1. Read the local Herdr API first

1. Read `~/.config/herdr-app/AGENTS.md` — the installed guide to settings,
   layouts, commands and mods. It is the authority; if anything in this file
   conflicts with it, follow the AGENTS.md and say so.
2. Read the `.d.ts` files beside it (`gpui-kit.d.ts`, `herdr.d.ts`) for the
   API surface actually installed. Do not edit either file.

## 2. Check the Herdr version

Run `herdr-app --version`. herdr-shadcn is built and validated against
**0.1.20**. If the installed version is older, stop and tell the person:

> herdr-shadcn needs Herdr desktop 0.1.20 or newer; this machine has
> <version>. Update Herdr (herdr.dev/download) and try again.

Do not install onto an older version.

## 3. Copy the files into ~/.config/herdr-app

From the herdr-shadcn checkout, copy:

- `themes/shadcn-light.json` and `themes/shadcn-dark.json` → `~/.config/herdr-app/themes/`
- `dist/` → `~/.config/herdr-app/dist/` (the library bundle; mods import
  their own copy from this staging folder later — a mod cannot import
  outside its own folder)
- `mods/herdr-shadcn-demo/` → `~/.config/herdr-app/mods/herdr-shadcn-demo/`
  (copy as a regular folder, not a symlink — symlinked mod folders do not
  hot-reload)

Never overwrite: an existing file with a different content than this repo
ships, any shipped mod folder (files, changes, agents, tabs, pane, picker,
prompt, help, menu, new-menu, confirm, peek, sheet-*, spaces, toast, win98,
workspace-*, terminals-*, machine-add, worktree), any layout folder, or the
person's own mods. If `mods/herdr-shadcn-demo` or the theme files already
exist, ask the person before replacing them.

## 4. Verify the demo

1. Run `herdr-app check ~/.config/herdr-app/mods/herdr-shadcn-demo` — it must
   pass with no error output.
2. Open it: `herdr-app do tab.new '{"name": "shadcn demo", "mod": "herdr-shadcn-demo"}'`
   (or `herdr-app do mod.open '{"name": "herdr-shadcn-demo"}'`).
3. Confirm it renders: `herdr-app status` shows no new errors, and the tab
   shows Button, Card, Badge, Tabs and Input sections. Click a button — the
   label counts the clicks; type in the input — the line below echoes it.
   If anything fails, report the exact error; do not silently continue.

## 5. Tell the person what you installed

- The shadcn demo mod (a tab named "shadcn demo"),
- the library bundle at `~/.config/herdr-app/dist/herdr-shadcn.js` (for
  future mods to bundle), and
- two themes, shadcn-light and shadcn-dark.

To switch themes: pick either in Herdr's Settings (they appear under theme
choices after the copy), or run `herdr-app do app.theme '{"name": "shadcn-dark"}'`
(which switches to that theme's lightness). To follow the system's light/dark
mode automatically, the person's personal layout can set
`"theme": {"light": "shadcn-light", "dark": "shadcn-dark"}` (clone the
shipped layout first — shipped layouts refuse structural edits).

Also tell them they can run MIGRATE.md next to adopt the components in
their existing mods.
