// otp-link mini-demo — every variant of InputOTP and Link, plus interaction
// tests that flip booleans in <appHome>/data/results.json so behavior can be
// verified without eyes.
//
// Test script (xdotool, after finding cell geometry from a shot):
//   1. click main OTP, type 123456        -> otp_change, otp_typing, otp_complete
//   2. backspace x2                      -> otp_backspace
//   3. click masked OTP, type 9          -> otp_masked_typing
//   4. click disabled OTP, type 7         -> otp_disabled_fired stays ABSENT
//   5. click the herdr.dev link           -> link_click
//   6. click the disabled link            -> link_disabled_fired stays ABSENT
import { View, div } from "gpui-kit";
import { h_flex, v_flex, OtpState } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadInputOTP as InputOTP, shadLink as Link, tokens as t,
} from "./herdr-shadcn.js";

export default class Mini extends View {
  init(props, cx) {
    this.state = { code: "", masked: "424242" };
    this.results = {};

    // Retained state, created once in init (never in render).
    this.otp6 = OtpState.new(6);
    this.otp4 = OtpState.new(4, { value: "1234" });
    this.otpMasked = OtpState.new(6, { value: "424242", masked: true });
    this.otpDisabled = OtpState.new(6, { value: "000000" });
    this.otpInvalid = OtpState.new(6, { value: "12" });

    this.prevLen = 0;
    this.otp6.on("change", (_e, hcx) => {
      const len = this.otp6.value().length;
      this.state.code = this.otp6.value();
      if (len >= 1) this.pass("otp_change", hcx);
      if (len === 3) this.pass("otp_typing", hcx);
      if (len < this.prevLen) this.pass("otp_backspace", hcx);
      // Base-layer quirk (probed live: change events at lens 1,2,3,2,1 for
      // 3 digits + 3 backspaces): the edit that empties the code fires no
      // change event, so len 0 is never observed — backspace is proven by
      // the shrinking lengths instead.
      this.prevLen = len;
      hcx.notify();
    });
    this.otp6.on("complete", (_e, hcx) => {
      this.state.code = this.otp6.value();
      this.pass("otp_complete", hcx);
      hcx.notify();
    });
    this.otpMasked.on("change", (_e, hcx) => {
      this.state.masked = this.otpMasked.value();
      this.pass("otp_masked_typing", hcx);
      hcx.notify();
    });
    // Canary: a change from the disabled code means typing got through.
    this.otpDisabled.on("change", (_e, hcx) => {
      this.results["otp_disabled_fired"] = true;
      this.flush();
      hcx.notify();
    });

    readTextFile(appHome() + "/data/results.json")
      .then((c) => {
        // readTextFile resolves null when the file is missing — JSON.parse(null)
        // would yield null and poison this.results, so guard before parsing.
        if (c) {
          this.saved = c;
          try { const parsed = JSON.parse(c); if (parsed) this.results = parsed; } catch {}
        }
      })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    this.checkDone();
    this.flush();
    cx.notify();
  }

  checkDone() {
    const needed = [
      "otp_change", "otp_typing", "otp_complete", "otp_backspace",
      "otp_masked_typing", "link_click", "link_child_click",
    ];
    if (needed.every((k) => this.results[k] === true)) this.results["done"] = true;
  }

  // Writes are serialized: a second pass() in the same tick must not race
  // the first write's expected-snapshot (writeTextFile replaces, it does not
  // append), so pending writes chain and a dirty flag re-flushes at the end.
  flush(retried) {
    if (this.pending) { this.dirty = true; return; }
    this.dirty = false;
    const next = JSON.stringify(this.results, null, 1);
    const snap = this.saved;
    this.pending = writeTextFile(appHome() + "/data/results.json", next, snap)
      .then(() => {
        this.saved = next;
        this.pending = null;
        if (this.dirty) this.flush();
      })
      .catch(() => {
        if (retried) { this.pending = null; return; }
        readTextFile(appHome() + "/data/results.json")
          .then((c) => { this.saved = c; })
          .catch(() => { this.saved = null; })
          .then(() => { this.pending = null; this.flush(true); });
      });
  }

  render(cx) {
    const s = this.state;
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("OTP & Link"),

        v_flex().id("otp").gap(12).children([
          div().text_lg().font_semibold().child("InputOTP"),
          h_flex().gap(32).items_center().children([
            v_flex().gap(4).children([
              div().text_xs().text_color(t().muted_foreground).child("main (type 123456, backspace back)"),
              InputOTP({ state: this.otp6, aria: "one-time code" }),
            ]),
            v_flex().gap(4).children([
              div().text_xs().text_color(t().muted_foreground).child("masked"),
              InputOTP({ state: this.otpMasked }),
            ]),
            v_flex().gap(4).children([
              div().text_xs().text_color(t().muted_foreground).child("disabled"),
              InputOTP({ state: this.otpDisabled, disabled: true, aria: "disabled code" }),
            ]),
            v_flex().gap(4).children([
              div().text_xs().text_color(t().muted_foreground).child("invalid"),
              InputOTP({ state: this.otpInvalid, invalid: true }),
            ]),
          ]),
          h_flex().gap(32).items_center().children([
            v_flex().gap(4).children([
              div().text_xs().text_color(t().muted_foreground).child("4-digit, prefilled"),
              InputOTP({ state: this.otp4, cellSize: 32, gap: 6 }),
            ]),
            div().text_sm().text_color(t().muted_foreground)
              .child("main code: '" + (s.code || "…") + "'  masked value: '" + s.masked + "'"),
          ]),
        ]),

        v_flex().id("link").gap(12).children([
          div().text_lg().font_semibold().child("Link"),
          h_flex().gap(32).items_center().children([
            Link({ id: "l1", href: "https://herdr.dev", label: "herdr.dev", aria: "herdr home page" })
              .on_click((_e, hcx) => this.pass("link_click", hcx)),
            // l3 before l2: a Link whose `child` is a bare div gets an element
            // box ~50px wider than its text (observed live — see the report),
            // so the wide child link goes last to keep the others clickable.
            Link({ id: "l3", href: "https://herdr.dev", label: "disabled", disabled: true, aria: "disabled link" })
              .on_click((_e, hcx) => {
                this.results["link_disabled_fired"] = true;
                this.flush();
                hcx.notify();
              }),
            Link({ id: "l2", href: "https://herdr.dev", child: div().child("custom child link"), aria: "child link" })
              .on_click((_e, hcx) => this.pass("link_child_click", hcx)),
          ]),
        ]),
      ]);
  }
}
