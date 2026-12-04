# SKIPPED.md

Everything that could not be built or fully verified, and why. Updated as
components are added.

## Fully skipped components

None. All five starting components (Button, Card, Badge, Tabs, Input) passed
their checks.

## Partial limitations

### Tooltips (visual verification only)
`Button`'s `tooltip` option passes through to gpui-base's native tooltip —
the same mechanism Herdr's shipped mods use. The call type-checks and
`herdr-app check` accepts it, but Herdr's shell tooltip layer did not render
under the headless Xvfb + software-Vulkan validation environment this library
was verified in, so the visual could not be confirmed here. Expected to work
on a real display; if it doesn't, it's a shell-layer issue, not this library's.

### Input focus ring is opt-in
GPUI's element-level `focus()` style state does not reach inside an `Input`'s
own editor focus handle, so a component cannot style itself on focus
automatically. `Input({ state, focused })` takes a `focused` boolean that the
mod sets from the state's own `on("focus")` / `on("blur")` events (see the
demo mod). Needed Herdr API for a fully automatic version: a queryable
focus state on `InputState` (e.g. `state.is_focused()`).

### Hover opacity on variants
shadcn expresses hover as `bg-primary/90` etc. The runtime paints `#rrggbbaa`
natively, so hover dimming composites over whatever is behind the button.
That matches shadcn's look on the shipped themes; verified pixel-exact
(`#fafafa` → `#e2e2e2` = primary/90 over the dark backdrop).

## API facts discovered (affecting design, not skips)

- **Mods cannot import outside their own folder.** `import "../other/x.js"`
  fails with "resolves outside the application directory", and bare module
  specifiers resolve only to the built-ins. Each mod therefore bundles its
  own copy of the library (see INSTALL.md).
- **The runtime does not ship `gpui-component`.** The generated `gpui-kit.d.ts`
  declares the module, but herdr-app 0.1.20's runtime rejects the import
  ("the two are different versions"). Porting from longbridge/gpui-component
  — as this repo does — is the only way to use its look and behavior.
- **`herdr-app check` renders with the default palette**, not the active
  theme, so theme-dependent look is validated through live window shots in
  both appearances instead.
- Herdr theme JSON `colors` entries flow straight into `theme()`, so the
  shadcn palette ships natively as two theme files (themes/shadcn-light.json,
  themes/shadcn-dark.json), and every component falls back to stock Herdr
  tokens (solid/raised/blocked/hover/dim) when the active theme doesn't
  define shadcn names — verified legible under graphite.
