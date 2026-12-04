// Mini-demo for the avatar-progress group: Avatar / AvatarImage /
// AvatarFallback in every size and both sources (image and fallback,
// including a path that does not resolve), and Progress with its fill
// tracking the value. Interactions flip booleans in results.json:
//
//   avatar-fallback-toggle  swapping the toggle avatar's source at runtime
//   progress-advance        each "Advance +25" press moves the value
//   progress-full           the value reaching 100 renders a full bar
//
// Render-only facts (sizes, rounded clip, colors, fill width) are verified
// by the agent through herdr-app shots + tools/px.py. The placeholder
// picture is a solid teal square (avatar.png), so a rendering avatar is a
// teal circle: an avatar whose path does not resolve shows its muted
// fallback instead.
import { View, div } from "gpui-kit";
import { Button, h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadAvatar,
  shadAvatarFallback,
  shadProgress,
  tokens as t,
} from "./herdr-shadcn.js";

const MOD_DIR = "mods/avatar-progress";
const EXPECTED = ["avatar-fallback-toggle", "progress-advance", "progress-full"];

export default class Mini extends View {
  init() {
    this.results = {};
    this.readTextSaved = null;
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});

    // The toggle avatar starts on the picture; the button swaps to initials.
    this.useImage = true;
    // The interactive progress bar starts at 0 and advances 25 per press.
    this.pv = 0;
  }

  pass(name, cx) {
    this.results[name] = true;
    if (EXPECTED.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    const s = t();

    const label = (txt) =>
      div().id("lbl-" + txt.replace(/[^a-z]+/gi, "-").toLowerCase())
        .text_sm().font_medium().text_color(s.foreground).child(txt);

    // gpui-base Button styled like shadcn's secondary button (the library's
    // Button lives in another group's file; this demo only owns this one).
    const demoButton = (id, text) =>
      Button.new(id).h(32).px(12).items_center().justify_center()
        .rounded_md().bg(s.secondary).text_sm().font_medium()
        .text_color(s.secondary_foreground).child(text)
        .cursor_pointer()
        .hover((st) => st.bg(s.accent).text_color(s.accent_foreground));

    // The toggle avatar: picture while useImage, initials otherwise. The
    // ids stay constant so the primitive can keep its identity across the
    // swap (only the options change, exactly like a React re-render).
    const toggleAvatar = shadAvatar(
      this.useImage
        ? { image: MOD_DIR + "/avatar.png", fallback: "CN", size: "lg", aria: "Ada Lovelace" }
        : { fallback: "CN", size: "lg", aria: "Ada Lovelace" },
    );

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .pb(100)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().text_color(s.foreground).child("Avatar Progress"),

        // sizes, on the picture — teal circles 24 / 32 / 40 px
        v_flex().gap(12).children([
          label("avatar image (sm, default, lg)"),
          h_flex().gap(16).items_center().children([
            shadAvatar({ image: MOD_DIR + "/avatar.png", fallback: "SM", size: "sm", aria: "small avatar" }),
            shadAvatar({ image: MOD_DIR + "/avatar.png", fallback: "DF", aria: "default avatar" }),
            shadAvatar({ image: MOD_DIR + "/avatar.png", fallback: "LG", size: "lg", aria: "large avatar" }),
          ]),
        ]),

        // sizes, on the fallback — muted circles with initials
        v_flex().gap(12).children([
          label("avatar fallback (sm, default, lg)"),
          h_flex().gap(16).items_center().children([
            shadAvatar({ fallback: shadAvatarFallback({ child: "AK", textSize: "xs" }), size: "sm", aria: "Amelia Kit" }),
            shadAvatar({ fallback: shadAvatarFallback({ child: "MO" }), aria: "Miles Okafor" }),
            shadAvatar({ fallback: shadAvatarFallback({ child: "LZ" }), size: "lg", aria: "Lena Zimmer" }),
          ]),
        ]),

        // a path that does not resolve draws NOTHING (the fallback only
        // shows when the image slot is absent — verified live); documented
        // so the report can point at it
        v_flex().gap(12).children([
          label("missing image path renders nothing"),
          h_flex().gap(16).items_center().children([
            shadAvatar({ image: MOD_DIR + "/nope.png", fallback: "MX", aria: "missing picture" }),
          ]),
        ]),

        // does image() take an svg? teal-and-yellow answer by pixels
        v_flex().gap(12).children([
          label("svg image path"),
          h_flex().gap(16).items_center().children([
            shadAvatar({ image: MOD_DIR + "/avatar.svg", fallback: "SV", aria: "svg picture" }),
          ]),
        ]),

        // ordinary child drawn after the winning slot — below the circle,
        // outside the round mask (the primitive stacks slot then children)
        v_flex().gap(12).children([
          label("avatar with child below the slot"),
          h_flex().gap(16).items_center().children([
            shadAvatar({
              image: MOD_DIR + "/avatar.png",
              fallback: "DT",
              child: div().id("status-dot").w(10).h(10).rounded_full().bg("#22c55e"),
              aria: "online",
            }),
          ]),
        ]),

        // runtime source swap — the interaction test
        v_flex().gap(12).children([
          label("swap the source at runtime"),
          h_flex().gap(16).items_center().children([
            toggleAvatar,
            demoButton("btn-swap", this.useImage ? "Use initials" : "Use picture")
              .on_click((_e, icx) => {
                this.useImage = !this.useImage;
                this.pass("avatar-fallback-toggle", icx);
              }),
          ]),
        ]),

        // progress: static 40, interactive from 0, full at 100
        v_flex().gap(12).children([
          label("progress 40"),
          shadProgress({ id: "p40", value: 40, aria: "task progress 40 of 100" }),
        ]),

        v_flex().gap(12).children([
          h_flex().gap(16).items_center().children([
            label("progress " + this.pv),
            demoButton("btn-advance", "Advance +25")
              .on_click((_e, icx) => {
                this.pv = Math.min(100, this.pv + 25);
                this.pass("progress-advance", icx);
                if (this.pv >= 100) this.pass("progress-full", icx);
              }),
          ]),
          shadProgress({ id: "pv", value: this.pv, aria: "interactive progress" }),
        ]),

        v_flex().gap(12).children([
          label("progress 100"),
          shadProgress({ id: "p100", value: 100, aria: "complete" }),
        ]),
      ]);
  }
}
