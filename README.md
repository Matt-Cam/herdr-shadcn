# herdr-shadcn

shadcn/ui-style components for [Herdr desktop](https://herdr.dev) mods.

![herdr-shadcn demo, light and dark themes](mods/herdr-shadcn-demo/preview.png)

Herdr's mod runtime ships headless UI primitives (gpui-base) with no styling
layer. herdr-shadcn adds that styling layer in shadcn/ui's visual language:
Button, Card, Badge, Tabs and Input, reading every color from the active
Herdr theme — nothing hardcoded, so light and dark both hold.

**Not affiliated with shadcn/ui.** Component behavior is ported by hand from
[longbridge/gpui-component](https://github.com/longbridge/gpui-kit) (Apache-2.0/MIT,
Longbridge); colors, spacing and radius values follow
[shadcn/ui](https://github.com/shadcn-ui/ui) (MIT, shadcn). See LICENSE for
the full notices.

## Components (all validated in light and dark)

| Component | Variants / features |
|---|---|
| Button | default, secondary, destructive, outline, ghost, link · sm/default/lg/icon sizes · disabled, hover, focus ring, click, icons |
| Card | Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter |
| Badge | default, secondary, destructive, outline |
| Tabs | pill-style bar, controlled selection |
| Input | frame around `InputState`, typing, focus ring, disabled |

See [SKIPPED.md](SKIPPED.md) for what's left out and why.

## Install

Point your agent at [INSTALL.md](INSTALL.md) — it installs the demo, the two
themes and the library bundle, and verifies the result. To adopt the
components in your existing mods, follow with [MIGRATE.md](MIGRATE.md).

## Use

Mods can't import outside their own folder, so each mod bundles the library:

```js
import { Button, Card, CardHeader, CardTitle, CardContent } from "./herdr-shadcn.js";

Button({ id: "save", label: "Save", variant: "default" })
  .on_click((_e, cx) => { /* ... */ cx.notify(); }),

Input({ state: this.inputState, focused: this.inputFocused })
```

API reference: [src/index.ts](src/index.ts) and each component in `src/`.
