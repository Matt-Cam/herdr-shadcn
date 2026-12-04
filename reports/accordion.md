# Accordion group — validation report

Group file: `src/accordion.ts` · Mini-demo: `tools/mini/accordion/` · Lane 2 (stopped, released; home left at `/tmp/hs-val-accordion` for inspection).

Built as TypeScript factories over gpui-base's headless Accordion primitives
(`Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`,
`AccordionPanel`), which announce the group/heading/expanded-state tree but
draw nothing. Open state is controlled: the mod stores it and passes it back
in (same philosophy as gpui-base Tabs/Tab). Single vs multiple open is the
mod's policy in `onToggle` — both are exercised in the mini-demo.

Headless check: `herdr-app check` → **check passed** (structure, both themes
not checkable there — colors proven live below). One benign scheduler WARN
from the skeleton's init-time `readTextFile` promise (never settles under
check); same warning exists in the skeleton pattern.

## Status summary

| Component | Status |
| --- | --- |
| Accordion | passed |
| AccordionItem | passed |
| AccordionTrigger | passed |
| AccordionContent | passed |

## Public API (options objects)

### `shadAccordion(opts)` — Accordion
- `id: string | number` — component id (one per group)
- `children: Element[]` — items built with `shadAccordionItem`

Renders the group landmark as a plain column (shadcn's root has no own styling).

### `shadAccordionItem(opts)` — AccordionItem
- `open: boolean` — panel renders only while true
- `trigger: NativeElement` — from `shadAccordionTrigger`
- `content: NativeElement` — from `shadAccordionContent`
- `disabled?: boolean` — blocks the trigger underneath; dims label + chevron
- `level?: number` — screen-reader heading level (default 3; announces only)
- `last?: boolean` — true drops the bottom border (shadcn `last:border-b-0`)

### `shadAccordionTrigger(opts)` — AccordionTrigger
- `id: string | number` — component id (one per trigger button)
- `label?: string` / `child?: Element` — label text or arbitrary label content
- `open: boolean` — owning item's open state; picks the chevron
- `onToggle: (open: boolean, cx) => void` — **required**; receives the item's
  NEW open state (true = was shut, now open). Store it, `cx.notify()`, and
  close siblings here for single-type accordions
- `icon?: Element` — chevron while shut (e.g. `svg("mods/<mod>/chevron-down.svg")`)
- `iconOpen?: Element` — chevron while open; defaults to `icon`
- `disabled?: boolean` — dimmed styling + no hover/cursor
- `aria?: string` — screen-reader label (defaults to `label`)

### `shadAccordionContent(opts)` — AccordionContent
- `child: Element | string` — the panel's contents
- `keepMounted?: boolean` — panel stays in the tree while shut (keeps
  scroll/caret state); passed through to `AccordionPanel.keep_mounted`

Also exported: `HandlerCx` (the handler `cx` type) and a re-export of
`tokens` / `with_alpha` (the mini-demo bundles only this file).

## Feature checklist & evidence

Shot files live under `/tmp` (acc-*.png, svgtest*.png); interaction state in
`/tmp/hs-val-accordion/data/results.json`. Window offsets: herdr window at
screen (162,90), so window(x,y) → screen(x+162, y+90).

- **Renders every variant, dark theme** — `acc-final2.png` OCR: group titles,
  all 7 triggers (3 single, 2 multiple, 2 disabled-section), state line.
  Colors: background `09090b`, item border `27272a` (700px border run),
  trigger text `fafafa`, chevron `a1a1aa` (muted-foreground, exactly).
- **Panel opens / content shows** — click trigger-a (screen 492,313):
  `results.json` `single_open: true`, state line `single=a`, OCR shows
  "Yes. It adheres to the WAI-ARIA design pattern." under the trigger.
- **Single semantics (open b closes a)** — click trigger-b: `single_switch:
  true`, state `single=b`, a's panel text gone from OCR, b's panel visible.
- **Close** — click trigger-b again: `single_close: true`, state `single=none`.
- **Multiple semantics (two open at once)** — click Accounts then Security:
  `multi_open`, `multi_two_open` true, state `multi=xy`, OCR shows BOTH
  panels' text simultaneously (y474 and y559).
- **Multiple close** — click Security: `multi_close: true`, state `multi=x-`.
- **`done: true`** written by the mod once all six tests pass (final
  results.json contains all seven keys).
- **Disabled blocks the interaction** — clicked twice on "Disabled item
  (cannot open)" (screen 490,795 and 500,797): shots before/after are
  **identical** (`px.py diff` → "identical"), results.json unchanged, state
  `dis=none`; the sibling "Enabled item" opens normally (state `dis=e`,
  "This one opens normally." in OCR), so only the disabled item is blocked.
- **Disabled renders dimmed (50%)** — disabled trigger text max brightness 130
  vs enabled 245; disabled chevron `(85,85,90)` vs enabled `(161,161,170)` —
  exactly shadcn's `disabled:opacity-50`.
- **Hover underline** — pointer over trigger-a's label: an 82px underline row
  appears at y229 under the text (diff between far-pointer and hover shots);
  gone with pointer parked elsewhere.
- **Chevron flips on open (shadcn rotate-180)** — closed item: "v" geometry
  (wide at top y219, apex bottom y224); open item: inverted "^" (apex top
  y219, wide bottom y224) at the same x-position.
- **Light theme** — `appearance: "light"` flip: background `ffffff`, item
  border `e4e4e7` (most common border-row color), chevron `71717a`
  (light muted-foreground, exactly), near-black text on white; interaction
  re-verified in light (click → panel text + state `single=a` in OCR), then
  flipped back to dark (background `09090b`).

## Skipped features (with reasons)

- **Row-wide hover area**: hover state styles on the AccordionTrigger are
  ignored (the shell rebuilds it from its description — it logs
  "state styles on a AccordionTrigger are ignored"). The underline hover
  lives on the label element instead, so it underlines only when the pointer
  is over the label text, not the row's full width/padding.
- **Disabled dim via element opacity**: `.opacity(0.5)` is ignored on the
  item part, the trigger, AND the label/chevron children. Dimming is painted
  as a 50%-alpha text color (`with_alpha(token, 0.5)`) on the label and the
  chevron instead — visually equivalent, but the caller-supplied `icon` is
  recolored when `disabled` is set.
- **Open/close slide/chevron-rotation animation**: no transition/rotation API
  exists for elements (chevron "rotation" is a down/up icon swap). Would need
  an animated-property/transition API.
- **`keepMounted`** is exposed and passed through to
  `AccordionPanel.keep_mounted`, but not independently visually verified —
  a shut panel looks the same whether kept mounted or not; the observable
  difference (retained scroll/caret) needs a scrollable/typed panel content
  the mini does not include.

## Runtime facts discovered (for the coordinator / other groups)

1. **`AccordionHeader` d.ts mismatch**: typed as a construct signature
   `{ new(trigger: Element): Element }` but the runtime exposes a `new`
   property (calling `new AccordionHeader(x)` throws "not a constructor").
   Worked around with a documented cast to `{ new: (trigger) => Element }`.
2. **`.flex()` needs `.flex_row()`**: `flex()` alone does not pick a
   direction — children stack vertically. (General gpui fact; bit us here.)
3. **Part/trigger styling quirks**: `border_b` on `AccordionItem` IS honored,
   but `opacity` on item/trigger/children is not, and state styles
   (hover/active) on `AccordionTrigger` are ignored with a logged warning.
4. **Width measurement**: under a `size_full` ancestor with padding, the
   accordion parts measured to the ancestor's OUTER width (right padding
   eaten, 24px horizontal overflow). With an explicit width on the container
   (`root.size_full().w(940)`) children fit the content box exactly. The
   mini-demo constrains its root width for this reason; worth knowing for
   the real demo bundle.
5. **svg asset paths** resolve against the app home as
   `mods/<mod>/<file>.svg` — a bare filename or an unprefixed
   `<mod>/<file>.svg` silently renders nothing. The mini ships
   `chevron-down.svg` / `chevron-up.svg` (lucide geometry) in its mod folder.

## tokens.ts / index.ts needs

- tokens.ts: **none** — all colors resolve through `tokens()` today.
- index.ts suggestion:
  ```ts
  export { shadAccordion as Accordion, shadAccordionItem as AccordionItem,
            shadAccordionTrigger as AccordionTrigger,
            shadAccordionContent as AccordionContent } from "./accordion";
  export type { AccordionOptions, AccordionItemOptions, AccordionTriggerOptions,
                AccordionContentOptions, HandlerCx } from "./accordion";
  ```
  (`accordion.ts` also re-exports `tokens`/`with_alpha` so the standalone
  mini bundle can import them — index.ts need not repeat those exports.)
