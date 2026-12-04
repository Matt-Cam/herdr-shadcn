// src/table.ts
import { div } from "gpui-kit";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption
} from "gpui-base";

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

// src/table.ts
function shadTable(opts) {
  const root = Table.new(opts.id).w_full().text_sm().when(opts.aria, (e) => e.accessibility_label(opts.aria));
  const el = root.flex().flex_col().children(opts.children);
  return div().id(opts.id + "-container").w_full().overflow_x_scroll().child(el);
}
function shadTableHeader(opts) {
  return TableHeader.new(opts.id).flex().flex_col().children(opts.children);
}
function shadTableBody(opts) {
  return TableBody.new(opts.id).flex().flex_col().children(opts.children);
}
function shadTableRow(opts) {
  const t = tokens();
  const el = TableRow.new(opts.id, opts.row_index).flex().flex_row().items_center().when(opts.bordered !== false, (e) => e.border_b(1).border_color(t.border)).when(opts.selected === true, (e) => e.bg(t.muted)).children(opts.children);
  if (opts.hoverable !== false && opts.selected !== true) {
    return el.hover((s) => s.bg(with_alpha(t.muted, 0.5)));
  }
  return el;
}
function applyCellStyle(el, s) {
  let e = el.flex().items_center().when(s.width !== void 0, (x) => x.w(s.width).flex_none());
  if (s.width === void 0) e = e.flex_grow(s.grow ?? 1).flex_basis(0);
  if (s.align === "right") return e.justify_end();
  if (s.align === "center") return e.justify_center();
  return e.justify_start();
}
function shadTableHead(opts) {
  const t = tokens();
  const el = applyCellStyle(TableHead.new(opts.id, opts.column_index), opts).h_10().px_2().text_sm().font_medium().text_color(t.foreground).when(
    opts.aria ?? opts.label,
    (e) => e.accessibility_label(opts.aria ?? opts.label)
  );
  return el.child(opts.child ?? opts.label ?? "");
}
function shadTableCell(opts) {
  const t = tokens();
  const el = applyCellStyle(TableCell.new(opts.id, opts.column_index), opts).p_2().text_sm().text_color(t.foreground).when(
    opts.aria ?? opts.label,
    (e) => e.accessibility_label(opts.aria ?? opts.label)
  );
  return el.child(opts.child ?? opts.label ?? "");
}
function shadTableCaption(opts) {
  const t = tokens();
  return TableCaption.new(opts.id ?? "table-caption").mt_4().text_sm().text_color(t.muted_foreground).child(opts.text);
}
function shadDataTable(opts) {
  const t = tokens();
  const clickable = opts.onRowClick !== void 0;
  const headerRow = shadTableRow({
    id: opts.id + "-header-row",
    row_index: 1,
    hoverable: false,
    children: opts.columns.map(
      (col, i) => shadTableHead({
        id: `${opts.id}-head-${col.key}`,
        column_index: i + 1,
        label: col.header,
        align: col.align,
        width: col.width,
        grow: col.grow
      })
    )
  });
  const bodyRows = opts.rows.map((row, r) => {
    const last = r === opts.rows.length - 1;
    const selected = row["selected"] === true;
    const cells = opts.columns.map((col, i) => {
      const value = row[col.key];
      const label = typeof value === "string" ? value : void 0;
      const cell = shadTableCell({
        id: `${opts.id}-cell-${r}-${col.key}`,
        column_index: i + 1,
        // No text child here in the clickable case — the hit-area div below
        // carries the value, otherwise the cell renders it twice.
        label: clickable ? void 0 : label,
        child: clickable || typeof value === "string" ? void 0 : value,
        aria: label,
        align: col.align,
        width: col.width,
        grow: col.grow
      });
      if (!clickable) return cell;
      const hit = div().id(`${opts.id}-hit-${r}-${col.key}`).flex().items_center().w_full().h_full().px_2().py_2().cursor_pointer().when(col.align === "right", (x) => x.justify_end()).when(col.align === "center", (x) => x.justify_center()).on_click((_e, cx) => opts.onRowClick(row, r, cx)).child(value);
      return cell.p(0).child(hit);
    });
    const rowEl = shadTableRow({
      id: `${opts.id}-row-${r}`,
      row_index: r + 1,
      bordered: !last,
      selected,
      children: cells
    });
    if (opts.zebra === true && r % 2 === 1 && !selected) {
      return rowEl.bg(with_alpha(t.muted, 0.34));
    }
    return rowEl;
  });
  return shadTable({
    id: opts.id,
    aria: opts.aria ?? opts.caption,
    children: [
      shadTableHeader({ id: opts.id + "-header", children: [headerRow] }),
      shadTableBody({ id: opts.id + "-body", children: bodyRows }),
      ...opts.caption ? [shadTableCaption({ text: opts.caption })] : []
    ]
  });
}
export {
  shadDataTable,
  shadTable,
  shadTableBody,
  shadTableCaption,
  shadTableCell,
  shadTableHead,
  shadTableHeader,
  shadTableRow
};
