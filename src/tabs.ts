// herdr-shadcn Tabs: shadcn/ui's (New York) pill-style tab bar on gpui-base's
// controlled Tabs/Tab primitives. The bar holds no selection of its own —
// the mod keeps the index and passes it back in, exactly like gpui-base.

import { Tabs, Tab } from "gpui-base";
import type { NativeElement } from "gpui-kit";
import { tokens } from "./tokens";

export interface TabsOptions {
  /** Component id (one per tab bar). */
  id: string | number;
  /** Tab labels. */
  items: string[];
  /** Index of the selected tab, or -1 for none. */
  selected: number;
  /** Called with the new index when a tab is activated. */
  onSelect: (index: number, cx: unknown) => void;
}

export function shadTabs(opts: TabsOptions): NativeElement {
  const t = tokens();
  return Tabs.new(opts.id)
    .flex()
    .flex_none()
    .items_center()
    .gap(2)
    .rounded_md()
    .bg(t.muted)
    .p(4)
    .children(
      opts.items.map((label, i) =>
        Tab.new(i)
          .selected(opts.selected === i)
          .set_position(i + 1, opts.items.length)
          .flex_none()
          .px(12)
          .py(5)
          .rounded_sm()
          .text_sm()
          .font_medium()
          .text_color(opts.selected === i ? t.foreground : t.muted_foreground)
          .when(opts.selected === i, (el) => el.bg(t.background))
          .cursor_pointer()
          .hover((s) =>
            s.text_color(t.foreground).when(opts.selected !== i, (e) => e.bg(t.accent)),
          )
          .on_click((_e, hcx) => opts.onSelect(i, hcx))
          .child(label),
      ),
    );
}
