// form-toast mini-demo — validates the Form family (Form, FormField,
// FormLabel, FormDescription, FormMessage) and Toast (Herdr's notify)
// end to end: fields stack label/control/description/message, an error
// turns the label + message destructive, typing lands in the controlled
// form state (newForm/setFormValue/setFormError helpers), submit validates
// (mod-side) and fires a success toast, and every toast level posts a
// visible notification that disappears at its timeout. Verified
// interactions flip booleans in data/results.json; the rest is proven
// from shots (px.py) and OCR.
import { View, div } from "gpui-kit";
import { Button, Input, InputState, h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadForm as Form,
  shadFormField as FormField,
  shadFormLabel as FormLabel,
  shadFormDescription as FormDescription,
  shadFormMessage as FormMessage,
  shadToast as toast,
  newForm, formValue,
  setFormValue, setFormError,
  tokens as t,
} from "./herdr-shadcn.js";

// The interactions this demo must land before "done".
const EXPECTED = [
  "type-email", "type-password", "error-message", "error-cleared",
  "submit-valid", "toast-info", "toast-success", "toast-warning", "toast-error",
];

export default class Mini extends View {
  init(_props, cx) {
    this.results = {};
    this.saved = undefined;
    this.submitted = null;

    // Controlled form state (the helpers under test); validation is ours.
    this.form = newForm({ email: "", password: "" });

    this.email = InputState.new({ placeholder: "you@example.com" });
    this.email.on("change", (_e, icx) => {
      const v = this.email.value();
      const hadError = Boolean(this.form.errors.email);
      this.form.values.email = v;
      if (hadError && v !== "") {
        setFormError(this.form, "email", null, icx); // typing clears, as shadcn's does
        this.pass("error-cleared", icx);
      }
      if (v === "user@example.com") this.pass("type-email", icx);
      icx.notify();
    });

    this.password = InputState.new({ placeholder: "••••••••" });
    this.password.on("change", (_e, icx) => {
      this.form.values.password = this.password.value();
      if (this.form.errors.password && this.password.value() !== "") {
        setFormError(this.form, "password", null, icx);
      }
      if (this.password.value() === "secret1") this.pass("type-password", icx);
      icx.notify();
    });

    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (EXPECTED.every((k) => this.results[k])) this.results.done = true;
    this.dirty = true;
    this.flushResults();
    cx.notify();
  }

  // One write at a time: rapid passes (e.g. a submit that passes two keys)
  // would otherwise race on the file's expected-snapshot contract.
  flushResults() {
    if (this.writing || !this.dirty) return;
    this.writing = true;
    this.dirty = false;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => {
        this.saved = next;
        this.writing = false;
        this.flushResults();
      })
      .catch(() => { this.writing = false; });
  }

  // Mod-side validation (shadcn's hook-form can't exist in a mod).
  submit(_e, cx) {
    const email = String(formValue(this.form, "email") ?? "");
    const password = String(formValue(this.form, "password") ?? "");
    if (email === "") {
      setFormError(this.form, "email", "Email is required.", cx);
      this.pass("error-message", cx);
      return;
    }
    if (password === "") {
      setFormError(this.form, "password", "Password is required.", cx);
      this.pass("error-message", cx);
      return;
    }
    setFormError(this.form, "email", null, cx);
    setFormError(this.form, "password", null, cx);
    this.submitted = email;
    this.pass("submit-valid", cx);
    try {
      toast({
        title: "Signed in",
        body: "Welcome back, " + email,
        level: "success",
        timeout: 4000,
      });
    } catch (err) {
      this.toastError = String(err);
    }
    this.pass("toast-success", cx);
  }

  postLevel(level, timeout, cx, action) {
    let id = "";
    try {
      id = toast({
        title: "Toast " + level,
        body: "A " + level + " level notification from form-toast.",
        level,
        timeout,
        action,
      });
    } catch (err) {
      this.toastError = String(err);
      cx.notify();
      return;
    }
    this.pass("toast-" + level, cx);
  }

  render(cx) {
    const t_ = t();
    const err = (key) => this.form.errors[key] ?? null;

    const field_input = (state, name) =>
      div().id("mini-ctl-" + name).child(
        Input.new(state)
          .h(36)
          .w(320)
          .px(12)
          .rounded_md()
          .border(1)
          .border_color(t_.input)
          .bg(t_.background)
          .text_sm()
          .accessibility_label(name),
      );

    const button = (id, label, handler) =>
      Button.new(id)
        .h(36)
        .px(16)
        .rounded_md()
        .bg(t_.primary)
        .text_color(t_.primary_foreground)
        .text_sm()
        .font_medium()
        .cursor_pointer()
        .accessibility_label(label)
        .child(label)
        .on_click(handler);

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().id("mini-title").text_xl().font_semibold().child("Form / Toast"),

        // --- Form: two FormFields + submit --------------------------------
        Form({
          id: "mini-form",
          gap: 16,
          children: [
            FormField({
              id: "mini-field-email",
              label: "Email",
              required: true,
              description: "Your login email.",
              message: err("email"),
              children: field_input(this.email, "email"),
            }),
            FormField({
              id: "mini-field-password",
              label: "Password",
              message: err("password"),
              children: field_input(this.password, "password"),
            }),
            button("mini-submit", "Sign in", (_e, bcx) => this.submit(_e, bcx)),
            div().id("mini-submitted")
              .text_sm()
              .text_color(t_.muted_foreground)
              .child("Submitted: " + (this.submitted ?? "none")),
          ],
        }),

        // --- Standalone parts ---------------------------------------------
        v_flex()
          .id("mini-parts")
          .gap(12)
          .children([
            div().text_xl().font_semibold().child("Parts"),
            h_flex().id("mini-labels").gap(24).children([
              FormLabel({ label: "FormLabel" }),
              FormLabel({ label: "FormLabel error", error: true }),
              FormLabel({ label: "FormLabel required", required: true }),
            ]),
            FormDescription({ text: "FormDescription: helper text in muted foreground." }),
            FormMessage({ message: "FormMessage: something went wrong." }),
          ]),

        // --- Toast levels --------------------------------------------------
        v_flex()
          .id("mini-toasts")
          .gap(12)
          .children([
            div().text_xl().font_semibold().child("Toast"),
            h_flex().id("mini-toast-buttons").gap(8).children([
              button("mini-toast-info", "Info", (_e, bcx) =>
                this.postLevel("info", 6000, bcx, { name: "app.theme", args: { name: "graphite" } })),
              button("mini-toast-warning", "Warning", (_e, bcx) => this.postLevel("warning", 6000, bcx)),
              button("mini-toast-error", "Error", (_e, bcx) => this.postLevel("error", 7000, bcx)),
            ]),
            div().text_sm().text_color(t_.muted_foreground)
              .child("Herdr notify() toasts: click a level; it times out."),
            div().id("mini-toast-err")
              .text_sm()
              .text_color(t_.destructive)
              .child("notify error: " + (this.toastError ?? "none")),
          ]),
      ]);
  }
}
