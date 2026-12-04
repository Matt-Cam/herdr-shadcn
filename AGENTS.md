# AGENTS.md — working in this repo

herdr-shadcn is a shadcn/ui-style component library for Herdr desktop
mods. Mods can't import outside their own folder, so the compiled bundle
is copied into each mod that uses it. This repo is the library's source,
its demo mod, and the shareable mod package (see RECIPE.md).

## Map

- `src/` — TypeScript sources, one file per component group; `src/tokens.ts`
  resolves the shadcn palette from the active Herdr theme with stock-theme
  fallbacks; `src/index.ts` re-exports everything (the public API).
- `dist/herdr-shadcn.js` — the compiled bundle (also copied into the demo
  mod by the build).
- `mods/herdr-shadcn-demo/` — self-contained demo mod (includes its own
  copy of the bundle) showing every component in every variant.
- `themes/` — shadcn-light/shadcn-dark as Herdr theme JSON.
- `INSTALL.md` / `MIGRATE.md` — procedures for a user's agent (install,
  then adopt in existing mods). Both were tested end to end.
- `RECIPE.md` + root `preview.png` — the herdr.dev/mods share bundle.
- `tools/` — build-out and validation machinery (see below).
- `reports/`, `tools/api/`, `tools/mini/` — per-group validation reports,
  API cheatsheets and mini-demo mods from the build-out.

## Build and check

```
npm install            # once
npm run build          # esbuild -> dist/ + demo mod bundle; also runs tsc
herdr-app check ~/.config/herdr-app/mods/herdr-shadcn-demo   # after copying
```

`herdr-app check` renders headlessly with the DEFAULT palette — it proves
structure, not theme colors. Colors are proven with live window shots in
both themes.

## Adding or changing a component

Read `tools/AGENT-BRIEF.md` first — it encodes every verified runtime rule
(stale-`cx` pitfalls, state-in-init, writeTextFile snapshots, wired-event
restrictions, slot methods). `tools/assignments.json` documents the group
conventions and per-component notes; `tools/api/*.md` hold exact primitive
signatures extracted from `gpui-kit.d.ts` (the authority lives in
`~/.config/herdr-app/` of an installed app and may differ per version).

Validate every feature before calling it done: check → live render →
light and dark shots → interactions (the demo writes a results file for
exactly this). If something can't be built with the real API, skip it and
log it in SKIPPED.md with the reason and the API that would be needed.

## Validating without a display (this machine's setup)

`tools/lane.sh` manages isolated lanes (private Xvfb display + private app
home, welcome pre-skipped, both shadcn themes live) and `tools/px.py`
verifies shots by pixel/OCR without eyes. `tools/AGENT-BRIEF.md` has the
full procedure. Never write into a real `~/.config/herdr-app` from tests.

## Hard rules

- No hardcoded colors: everything through `src/tokens.ts`.
- No vendored third-party code: look/behavior ported by reference only
  (see LICENSE's third-party notices).
- Every shipped component is validated; unbuildable things go to SKIPPED.md.
- Ship the build: `dist/` and the demo's bundle copy are committed, so the
  repo works without a toolchain.
