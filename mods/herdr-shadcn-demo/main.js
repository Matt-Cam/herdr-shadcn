// herdr-shadcn demo — every component in every variant, fake data only.
// Writes its interaction state to data/herdr-shadcn-demo.json so an agent
// can verify clicks and typing without reading pixels.
import { View, div, svg } from "gpui-kit";
import { InputState } from "gpui-base";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import { Button, Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Tabs, Input, tokens as t } from "./herdr-shadcn.js";

export default class Demo extends View {
  init() {
    this.clicks = {};
    this.typed = "";
    this.input = InputState.new({ placeholder: "Type here..." });
    this.disabledInput = InputState.new({ placeholder: "disabled", value: "locked" });
    this.input.on("change", (_e, cx) => this.save(cx));
    this.input.on("focus", (_e, cx) => { this.inputFocused = true; cx.notify(); });
    this.input.on("blur", (_e, cx) => { this.inputFocused = false; cx.notify(); });
    readTextFile(appHome() + "/data/herdr-shadcn-demo.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  count(key, cx) {
    this.clicks[key] = (this.clicks[key] ?? 0) + 1;
    this.save(cx);
  }

  save(cx) {
    const next = JSON.stringify({ clicks: this.clicks, typed: this.input ? this.input.value() : "", tab: this.tab ?? 0 }, null, 1);
    writeTextFile(appHome() + "/data/herdr-shadcn-demo.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    return v_flex()
      .id("demo-root")
      .size_full()
      .overflow_scroll()
      .p(24)
      .gap(24)
      .children([
        this.buttonSection(cx),
        this.badgeSection(),
        this.cardSection(cx),
        this.tabsSection(cx),
        this.inputSection(cx),
      ]);
  }

  inputSection(cx) {
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Input"),
        h_flex().gap(8).items_center().children([
          Input({ state: this.input, focused: this.inputFocused === true, aria: "demo input" })
            .w(240)
            .flex_none(),
          Input({ state: this.disabledInput, disabled: true })
            .w(180)
            .flex_none(),
        ]),
        div().text_sm().child(
          "You typed: " + JSON.stringify(this.input ? this.input.value() : ""),
        ),
      ]);
  }

  tabsSection(cx) {
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Tabs"),
        Tabs({
          id: "demo-tabs",
          items: ["Account", "Password", "Settings"],
          selected: this.tab ?? 0,
          onSelect: (i, hcx) => { this.tab = i; this.save(hcx); },
        }),
        div().text_sm().child("Tab " + ((this.tab ?? 0) + 1) + " of 3 is active"),
      ]);
  }

  cardSection(cx) {
    return Card().children([
      CardHeader().children([
        CardTitle("Deploy to production"),
        CardDescription("Fake data: push your project to its live environment."),
      ]),
      CardContent().child(
        div().text_sm().text_color(t().muted_foreground).child(
          "A card is a bordered container for related content. This one shows header, title, description, content and footer parts."),
      ),
      CardFooter().children([
        Button({ id: "card-deploy", label: "Deploy", variant: "outline" })
          .on_click((_e, cx) => this.count("deploy", cx)),
        Button({ id: "card-cancel", label: "Cancel", variant: "ghost" })
          .on_click((_e, cx) => this.count("cancel", cx)),
      ]),
    ]);
  }

  badgeSection() {
    const variants = ["default", "secondary", "destructive", "outline"];
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Badge"),
        h_flex().gap(8).items_center().children(
          variants.map((v) => Badge({ label: v, variant: v })),
        ),
      ]);
  }

  buttonSection(cx) {
    const variants = ["default", "secondary", "destructive", "outline", "ghost", "link"];
    const sizes = ["sm", "default", "lg"];
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Button"),
        h_flex().gap(8).items_center().children(
          variants.map((v) =>
            Button({ id: `btn-${v}`, label: v, variant: v })
              .on_click((_e, cx) => this.count(v, cx)),
          )
        ),
        h_flex().gap(8).items_center().children(
          sizes.map((s) =>
            Button({ id: `btn-size-${s}`, label: s, size: s })
              .on_click((_e, cx) => this.count("size-" + s, cx)),
          )
        ),
        h_flex().gap(8).items_center().children([
          Button({ id: "btn-disabled", label: "disabled", disabled: true }),
          Button({ id: "btn-clicked", label: "clicked " + (this.clicks["clicked"] ?? 0) + "×" })
            .on_click((_e, cx) => this.count("clicked", cx)),
          Button({
            id: "btn-icon",
            size: "icon",
            tooltip: "Done",
            child: svg("herdr-shadcn-demo/check.svg").size(16),
          }).on_click((_e, cx) => this.count("icon", cx)),
        ]),
      ]);
  }
}
