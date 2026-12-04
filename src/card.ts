// herdr-shadcn Card: shadcn/ui's bordered content container with header,
// title, description, content and footer parts. All are plain styled
// elements — Card itself carries the border, radius and card background.

import { div } from "gpui-kit";
import type { Color } from "gpui-kit";
import type { Element } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { tokens } from "./tokens";

export interface CardOptions {
  id?: string;
  padding?: boolean;
}

export function shadCard(opts: CardOptions = {}) {
  const t = tokens();
  return v_flex()
    .id(opts.id ?? "card")
    .gap(8)
    .rounded_xl()
    .border(1)
    .border_color(t.border)
    .bg(t.card)
    .text_color(t.card_foreground)
    .p(opts.padding === false ? 0 : 24)
    .shadow_sm();
}

export function shadCardHeader() {
  return v_flex().id("card-header").gap(2).flex_none();
}

export function shadCardTitle(text: string) {
  const t = tokens();
  return div()
    .id("card-title")
    .text_base()
    .font_semibold()
    .text_color(t.card_foreground)
    .line_height(20)
    .child(text);
}

export function shadCardDescription(text: string) {
  const t = tokens();
  return div()
    .id("card-description")
    .text_sm()
    .text_color(t.muted_foreground)
    .child(text);
}

export function shadCardContent() {
  return v_flex().id("card-content").gap(8).pt(8).flex_1();
}

export function shadCardFooter() {
  return h_flex().id("card-footer").gap(8).pt(8).flex_none().items_center();
}
