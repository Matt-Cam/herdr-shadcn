// src/form-toast.ts
import { h_flex, v_flex } from "gpui-base";
import { div } from "gpui-kit";
import { notify } from "herdr";

// src/tokens.ts
import { theme } from "herdr";
function tokens() {
  const t = theme();
  return {
    background: t.background,
    foreground: t.foreground,
    card: t.card ?? t.popover ?? t.raised,
    card_foreground: t.card_foreground ?? t.foreground,
    popover: t.popover,
    popover_foreground: t.foreground,
    primary: t.primary ?? t.solid,
    primary_foreground: t.primary_foreground ?? t.solid_foreground,
    secondary: t.secondary ?? t.raised,
    secondary_foreground: t.secondary_foreground ?? t.foreground,
    muted: t.secondary ?? t.raised,
    muted_foreground: t.muted_foreground ?? t.dim ?? t.muted,
    accent: t.accent ?? t.hover,
    accent_foreground: t.accent_foreground ?? t.foreground,
    destructive: t.destructive ?? t.blocked,
    destructive_foreground: t.destructive_foreground ?? t.foreground,
    border: t.border,
    input: t.input,
    ring: t.ring
  };
}
function with_alpha(color, alpha) {
  const a = Math.round(alpha * 255).toString(16).padStart(2, "0");
  return (color.length === 9 ? color.slice(0, 7) : color) + a;
}

// src/form-toast.ts
function newForm(initial) {
  return { values: { ...initial ?? {} }, errors: {} };
}
function formValue(form, key) {
  return form.values[key];
}
function setFormValue(form, key, value, cx) {
  form.values[key] = value;
  cx.notify();
}
function setFormError(form, key, message, cx) {
  form.errors[key] = message;
  cx.notify();
}
function formError(form, key) {
  return form.errors[key] ?? null;
}
function div_text(s) {
  return div().child(s);
}
function shadForm(opts) {
  let e = v_flex().id(opts.id).gap(opts.gap ?? 16);
  if (opts.aria) e = e.accessibility_label(opts.aria);
  return e.children(opts.children ?? []);
}
function shadFormField(opts) {
  const error = Boolean(opts.message);
  const controls = Array.isArray(opts.children) ? opts.children : [opts.children];
  const parts = [];
  if (opts.label !== void 0) {
    parts.push(
      shadFormLabel({
        label: opts.label,
        error,
        required: opts.required,
        aria: opts.aria ? opts.aria + " label" : void 0
      })
    );
  }
  parts.push(...controls);
  if (opts.description !== void 0) {
    parts.push(shadFormDescription({ text: opts.description }));
  }
  if (opts.message) {
    parts.push(shadFormMessage({ message: opts.message }));
  }
  return v_flex().id(opts.id).gap(8).when(Boolean(opts.message), (el) => el.accessibility_label((opts.aria ?? opts.label ?? "form field") + " invalid")).children(parts);
}
function shadFormLabel(opts) {
  const t = tokens();
  let e = (opts.required ? h_flex().gap(2).children([
    opts.child ?? div_text(opts.label ?? ""),
    div_text(" *")
  ]) : opts.child ?? div_text(opts.label ?? "")).text_sm().font_medium().text_color(opts.error ? t.destructive : t.foreground);
  if (opts.aria ?? opts.label) {
    e = e.accessibility_label(opts.aria ?? opts.label);
  }
  return e;
}
function shadFormDescription(opts) {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.text ?? "")).text_sm().text_color(t.muted_foreground);
  if (opts.aria ?? opts.text) e = e.accessibility_label(opts.aria ?? opts.text);
  return e;
}
function shadFormMessage(opts) {
  const t = tokens();
  let e = (opts.child ?? div_text(opts.message ?? "")).text_sm().font_medium().text_color(t.destructive);
  if (opts.aria ?? opts.message) {
    e = e.accessibility_label(opts.aria ?? opts.message);
  }
  return e;
}
function shadToast(n) {
  return notify({
    title: n.title,
    body: n.body,
    level: n.level,
    timeout: n.timeout,
    icon: n.icon,
    action: n.action
  });
}
export {
  formError,
  formValue,
  newForm,
  setFormError,
  setFormValue,
  shadForm,
  shadFormDescription,
  shadFormField,
  shadFormLabel,
  shadFormMessage,
  shadToast,
  tokens,
  with_alpha
};
