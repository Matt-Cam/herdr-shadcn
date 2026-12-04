// styled-basics mini-demo — Label, Separator, Skeleton, Alert (Title/
// Description), Breadcrumb (Item/Separator), AspectRatio.
// The group is non-interactive by design; the one wired interaction is a
// breadcrumb link click, which flips `crumb_clicked` in results.json so
// the click path is provable without eyes. `rendered` flips on first
// render (guarded against `herdr-app check`, which still runs init).
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome, checking } from "herdr";
import {
  shadLabel,
  shadSeparator,
  shadSkeleton,
  shadAlert,
  shadAlertTitle,
  shadAlertDescription,
  shadBreadcrumb,
  shadBreadcrumbItem,
  shadBreadcrumbSeparator,
  interleaveBreadcrumbItems,
  shadAspectRatio,
  tokens as shadTokens,
} from "./herdr-shadcn.js";

export default class Mini extends View {
  init(props, cx) {
    this.results = {};
    this.expected = ["rendered", "crumb_clicked"];
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
    // "rendered" flips from a timer (its own cx), never from render:
    // calling cx.notify() during a render pass breaks the live view (a
    // headless check skips it, because checking() is true — which hid it).
    if (!checking()) cx.timer.after(400, (tcx) => this.pass("rendered", tcx));
  }

  pass(name, cx, ok = true) {
    if (!ok) return;
    this.results[name] = true;
    if (this.expected.every((k) => this.results[k])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  section(title) {
    const t = shadTokens();
    return div().text_xl().font_semibold().child(title).mb(4).mt(8);
  }

  render(cx) {
    const t = shadTokens();
    return v_flex()
      .id("mini-root")
      .size_full()
      .p(24)
      .gap(24)
      .overflow_scroll()
      .children([
        div().text_2xl().font_semibold().child("styled-basics"),

        this.section("Label"),
        h_flex().items_center().gap(16).children([
          shadLabel({ label: "Email address" }),
          shadLabel({ label: "Given name" }),
          shadLabel({ child: shadSkeleton({ w: 60, h: 10, id: "label-skel" }) }),
        ]),

        this.section("Separator"),
        // horizontal: full-width 1px rule
        shadSeparator({ id: "sep-h" }),
        // vertical: h_full resolves against the parent's rendered height, so
        // the row needs flex_none for its own h(48) to be honored
        h_flex()
          .id("sep-v-row")
          .flex_none()
          .h(48)
          .gap(24)
          .items_center()
          .children([
            shadLabel({ label: "Left" }),
            shadSeparator({ id: "sep-v", orientation: "vertical" }),
            shadLabel({ label: "Right" }),
          ]),

        this.section("Skeleton"),
        shadSkeleton({ id: "skel-text", h: 10 }),
        shadSkeleton({ id: "skel-half", w: 400, h: 10 }),
        h_flex().id("skel-card").gap(12).children([
          shadSkeleton({ id: "skel-circle", w: 48, h: 48, circle: true }),
          v_flex().gap(8).flex_1().children([
            shadSkeleton({ id: "skel-title", h: 12 }),
            shadSkeleton({ id: "skel-line", h: 10 }),
            shadSkeleton({ id: "skel-line2", w: 480, h: 10 }),
          ]),
        ]),

        this.section("Alert"),
        shadAlert({
          id: "alert-default",
          children: [
            shadAlertTitle({ label: "Default alert title" }),
            shadAlertDescription({ label: "Default alert description text" }),
          ],
        }),
        shadAlert({
          id: "alert-destructive",
          variant: "destructive",
          icon: div()
            .id("alert-icon")
            .flex_none()
            .w(16)
            .h(16)
            .items_center()
            .justify_center()
            .text_sm()
            .font_semibold()
            .child("!"),
          children: [
            shadAlertTitle({ label: "Destructive alert title", variant: "destructive" }),
            shadAlertDescription({ label: "Destructive alert description", variant: "destructive" }),
          ],
        }),

        this.section("Breadcrumb"),
        shadBreadcrumb({
          id: "crumbs",
          children: interleaveBreadcrumbItems([
            { label: "Docs" },
            { label: "Components", on_click: (icx) => this.pass("crumb_clicked", icx) },
            { label: "Styled basics" },
          ]),
        }),
        // manually composed: icon-free separator variant with a "/" child
        shadBreadcrumb({
          id: "crumbs-manual",
          children: [
            shadBreadcrumbItem({ label: "Home", on_click: (icx) => this.pass("crumb_clicked", icx) }),
            shadBreadcrumbSeparator({ child: div().text_sm().child("/") }),
            shadBreadcrumbItem({ label: "Library", page: true }),
          ],
        }),

        this.section("AspectRatio"),
        h_flex().gap(16).items_start().children([
          shadAspectRatio({
            id: "ar-square",
            width: 160,
            ratio: 1,
            child: div()
              .id("ar-square-fill")
              .size_full()
              .bg(t.primary)
              .rounded_md()
              .child(
                h_flex().size_full().items_center().justify_center().child(
                  div().text_sm().font_medium().text_color(t.primary_foreground).child("1:1 (160px)"),
                ),
              ),
          }),
          shadAspectRatio({
            id: "ar-video",
            width: 240,
            ratio: 16 / 9,
            child: div()
              .id("ar-video-fill")
              .size_full()
              .bg(t.muted)
              .rounded_md()
              .border(1)
              .border_color(t.border)
              .child(
                h_flex().size_full().items_center().justify_center().child(
                  div().text_sm().text_color(t.muted_foreground).child("16:9 (240px)"),
                ),
              ),
          }),
        ]),

        div().h(24),
      ]);
  }
}
