# MIGRATE.md — instructions for your agent

You are replacing hand-built buttons, cards, badges, tabs and inputs in the
person's Herdr mods with herdr-shadcn components. The goal is the same look
upgrade everywhere with **identical behavior** — no feature changes, no
removed handlers. Read `~/.config/herdr-app/AGENTS.md` first; it is the
authority on mods.

## 1. List the mods, show before changing anything

List every folder in `~/.config/herdr-app/mods/` and show the person the
list before touching a single file.

## 2. Skip shipped mods

Mods that ship with Herdr (files, changes, agents, tabs, pane, picker,
prompt, help, menu, new-menu, confirm, peek, sheet-*, spaces, toast, win98,
workspace-*, terminals-*, machine-add, worktree) are replaced on every app
start — editing them is lost work. Skip them. If the person wants one
changed, clone it first (`herdr-app do mod.clone --name <name> --as <name>-mine`)
and edit the clone.

## 3. Back up before editing

Before editing a mod, copy its whole folder to
`~/.config/herdr-app/data/herdr-shadcn-backup/<mod>-<timestamp>/`. You will
restore from it on any failure.

## 4. Replace hand-built components

For each remaining mod that draws its own buttons, cards, badges, tabs or
inputs:

1. Copy `~/.config/herdr-app/dist/herdr-shadcn.js` into that mod's folder
   (a mod cannot import outside its own folder — the bundle must live
   beside `main.js`).
2. Replace hand-built equivalents:
   - a styled clickable `div` acting as a button → `Button({ id, label, variant, size, disabled })` (keep the same `on_click` handler and label)
   - a bordered content `v_flex` → `Card()` with `CardHeader/CardTitle/CardDescription/CardContent/CardFooter` parts
   - a small colored label → `Badge({ label, variant })`
   - a hand-rolled tab row → `Tabs({ id, items, selected, onSelect })`, keeping the mod's own selected state
   - a hand-built text field around `InputState` → `Input({ state, focused, disabled })` (track `focused` via the state's `on("focus")`/`on("blur")` and re-render)
3. Keep each mod's behavior exactly the same: same handlers, same state,
   same data flow, same props, same palette decisions that aren't shadcn's.
   Where the mod used theme colors directly (`theme()` tokens), the
   shadcn components now resolve them from the active theme — verify the
   result still reads correctly in both light and dark.

## 5. Leave unsupported parts alone

If a control needs something herdr-shadcn doesn't support (menus, dialogs,
dropdowns, spinners, loading states…), leave that part of the mod unchanged.
Do not force a Button to impersonate something it isn't. See SKIPPED.md for
the current component set.

## 6. After each mod: verify, and restore on failure

After each mod edit:

1. `herdr-app check ~/.config/herdr-app/mods/<name>` — must pass.
2. Open or focus the mod in the window and take `herdr-app shot /tmp/<name>.png`;
   look at the picture. Confirm the mod still works the same way it did
   (same buttons clickable, same tabs switching, same inputs accepting text).
3. If anything fails: restore the backup from step 3 into the mod folder,
   note why it failed, and move on to the next mod. Never leave a mod in a
   broken state.

## 7. Report

Finish with a short report to the person:

- which mods were migrated (and to what components),
- which were skipped (shipped mods, and any that used unsupported controls),
- which failed and why (with the restored-from backup path),
- how to undo: the backups in
  `~/.config/herdr-app/data/herdr-shadcn-backup/` can be copied back over
  the mod folders, and the copied `herdr-shadcn.js` files inside each mod
  folder can be deleted.
