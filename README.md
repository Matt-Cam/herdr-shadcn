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

~45 shadcn components, ~65 exports, each built and validated one group at a
time (see `reports/`). Feature-level gaps and their needed Herdr APIs:
[SKIPPED.md](SKIPPED.md).

| Group | Components |
|---|---|
| Basics | Button (6 variants, 4 sizes), Badge (4), Card + Header/Title/Description/Content/Footer, Tabs, Input |
| Toggles | Checkbox, Switch, Toggle, ToggleGroup, RadioGroup, Radio |
| Selection | Select, Combobox, Command (searchable palette with keyboard nav) |
| Surfaces | Popover, HoverCard, Collapsible, Tooltip, Accordion (+Item/Trigger/Content) |
| Menus | DropdownMenu, ContextMenu, Menubar |
| Overlays | Dialog, AlertDialog, Sheet, Drawer (+ open/close helpers over Herdr overlays) |
| Data | Table family, DataTable, Pagination, Avatar (+Image/Fallback), Progress, Bar/Line charts, Carousel |
| Navigation | NavigationMenu, TableOfContents |
| Fields | Textarea, NumberInput, InputGroup, InputOTP, Link, Calendar, DatePicker, Slider, Form/FormField/Label/Description/Message, Toast |
| Styling | Label, Separator, Skeleton, Alert (+Title/Description), Breadcrumb, AspectRatio |

## Install

Point your agent at it — paste this prompt:

> Install herdr-shadcn (shadcn/ui components for Herdr mods) and switch my
> mods' UI to it. Read
> https://raw.githubusercontent.com/Matt-Cam/herdr-shadcn/main/INSTALL.md
> and follow it exactly (it has you read your own Herdr AGENTS.md first,
> check your app version, and copy the demo, themes and library bundle in
> without overwriting anything). When the demo is verified, read
> https://raw.githubusercontent.com/Matt-Cam/herdr-shadcn/main/MIGRATE.md
> and migrate my mods' hand-built buttons, cards, badges, tabs and inputs
> to the library, one mod at a time with a backup and a verification of
> each, skipping anything the library doesn't support.

To adopt the components in your existing mods, follow with [MIGRATE.md](MIGRATE.md).
This repo is also on the [herdr.dev mods gallery](https://herdr.dev/mods)
(topic `herdr-mod`): your agent can install the demo mod from it the way
Herdr's own docs describe, and it stays legible under any stock theme even
without the two shadcn theme files.

## Use

Mods can't import outside their own folder, so each mod bundles the library:

```js
import { Button, Card, CardHeader, CardTitle, CardContent } from "./herdr-shadcn.js";

Button({ id: "save", label: "Save", variant: "default" })
  .on_click((_e, cx) => { /* ... */ cx.notify(); }),

Input({ state: this.inputState, focused: this.inputFocused })
```

API reference: [src/index.ts](src/index.ts) and each component in `src/`.
