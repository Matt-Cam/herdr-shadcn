// herdr-shadcn Form / Toast: shadcn/ui's form layout layer plus Herdr's
// own toast, wrapped.
//
// shadcn's Form is react-hook-form wired to Radix field parts; there is no
// hook-form in a mod, so this ships the layout layer exactly as shadcn
// stacks it — FormField = grid gap-2 of FormLabel + control(s) +
// FormDescription + FormMessage — and a tiny controlled state helper
// (`newForm` + `setFormValue`/`setFormError`). Validation itself stays the
// mod's job, as in any controlled setup.
//
// Toast wraps Herdr's `notify()`: the runtime's shell already shows posted
// notifications through the replaceable `toast` mod (title, body, level dot,
// timeout, click-to-action) — that IS the toast system, so this factory is
// the typed door to it, not a redrawn imitation.

import { h_flex, v_flex } from "gpui-base";
import { div } from "gpui-kit";
import type { Context, Element, NativeElement } from "gpui-kit";
import { notify } from "herdr";
import { tokens } from "./tokens";

// Re-exported so a group bundle imported as ./herdr-shadcn.js keeps
// `tokens`/`with_alpha` available to the mod (see other groups).
export { tokens, with_alpha } from "./tokens";

// ---------------------------------------------------------------------------
// Form state helper (controlled; the mod owns it)
// ---------------------------------------------------------------------------

/** Controlled form state: current values + per-field error messages. */
export interface ShadFormState {
  values: Record<string, unknown>;
  errors: Record<string, string | null>;
}

/** Creates the form state object. Call once in `init` (or any handler). */
export function newForm(initial?: Record<string, unknown>): ShadFormState {
  return { values: { ...(initial ?? {}) }, errors: {} };
}

/** Reads one field's current value. */
export function formValue(form: ShadFormState, key: string): unknown {
  return form.values[key];
}

/** Writes one field's value and repaints. */
export function setFormValue(
  form: ShadFormState,
  key: string,
  value: unknown,
  cx: Context,
): void {
  form.values[key] = value;
  cx.notify();
}

/**
 * Writes one field's error message (`null` clears it) and repaints.
 * The mod decides when a field is invalid — this only stores it.
 */
export function setFormError(
  form: ShadFormState,
  key: string,
  message: string | null,
  cx: Context,
): void {
  form.errors[key] = message;
  cx.notify();
}

/** Reads one field's error message (`null` when the field is clean). */
export function formError(form: ShadFormState, key: string): string | null {
  return form.errors[key] ?? null;
}

// Local: a text node in its own div so text styles land on the text itself.
function div_text(s: string): NativeElement {
  return div().child(s);
}

// ---------------------------------------------------------------------------
// Form / FormField / FormLabel / FormDescription / FormMessage
// ---------------------------------------------------------------------------

export interface FormOptions {
  /** Component id (required by the runtime). */
  id: string;
  /** The fields (or anything else) inside the form. */
  children?: Element[];
  /** Vertical gap in px between the children (shadcn examples space-y-4/6). */
  gap?: number;
  /** Screen-reader label for the whole form. */
  aria?: string;
}

/** shadcn `<Form>`: the grid container fields are stacked in. */
export function shadForm(opts: FormOptions): NativeElement {
  let e = v_flex().id(opts.id).gap(opts.gap ?? 16);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e.children(opts.children ?? []);
}

export interface FormFieldOptions {
  /** Component id (required by the runtime). */
  id: string;
  /** Text for the field's label (shadcn FormLabel). */
  label?: string;
  /** Helper text under the control (shadcn FormDescription). */
  description?: string;
  /**
   * Error message under the description (shadcn FormMessage). A non-null
   * message also switches the label to the error (destructive) style.
   */
  message?: string | null;
  /** The control(s) between the label and the description. */
  children: Element | Element[];
  /** Appends the required asterisk marker to the label. */
  required?: boolean;
  /** Screen-reader label for the field. */
  aria?: string;
}

/** shadcn `<FormField>`: label + control(s) + description + message, gap-2. */
export function shadFormField(opts: FormFieldOptions): NativeElement {
  const error = Boolean(opts.message);
  const controls: Element[] = Array.isArray(opts.children)
    ? opts.children
    : [opts.children];

  const parts: Element[] = [];
  if (opts.label !== undefined) {
    parts.push(
      shadFormLabel({
        label: opts.label,
        error,
        required: opts.required,
        aria: opts.aria ? opts.aria + " label" : undefined,
      }),
    );
  }
  parts.push(...controls);
  if (opts.description !== undefined) {
    parts.push(shadFormDescription({ text: opts.description }));
  }
  if (opts.message) {
    parts.push(shadFormMessage({ message: opts.message }));
  }

  return v_flex()
    .id(opts.id)
    .gap(8)
    .when(Boolean(opts.message), (el) =>
      el.accessibility_label((opts.aria ?? opts.label ?? "form field") + " invalid"))
    .children(parts) as NativeElement;
}

export interface FormLabelOptions {
  /** The label text; use `child` for arbitrary content instead. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label text. */
  child?: Element;
  /** Error variant: destructive text (shadcn's data-[error=true] label). */
  error?: boolean;
  /** Appends the required asterisk (shadcn's required label marker; inherits the label color). */
  required?: boolean;
  /** Screen-reader label; defaults to the label text. */
  aria?: string;
}

/** shadcn `<FormLabel>`: text-sm font-medium, destructive when in error. */
export function shadFormLabel(opts: FormLabelOptions): NativeElement {
  const t = tokens();
  let e = (opts.required
    ? h_flex().gap(2).children([
        opts.child ?? div_text(opts.label ?? ""),
        div_text(" *"),
      ])
    : opts.child ?? div_text(opts.label ?? ""))
    .text_sm()
    .font_medium()
    .text_color(opts.error ? t.destructive : t.foreground);
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label!);
  }
  return e;
}

export interface FormDescriptionOptions {
  /** The helper text; use `child` for arbitrary content instead. */
  text?: string;
  /** Arbitrary content instead of (not beside) the text. */
  child?: Element;
  /** Screen-reader label. */
  aria?: string;
}

/** shadcn `<FormDescription>`: text-sm muted-foreground helper text. */
export function shadFormDescription(opts: FormDescriptionOptions): NativeElement {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.text ?? ""))
    .text_sm()
    .text_color(t.muted_foreground);
  if (opts.aria ?? opts.text) e = e.accessibility_label(opts.aria ?? opts.text!);
  return e;
}

export interface FormMessageOptions {
  /** The error text; `null`/undefined renders an empty slot (shadcn renders nothing). */
  message?: string | null;
  /** Arbitrary content instead of (not beside) the message text. */
  child?: Element;
  /** Screen-reader label. */
  aria?: string;
}

/** shadcn `<FormMessage>`: text-sm font-medium destructive validation text. */
export function shadFormMessage(opts: FormMessageOptions): NativeElement {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.message ?? ""))
    .text_sm()
    .font_medium()
    .text_color(t.destructive);
  if (opts.aria ?? opts.message) {
    e = e.accessibility_label(opts.aria ?? opts.message!);
  }
  return e;
}

// ---------------------------------------------------------------------------
// Toast
// ---------------------------------------------------------------------------

export type ToastLevel = "info" | "success" | "warning" | "error";

export interface ToastOptions {
  title: string;
  body?: string;
  level?: ToastLevel;
  /** Milliseconds the notification stays on screen (shell contract; `null` keeps it until dismissed). */
  timeout?: number;
  /** Optional icon path (resolved like any image, mod-folder relative). */
  icon?: string;
  /** Herdr command the toast runs when clicked (e.g. `{ name: "agent.focus", args: { id } }`). */
  action?: { name: string; args?: Record<string, unknown> };
}

/**
 * shadcn/ui's Sonner-style toast, on Herdr's own notification system.
 * Posts through `notify()` and returns the notification id. The shell
 * renders it (title, body, level dot, timeout) via the replaceable
 * `toast` mod and runs its `action` when clicked. Call from event
 * handlers, not `render`.
 */
export function shadToast(n: ToastOptions): string {
  return notify({
    title: n.title,
    body: n.body,
    level: n.level,
    timeout: n.timeout,
    icon: n.icon,
    action: n.action,
  });
}
