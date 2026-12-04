# Group: form-toast

File: `src/form-toast.ts` — mini-demo: `tools/mini/form-toast/` — validated live in lane 3 (:103), home `/tmp/hs-val-form-toast` (left in place; `data/results.json` from the final clean run):

```json
{ "type-password": true, "error-message": true, "error-cleared": true,
  "type-email": true, "submit-valid": true, "toast-success": true,
  "toast-warning": true, "toast-error": true, "toast-info": true, "done": true }
```

The lane home also contains a copy of the shipped `toast` mod (from
`~/.config/herdr-app/mods/toast`) — `notify()` is displayed by that mod
through the layout root's `"toast"` slot, so it must be present in the app
home for notifications to render.

`herdr-app check` passed on the final bundle (default palette). Live-lane
validation passed in **both** themes (shadcn-dark, shadcn-light) plus a
graphite (stock-theme) legibility pass.

## Form — status: **passed**

shadcn's `<Form>` is a plain `<form>` wrapper; here it is the grid container
fields stack in (`v_flex`, `gap` default 16 like shadcn's space-y-4 forms).
react-hook-form cannot exist in a mod (no hook system, no re-render batching
primitives) — the form *state* is a tiny controlled helper instead (see
below) and validation is the mod's job, exactly as any controlled setup.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Container renders, 4 children (2 fields + submit + status line) stacked | pixel row scan of the live shot: title y109-121, email label y157-165, input y179-213, description y228-236, password label y262-269, password input y288-317, submit y335-370, status y392-399 (`/tmp/ft-final-00-base.png`) |
| Children order preserved (label → control → description → message) | OCR of the error shot reads "Email * / [input] / Your login email. / Email is required." top to bottom (`/tmp/ft-final-01-error.png`) |
| `gap` option honored (16px default) | clean layout: email description bottom (~y243) → password label top (~y262); also structure identical across the whole run's shots |
| aria label option | `accessibility_label` on the root (announced, not drawn — verified by `herdr-app check` structure pass) |

### Public API (options object)

`shadForm({ id: string; children?: Element[]; gap?: number (default 16); aria?: string }): NativeElement`

## FormField — status: **passed**

shadcn's FormItem: `grid gap-2` stacking FormLabel + the control(s) +
FormDescription + FormMessage. A non-null `message` marks the field invalid:
the label switches to destructive AND the message renders under the
description (shadcn's error wiring, controlled by the mod).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Stacks label, control, description and message in order, gap-2 (8px) | row scan: label box ends y165 → input top border y179; description rows y228-236 → message rows y254-261 in the error shot (8px text-box gap) |
| Error state: label turns destructive + message appears | error submit → label avg color `#471212` (destructive `#7f1d1d` AA over bg), message `#451112`; OCR "Email is required."; the whole layout shifts by the inserted message row (diff `ft-final-00`→`ft-final-01`) |
| Error clears when the mod clears it (typing) | typing into the email field → `results "error-cleared": true`; message band empty (0 error pixels, password label back at y262) and label back to `#939491` (foreground AA) (`/tmp/ft-final-02-cleared.png`) |
| Multiple controls (children array) accepted | code path + the Form's children; single-Element is exercised everywhere in the demo |
| `required` passes through to the label | OCR "Email *" and "FormLabel required *" |
| Announced "invalid" state while a message shows | `accessibility_label(... + " invalid")` wired (announced; structure proven by check) |

### Public API (options object)

`shadFormField({ id: string; label?: string; description?: string; message?: string | null; children: Element | Element[]; required?: boolean; aria?: string }): NativeElement`

`message !== null/undefined/""` = error state; validation itself is the
mod's job (shadcn's hook-form cannot exist here — see Form above).

## FormLabel — status: **passed**

text-sm font-medium label, destructive in the error variant, optional
required asterisk (which inherits the label color — shadcn v4 parity, not
a separate destructive color).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Default renders in foreground | avg glyph color `#949590` = `#fafafa` white AA over `#09090b` (subpixel-AA averaged); "FormLabel" OCR'd (`/tmp/ft-40-base.png`) |
| Error variant renders destructive | "FormLabel error" cluster avg `#471112`; email label in error `#471212`; light theme `#e99da0` ≈ `#dc2626` AA over `#ffffff` |
| `required` asterisk renders | OCR "FormLabel required *"; asterisk at x587-590 y471-481 |
| Light theme | label `#959698` avg (dark `#18181b` text AA over white), border/typography unchanged |
| Stock theme (graphite) legibility | OCR "Form / Toast", "Email *" readable; label avg `#909291` on `#17191d` (`/tmp/ft-73-graphite.png`) |

### Public API (options object)

`shadFormLabel({ label?: string; child?: Element; error?: boolean; required?: boolean; aria?: string }): NativeElement`

## FormDescription — status: **passed**

text-sm muted-foreground helper text under the control.

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Renders under the control in muted foreground | "Your login email." rows y228-236, avg `#53555a` = `#a1a1aa` muted-foreground AA; standalone "FormDescription: helper text…" avg `#55565b`; light `#bbb9be` ≈ `#71717a`; graphite `#3d3f43` (dim fallback, visibly dimmer than the label `#909291`) |
| `child` option (arbitrary content) | code path, type-checked; exercised by FormField's internal use of the text path |

### Public API (options object)

`shadFormDescription({ text?: string; child?: Element; aria?: string }): NativeElement`

## FormMessage — status: **passed**

text-sm font-medium destructive validation message; renders only when a
message exists (shadcn renders nothing when clean — here an empty, unstyled
div, which takes no space).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Renders in destructive | "Email is required." avg `#451112` (dark), `#ea9ea0` ≈ `#dc2626` (light); standalone "FormMessage: something went wrong." avg `#431112` / light `#eba3a3` |
| Absent when message is null | clean shots: no pixels in the message band (cleared shot has 0 message pixels; password label sits directly at y262) |
| Appears/disappears with the field's error state | shots + diff across the error → cleared sequence |

### Public API (options object)

`shadFormMessage({ message?: string | null; child?: Element; aria?: string }): NativeElement`

## Form state helper — status: **passed** (documented substitute for hook-form)

| Feature | Verified how (evidence) |
|---|---|
| `newForm` + `setFormValue` + `formValue` | typing lands in `form.values` and the status line / submit read it back: `results "type-email"` + `"type-password"`; valid submit read `user@example.com` from `formValue` → `results "submit-valid"` + OCR "Submitted: user@example.com" |
| `setFormError` + `formError` drive the error state | submit with empty email → `setFormError` → label+message flip destructive (`results "error-message"`); typing → mod clears it (`"error-cleared"`) |

### Public API

`newForm(initial?: Record<string, unknown>): ShadFormState`,
`formValue(form, key): unknown`,
`formError(form, key): string | null`,
`setFormValue(form, key, value, cx): void`,
`setFormError(form, key, message | null, cx): void` — both setters call
`cx.notify()`. `ShadFormState = { values: Record<string, unknown>; errors: Record<string, string | null> }`.
Validation is the mod's job (shadcn's react-hook-form cannot exist in the
mod runtime — no hooks, no form context primitives).

## Toast — status: **passed** (wraps herdr `notify()`)

Herdr's `notify()` IS the runtime's toast: the shell opens an overlay with
the layout-root's chosen `toast` mod (default: the shipped one) in the
window's bottom-right corner, with a level dot, title, body, timeout and a
click action. `shadToast` is the typed door to it, not a redrawn imitation
(no component can restyle another mod's overlay).

### Feature checklist

| Feature | Verified how (evidence) |
|---|---|
| Fires from a click (returns id, no throw) | `results "toast-success"/"toast-warning"/"toast-error"/"toast-info"`; "notify error: none" OCR'd in the demo |
| Toast renders (title) | OCR bottom-right corner: "Signed in" (success), "Toast warning", "Toast error", "Toast info" (`ft-final-03/05/07/09`) |
| Toast renders (body) | ASCII/pixel scan shows the muted body line under the 13px title inside the 18px-padded panel (y 732-740 dark) |
| Level dot per level | dot sampled at (947,727): success `#3b82f6` (theme `done`), warning `#e5e7eb` (`working`), error `#ef4444` (`blocked`), info `#27272a` (`accent`) — distinct per posted level |
| `timeout` expires the toast | toast gone after its timeout: corner region (x 924-1262, y 690-770) reverts — diffs `ft-final-09`→`10` (info, 6000 ms) = 1289 px confined to that box; same for success/warning/error pairs |
| `action` runs a Herdr command on click | info toast posted with `action { name: "app.theme", args: { name: "graphite" } }`; clicking the toast dismissed it (diff confined to the toast box) AND flipped the live theme to graphite (bg `#09090b`→`#17191d` in `/tmp/ft-90-action.png`) |
| Light theme | "Toast warning" OCR + expiry diff in `ft-61`→`ft-62` (light) |
| All four levels | the four buttons, each posted, OCR'd and timed out |

### Public API (options object)

`shadToast(n: { title: string; body?: string; level?: "info" | "success" | "warning" | "error"; timeout?: number /*milliseconds*/; icon?: string; action?: { name: string; args?: Record<string, unknown> } }): string`

Call from event handlers, not `render` (the shell opens an overlay).
The visual style is the toast mod's (replaceable via the layout root's
`"toast"` key) — Sonner's richColors / JSX actions / position options are
not portable to this mechanism; `action` runs a Herdr command instead.

### Not applicable / smaller than shadcn (noted, not skips)

1. **Form is not hook-form.** shadcn's Form wires react-hook-form (register,
   resolver, form state). A mod has no hook system; the controlled helper +
   mod-owned validation is the honest equivalent. Needed API for more: a
   script-side form-context primitive with validation schemas.
2. **Toast look is the shell's.** A component library cannot restyle another
   mod's overlay; mods that want a custom look replace the `toast` mod
   (layout root `"toast": "<mod>"`) — same mechanism shadcn replaces Sonner's
   toaster.
3. **No hover/focus/disabled states on the Form family** — they are text and
   layout parts; shadcn's `peer-disabled` pointer-events styling would need
   a peer/focus-primitive link between control and label that doesn't exist
   as an element method (the mod passes `disabled` to its own controls).

### Runtime facts learned (for other groups / README)

- **`notify()`'s `timeout` is in MILLISECONDS** (`b expects timeout to be a
  number of milliseconds, or null to keep the toast until dismissed` — app
  strings). The d.ts doesn't say; seconds make toasts invisible.
- Notifications are shown by the layout root's `"toast"` mod (default the
  shipped `toast`, which must exist in the app home — a bare lane home
  renders nothing). An unknown mod name logs a warning and falls back.
- The toast overlay renders in the window's bottom-right, above pane content
  and above `window`-kind overlays (matches the overlays group's finding).
- Clicking a toast runs its `action` via `run(name, args)` — any `herdr-app`
  command — then closes (verified live via `app.theme`).
- `app.theme <name>` respects the appearance gate: `shadcn-light` under
  `appearance: dark` does not switch the render (the appearance setting
  drives the light/dark render; both shadcn themes must be selectable under
  their matching appearance).
- `writeTextFile`'s expected-snapshot contract races when two writes land in
  one handler: the second write with a stale/null snapshot against an
  existing file silently fails. Coalesce results writes (one write in
  flight, flush the latest state on completion) — pattern now in the
  form-toast mini.
- `herdr-app check` drops a `gpui-kit.d.ts` + `jsconfig.json` copy into the
  checked mod folder (removed from the repo copy; they regenerate on every
  check).

### Needs for the coordinator

- `src/index.ts`: add
  `export { shadForm as Form, shadFormField as FormField, shadFormLabel as FormLabel, shadFormDescription as FormDescription, shadFormMessage as FormMessage, shadToast as Toast, newForm, formValue, formError, setFormValue, setFormError } from "./form-toast";`
  `export type { FormOptions, FormFieldOptions, FormLabelOptions, FormDescriptionOptions, FormMessageOptions, ToastOptions, ToastLevel, ShadFormState } from "./form-toast";`
- No tokens.ts changes needed (all colors resolve from the existing shadcn
  theme tokens; stock fallbacks verified live under graphite).
- Optional README notes: (1) Toast is `notify()`-based — mods restyle toasts
  by replacing the shell's `toast` mod, not via component options; (2) the
  form helper is controlled — validation lives in the mod.
