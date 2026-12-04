# AGENT-BRIEF — building herdr-shadcn components on this machine

You are building one group of shadcn/ui components for the Herdr desktop
app's mod runtime, and validating them live. Read this fully before acting.
It encodes everything already learned about this environment; re-deriving it
wastes your budget. Your group spec is in `tools/assignments.json`.

## Ground rules

- **If something can't be built with the real gpui-kit/gpui-base API, skip it.**
  No fakes, no half-working versions. Log the skip in your report with the
  exact reason and what Herdr API would be needed.
- **Nothing counts as done until it passes its checks** (below).
- **You own exactly these files**: `src/<your-group-file>.ts`,
  `tools/mini/<your-group>/` (mini-demo), `reports/<your-group>.md`.
  Do NOT edit: `src/index.ts`, `src/tokens.ts`, any other src file,
  `themes/`, `mods/herdr-shadcn-demo/`, `dist/`, README/SKIPPED/INSTALL/
  MIGRATE, `package.json`, `build.mjs`, git config, or anything under
  `~/.config/herdr-app`. READING `~/.config/herdr-app` (shipped mods as
  API-usage examples, the .d.ts files) is allowed and encouraged — never write there.
- Never `npm run build` (it rewrites dist and the demo bundle).
- Never kill or signal `herdr-core`/`hc` or terminals you didn't start.
  Your lane's app instance is yours to manage; nothing else is.
- Do not git commit/push. The coordinator integrates.

## The runtime (verified facts)

- Imports: `View, div, svg, image, list` from `"gpui-kit"`;
  components, `h_flex, v_flex, InputState, …` from `"gpui-base"`;
  `theme, run, exec, checking, appHome, readTextFile, writeTextFile,
  openOverlay, closeOverlay, notify, shared, setShared` from `"herdr"`.
  Only these built-ins resolve; a mod can only import its own folder's files.
- A mod: `main.js` default-exports `class X extends View`; `init(props, cx)`
  once, `render(cx)` per frame (re-runs after `cx.notify()` and on live-data
  changes). No `setTimeout`/`setInterval` (use `cx.timer`). No top-level await.
- **Never keep a `cx` for later.** Every callback gets its own:
  `.on_click((_e, cx) => …)`, `state.on("change", (_e, cx) => …)`. Using a
  render-pass `cx` inside an event handler silently fails to repaint.
- State objects (`InputState`, `TextareaState`, `OtpState`, `EditorState`,
  `SliderState`…) are created in `init` or handlers, NEVER in `render`.
- `checking()` (from herdr) is true during `herdr-app check`; guard side
  effects in init. `window()` is null during a check.
- Colors: theme files define the shadcn palette, resolved through
  `tokens()` from `./herdr-shadcn.js` (import it in your mini-demo; in your
  component file import from `./tokens`). Use `with_alpha(hex, 0.9)` for
  shadcn's `/90`-style hovers. Never hardcode colors.
- `writeTextFile(path, text, expected)`: `expected: null` only CREATES a new
  file; to overwrite, pass the previously-written snapshot (see the save
  pattern in the mini-demo skeleton). "~" is NOT expanded — build paths from
  `appHome()`. There is no `process.env`.
- `herdr-app check <modfolder>` loads + renders the mod headlessly with the
  DEFAULT palette (not your theme) — it proves structure, not colors. Colors
  are proven by live shots.
- Element style-state methods `.hover(s => s…)`/`.active`/`.focus` exist, but
  `.focus` only fires on elements that own a focus handle (Button yes; the
  frame around an Input's editor no — that's why Input takes a `focused`
  option driven by `state.on("focus"/"blur")`).
- Events (`on_key_down`, `on_click`, `on_mouse_down`, …) are wired on plain
  `div`/`h_flex`/`v_flex` and on `Button, Link, Checkbox, Switch, Radio,
  Toggle, Tabs, Tab` only. On other components they are recorded and never
  fire — wrap with a div and put the handler on the wrapper.
- Slot methods fill component parts: `content` (Popover/HoverCard/
  Collapsible), `trigger`, `header`/`panel` (Accordion), `image`/`fallback`
  (Avatar), `footer`, `input`/`decrement_button`/`increment_button`
  (NumberInput). A slot element is consumed — don't also add it as a child.
- Controlled philosophy: Tabs/Tab/Checkbox/Switch/Toggle hold no state — the
  mod stores it and passes it back in. `Radio.on_change` reports only `true`.
  NumberInput's `on_step` REPLACES its built-in stepping.
- Layout constants that matter: shadcn radius = rounded_md (6px) for
  controls, rounded_xl (12px) for cards; text_sm for control labels;
  36px default control height (32 sm, 40 lg).

## Your component file (src/<group>.ts)

- TypeScript, strict. Import tokens: `import { tokens, with_alpha } from "./tokens";`
  and primitives from gpui-base. Follow the API shape of `src/button.ts`
  (read it first): a factory per component taking one options object and
  returning the styled element; variant/size names exactly as shadcn names
  them; `disabled` → `.disabled(true)` + `.opacity(0.5)` and no hover styles;
  `cursor_pointer()` on interactive elements; accessibility labels.
- Every color from `tokens()` at render time. Stock-theme legibility is a
  requirement (fallbacks in tokens.ts handle it — do not re-derive).
- Typecheck ONLY your own file's errors:
  `cd /home/bits/herdr-shadcn && npx tsc --noEmit 2>&1 | grep "src/<your-file>.ts"`
  (other agents' transient errors in other files are expected noise — ignore
  everything not matching your filename). Empty grep output = you're clean,
  but ALSO check tsc's overall exit for syntax breakage of your file.
- If you need a new theme token or a change to tokens.ts, do NOT edit it —
  note the need in your report; the coordinator applies it.

## Reference material

- shadcn/ui component specs: fetch
  `https://ui.shadcn.com/docs/components/<name>` (or the raw registry
  `https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/<name>.tsx`).
  Take variants, sizes, colors and behavior from there.
- gpui-component (longbridge, now gpui-kit) look/behavior reference:
  `https://raw.githubusercontent.com/longbridge/gpui-kit/main/website/component/<name>.md`
  (may 404 — then the Rust sources under crates/component/src/).
  Port the FEEL (hover/pressed dimming, spacing) — never code.
- The exact API surface for your primitives is in the scout cheatsheet(s)
  named in your assignment (`tools/api/*.md`). Read them before writing code.
  The authority is `/home/bits/.config/herdr-app/gpui-kit.d.ts` (22k lines —
  grep, don't read whole).

## Your mini-demo (tools/mini/<group>/)

A self-contained mod that renders every component of your group in every
variant, verifies interactions by writing a results file, and is your
validation vehicle. Start from `tools/skeletons/mini-main.js`. It contains:
- `mod.json` = `{"place": "none"}` and `herdr-shadcn.js` = your group bundle
  (see build command below).
- a results object `{testName: bool}` written to
  `<appHome>/data/results.json` on every interaction (the save pattern is in
  the skeleton). When all tests pass it should include `"done": true`.

Build your bundle (single group file as entry):
```
cd /home/bits/herdr-shadcn && npx esbuild src/<your-file>.ts --bundle --format=esm \
  --target=es2022 --external:herdr --external:gpui --external:gpui-kit \
  --external:gpui-base --external:gpui-shell --external:gpui-fps \
  --outfile=tools/mini/<group>/herdr-shadcn.js
```
Copy it fresh after every source change, then `cp tools/mini/<group>/* <home>/mods/<group>/`
(symlinks don't hot-reload — always regular copies).

## Validation loop (mandatory, per component)

1. `herdr-app check <copied mod folder>` (set HERDR_APP_HOME to your lane
   home) — must print `check passed`.
2. Live render in your lane:
   - `LANE=$(tools/lane.sh acquire)`; `HOME_DIR=/tmp/hs-val-<group>`
   - `tools/lane.sh seed $HOME_DIR`
   - copy your mini mod into `$HOME_DIR/mods/<group>/`
   - `tools/lane.sh start $LANE $HOME_DIR` (starts Xvfb :100+LANE + app)
   - `DISPLAY=:<100+LANE> HERDR_APP_HOME=$HOME_DIR herdr-app do tab.new '{"name":"<group>","mod":"<group>"}'`
   - `DISPLAY=:<100+LANE> HERDR_APP_HOME=$HOME_DIR herdr-app shot /tmp/<group>-dark.png`
3. Verify visually WITHOUT eyes: `tools/px.py map|find|runs|ocr|diff`
   (documented in `tools/px.py`'s docstring). Expected colors in dark theme:
   primary #fafafa, secondary/muted #27272a, destructive #7f1d1d, border
   #27272a, background #09090b, ring #d4d4d8, accent-hover #27272a.
   In light: primary #18181b, secondary #f4f4f5, destructive #dc2626,
   border #e4e4e7, background #ffffff, ring #d4d4d8.
4. Interactions with xdotool (DISPLAY set):
   `xdotool mousemove <sx> <sy> click 1`, `xdotool type --delay 50 "text"`.
   Window coords -> screen coords: run
   `xdotool getwindowgeometry $(xdotool search --class herdr | head -1)` on
   YOUR display and add the window's Position to your window coordinates.
   Verify each interaction by reading `$HOME_DIR/data/results.json` (the
   mini-demo flips booleans) or a shot diff (`px.py diff`), never by faith.
5. Both themes: flip `$HOME_DIR/settings.json` `"appearance": "light"`
   (python json edit), sleep 2.5, shot, verify, flip back.
6. Per component, verify every feature that applies: variants, sizes,
   disabled (renders dimmed AND blocks the interaction), hover (move pointer,
   shot, compare), click/selection, focus, typing/scrolling where relevant.
7. A feature that fails and can't be fixed: drop it and log it in the report.
   A component that can't work at all: skip it, log the reason + needed API.

When done: `tools/lane.sh stop $LANE && tools/lane.sh release $LANE`, and
leave `$HOME_DIR` in place (coordinator may inspect it).

## Report (reports/<group>.md)

For each component in your group: status (passed | partial | skipped), the
feature checklist with how each was verified (which tool/what evidence), the
public API (options object fields), skipped features with reasons, and any
tokens.ts/index.ts needs for the coordinator. Be exact — the README and
SKIPPED.md are generated from your reports.
