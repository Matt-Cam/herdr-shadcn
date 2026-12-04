// herdr-shadcn Table family: shadcn/ui's table visuals (new-york v4) on the
// gpui-base semantic table parts (Table/TableHeader/TableBody/TableRow/
// TableHead/TableCell/TableCaption). The primitives are unstyled and carry
// no data source — this file draws the grid, padding, header weight, hover
// and selection exactly the way shadcn does, with every color from tokens().
//
// shadcn source: registry/new-york-v4/ui/table.tsx
//   Table      w-full caption-bottom text-sm (inside a w-full overflow-x-auto container)
//   TableHeader  rows border-b
//   TableBody    last row border-0
//   TableRow     border-b, hover:bg-muted/50, selected:bg-muted
//   TableHead    h-10 px-2 text-left align-middle font-medium text-foreground
//   TableCell   p-2 align-middle
//   TableCaption mt-4 text-sm text-muted-foreground
//
// Runtime notes: no events are wired on table parts, so a clickable row
// puts its handler on a div filling each cell (see shadDataTable); tab_index
// is not honoured on table parts; TableCaption carries no caption role, so
// name the Table root with accessibility_label instead.

import { div } from "gpui-kit";
import type { Context, Element, NativeElement } from "gpui-kit";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "gpui-base";
import { tokens, with_alpha } from "./tokens";

export type TableCellAlign = "left" | "right" | "center";

// ---------------------------------------------------------------------------
// Table — the semantic root, inside shadcn's w-full overflow-x-auto container.
// ---------------------------------------------------------------------------

export interface TableOptions {
  /** Component id, required by gpui-base. */
  id: string;
  /**
   * Accessibility name for the whole table. The visual TableCaption has no
   * caption role, so this is the only way assistive technology hears the
   * table's name.
   */
  aria?: string;
  /** TableHeader / TableBody / TableCaption parts. */
  children: Element[];
}

export function shadTable(opts: TableOptions): NativeElement {
  const root = Table.new(opts.id)
    .w_full()
    .text_sm()
    .when(opts.aria, (e) => e.accessibility_label(opts.aria!));
  const el = root.flex().flex_col().children(opts.children);
  // shadcn's outer <div data-slot="table-container">: full-width, scrolls
  // horizontally when the grid is wider than its box.
  return div().id(opts.id + "-container").w_full().overflow_x_scroll().child(el);
}

// ---------------------------------------------------------------------------
// TableHeader / TableBody — row groups.
// ---------------------------------------------------------------------------

export interface TableGroupOptions {
  id: string;
  /** TableRow parts. */
  children: Element[];
}

export function shadTableHeader(opts: TableGroupOptions): NativeElement {
  return TableHeader.new(opts.id).flex().flex_col().children(opts.children);
}

export function shadTableBody(opts: TableGroupOptions): NativeElement {
  return TableBody.new(opts.id).flex().flex_col().children(opts.children);
}

// ---------------------------------------------------------------------------
// TableRow — border-b, hover:bg-muted/50, selected:bg-muted.
// ---------------------------------------------------------------------------

export interface TableRowOptions {
  id: string | number;
  /** One-based position of this row within the table. */
  row_index: number;
  /** `data-state=selected` → solid muted background. */
  selected?: boolean;
  /** Bottom border (shadcn draws one on every row but the body's last). */
  bordered?: boolean;
  /** hover:bg-muted/50. Default true. */
  hoverable?: boolean;
  /** TableHead / TableCell parts. */
  children: Element[];
}

export function shadTableRow(opts: TableRowOptions): NativeElement {
  const t = tokens();
  const el = TableRow.new(opts.id, opts.row_index)
    .flex()
    .flex_row()
    .items_center()
    .when(opts.bordered !== false, (e) => e.border_b(1).border_color(t.border))
    .when(opts.selected === true, (e) => e.bg(t.muted))
    .children(opts.children);
  if (opts.hoverable !== false && opts.selected !== true) {
    return el.hover((s) => s.bg(with_alpha(t.muted, 0.5)));
  }
  return el;
}

// ---------------------------------------------------------------------------
// TableHead / TableCell — shared cell shape.
// ---------------------------------------------------------------------------

export interface TableCellStyleOptions {
  /** Fixed pixel width; omit for an equal share of the remaining space. */
  width?: number;
  /** Flex share when no fixed width. Default 1. */
  grow?: number;
  /** Horizontal alignment. Default left. */
  align?: TableCellAlign;
}

function applyCellStyle(el: NativeElement, s: TableCellStyleOptions): NativeElement {
  let e = el
    .flex()
    .items_center()
    .when(s.width !== undefined, (x) => x.w(s.width!).flex_none());
  if (s.width === undefined) e = e.flex_grow(s.grow ?? 1).flex_basis(0);
  // shadcn's text-left/right/center: the flex axis carries the child, so
  // alignment is justify_start/end/center on the cell.
  if (s.align === "right") return e.justify_end();
  if (s.align === "center") return e.justify_center();
  return e.justify_start();
}

export interface TableHeadOptions extends TableCellStyleOptions {
  id: string | number;
  /** One-based column index. */
  column_index: number;
  /** Header text; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  aria?: string;
}

export function shadTableHead(opts: TableHeadOptions): NativeElement {
  const t = tokens();
  const el = applyCellStyle(TableHead.new(opts.id, opts.column_index), opts)
    .h_10()
    .px_2()
    .text_sm()
    .font_medium()
    .text_color(t.foreground)
    .when(opts.aria ?? opts.label, (e) =>
      e.accessibility_label(opts.aria ?? opts.label!),
    );
  return el.child(opts.child ?? opts.label ?? "") as NativeElement;
}

export interface TableCellOptions extends TableCellStyleOptions {
  id: string | number;
  /** One-based column index. */
  column_index: number;
  /** Cell text; use `child` for arbitrary content. */
  label?: string;
  /** Arbitrary content instead of (not beside) the label. */
  child?: Element;
  aria?: string;
}

export function shadTableCell(opts: TableCellOptions): NativeElement {
  const t = tokens();
  const el = applyCellStyle(TableCell.new(opts.id, opts.column_index), opts)
    .p_2()
    .text_sm()
    .text_color(t.foreground)
    .when(opts.aria ?? opts.label, (e) =>
      e.accessibility_label(opts.aria ?? opts.label!),
    );
  return el.child(opts.child ?? opts.label ?? "") as NativeElement;
}

// ---------------------------------------------------------------------------
// TableCaption — mt-4 text-sm text-muted-foreground.
// ---------------------------------------------------------------------------

export interface TableCaptionOptions {
  id?: string;
  text: string;
}

export function shadTableCaption(opts: TableCaptionOptions): NativeElement {
  const t = tokens();
  return TableCaption.new(opts.id ?? "table-caption")
    .mt_4()
    .text_sm()
    .text_color(t.muted_foreground)
    .child(opts.text);
}

// ---------------------------------------------------------------------------
// DataTable — simple declarative table over the family above.
//
// shadcn's DataTable is TanStack-powered (sorting, paging, filtering); this
// is the declarative subset the assignment scopes: columns + rows render,
// rows can be clicked, zebra/hover/selection styling, per-column alignment
// and width. Sorting/paging/virtualization are out of scope.
// ---------------------------------------------------------------------------

export interface DataTableColumn {
  /** Key of the row record this column reads. */
  key: string;
  /** Column header text. */
  header: string;
  align?: TableCellAlign;
  width?: number;
  grow?: number;
}

export type DataTableRow = Record<string, string | Element>;

export interface DataTableOptions {
  id: string;
  columns: DataTableColumn[];
  rows: DataTableRow[];
  /** Click anywhere on a row (handler lands on a div filling each cell). */
  onRowClick?: (row: DataTableRow, index: number, cx: Context) => void;
  /** Rendered below the table and used as the table's accessibility name. */
  caption?: string;
  /** Alternating muted background on body rows (not a shadcn default). */
  zebra?: boolean;
  aria?: string;
}

export function shadDataTable(opts: DataTableOptions): Element {
  const t = tokens();
  const clickable = opts.onRowClick !== undefined;

  const headerRow = shadTableRow({
    id: opts.id + "-header-row",
    row_index: 1,
    hoverable: false,
    children: opts.columns.map((col, i) =>
      shadTableHead({
        id: `${opts.id}-head-${col.key}`,
        column_index: i + 1,
        label: col.header,
        align: col.align,
        width: col.width,
        grow: col.grow,
      }),
    ),
  });

  const bodyRows = opts.rows.map((row, r) => {
    const last = r === opts.rows.length - 1;
    // `selected` is a reserved row key: boolean true marks a selected row.
    const selected = (row as Record<string, unknown>)["selected"] === true;
    const cells = opts.columns.map((col, i) => {
      const value = row[col.key];
      const label = typeof value === "string" ? value : undefined;
      const cell = shadTableCell({
        id: `${opts.id}-cell-${r}-${col.key}`,
        column_index: i + 1,
        // No text child here in the clickable case — the hit-area div below
        // carries the value, otherwise the cell renders it twice.
        label: clickable ? undefined : label,
        child: clickable || typeof value === "string" ? undefined : (value as Element),
        aria: label,
        align: col.align,
        width: col.width,
        grow: col.grow,
      });
      if (!clickable) return cell;
      // No events are wired on table parts, so the press target is a div
      // filling the cell; padding moves onto it so the hit area is whole.
      // The wrapper must repeat the column's justify, or its default
      // justify_start overrides the cell's right/center alignment.
      const hit = div()
        .id(`${opts.id}-hit-${r}-${col.key}`)
        .flex()
        .items_center()
        .w_full()
        .h_full()
        .px_2()
        .py_2()
        .cursor_pointer()
        .when(col.align === "right", (x) => x.justify_end())
        .when(col.align === "center", (x) => x.justify_center())
        .on_click((_e, cx) => opts.onRowClick!(row, r, cx))
        .child(value);
      return cell.p(0).child(hit) as NativeElement;
    });
    const rowEl = shadTableRow({
      id: `${opts.id}-row-${r}`,
      row_index: r + 1,
      bordered: !last,
      selected,
      children: cells,
    });
    // Zebra striping (not a shadcn default): alternating muted rows.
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
      ...(opts.caption ? [shadTableCaption({ text: opts.caption })] : []),
    ],
  });
}
