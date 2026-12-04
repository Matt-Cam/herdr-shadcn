# herdr-shadcn — table group report

Group: **table** — src/table.ts, tools/mini/table/, reports/table.md.
All colors via `tokens()` at render time; no hardcoded colors. shadcn source
of truth: `registry/new-york-v4/ui/table.tsx` (fetched, ported literally:
h-10 px-2 headers, p-2 cells, border-b rows, hover:bg-muted/50,
selected:bg-muted, mt-4 text-sm muted caption, w-full overflow-x-auto wrapper).

Validation vehicle: `tools/mini/table/` (mini-mod, lane 3, home
`/tmp/hs-val-table`, Xvfb :103). `herdr-app check` → **check passed**
(verified twice: initial and final bundle). Evidence below cites:
- `check` = `herdr-app check /tmp/hs-val-table/mods/table` output
- `shot` = `herdr-app shot` PNG + `tools/px.py` pixel sampling
- `ocr` = `tools/px.py ocr`
- `xdotool` = pointer move/click on lane display; outcomes read from
  `$HOME/data/results.json` (written by the mini-mod) or pixel diffs
- shots kept in /tmp: table-dark.png…table-dark-final.png, table-light.png,
  hover-on.png, hover-off.png, clicked.png, clicked2.png

Common runtime facts this group is built around (from the data-display
cheatsheet, verified live):
- No events are wired on any table part → row clicks land on a div filling
  each cell (`shadDataTable` does this automatically).
- `tab_index` is not honoured on table parts → no keyboard row navigation.
- `TableCaption` has no caption role → the Table root is named with
  `accessibility_label` instead.
- `justify_*` only applies to flex containers (`.flex()` set on every cell
  and on DataTable's cell hit-divs — without it right-alignment silently
  fails; found live and fixed).

---

## Table — passed

Public API (`shadTable`): `{ id: string; aria?: string; children: Element[] }`
— returns shadcn's container div (`w_full` + `overflow_x_scroll`) wrapping
the semantic `Table` root (`w_full`, `text_sm`, flex column).

| Feature | Verified |
|---|---|
| Semantic root renders header+body+caption stacked | `shot`/`ocr` table-dark8.png: "Item Qty Note", "Widget 3 click me", "Composed from Table parts by hand." all present |
| Full width | `shot`: row border lines span x293-1246 of the pane |
| Accessibility name on root | code path (`aria` → `accessibility_label`); `check` passes |
| Dark colors | `shot`: bg #09090b, borders #27272a (px sample (39,39,42) at y206) |
| Light colors | `shot` table-light.png: bg #ffffff, borders #e4e4e7 |

## TableHeader — passed

Public API (`shadTableHeader`): `{ id: string; children: Element[] }` (rows).

| Feature | Verified |
|---|---|
| Header row group renders its rows above body | `ocr` table-dark8.png: "Name Email Amount" / "Item Qty Note" header lines above data rows |

## TableBody — passed

Public API (`shadTableBody`): `{ id: string; children: Element[] }` (rows).

| Feature | Verified |
|---|---|
| Body rows render; last row drops its bottom border (shadcn `[&_tr:last-child]:border-0`) | `px.py`-scan of vertical strip: 1px #27272a lines between rows (y206/237/268/299), none under the last row (bordered:false set by shadDataTable) |

## TableRow — passed

Public API (`shadTableRow`):
`{ id: string|number; row_index: number (one-based); selected?: boolean; bordered?: boolean (default true); hoverable?: boolean (default true); children: Element[] }`

| Feature | Verified |
|---|---|
| border-b between rows | `shot`: #27272a 1px lines every ~31px (see TableBody) |
| hover:bg-muted/50 | `xdotool mousemove` over a row → bg (24,24,26) = muted/50 over #09090b; `px.py diff` hover-on vs hover-off = only that row band changed (7275 px, y208-236); moves away cleanly |
| selected:bg-muted | `shot`: reserved `selected:true` row paints solid #27272a (px sample (39,39,42)); light theme #f4f4f5 (244,244,245) |
| selected overrides hover | code (hover skipped when selected) + shot after selection click |

## TableHead — passed

Public API (`shadTableHead`):
`{ id; column_index: number (one-based); label?: string; child?: Element; aria?: string }` plus cell style `{ width?: number; grow?: number; align?: "left"|"right"|"center" }`

| Feature | Verified |
|---|---|
| h-10 px-2 font-medium text-foreground | `shot`: header band 40px, text #fafafa dark / #09090b light (px cores + fringes), weight visibly heavier in shot; `ocr` reads headers |
| right-align | `shot`: "Amount" header ends x1247 (column right edge 1246); hand-table "Qty" ends x658 inside its 120px column |

## TableCell — passed

Public API (`shadTableCell`): same shape as TableHead minus the 40px height
(p-2, text_sm, text-foreground).

| Feature | Verified |
|---|---|
| p-2 cells, ~36px rows | `shot`: row text lines spaced 31px apart |
| right-align | `shot` table-dark8.png: "$1,999.00"… end x1246-1247, hugging the column's right edge |
| Element child (not just text) | hand-table "click me" cell renders a div child; `ocr` reads it |
| aria label on cells | code path; `check` passes |

## TableCaption — passed

Public API (`shadTableCaption`): `{ id?: string; text: string }`

| Feature | Verified |
|---|---|
| Renders below the table, mt-4 text-sm muted | `ocr` both captions ("A list of your recent invoices.", "Teams with zebra striping.", "Composed from Table parts by hand."); `px` core color ≈ #71717a in light |
| Dark + light | both shots OCR'd |

Note (runtime limitation, documented in src): the primitive carries no
caption role — assistive tech does not tie it to the table; name the Table
root via `aria` instead.

## DataTable — passed (declarative subset, per assignment)

Public API (`shadDataTable`):
```
{ id: string
  columns: { key: string; header: string; align?: "left"|"right"|"center"; width?: number; grow?: number }[]
  rows: Record<string, string | Element>[]   // `selected: true` is a reserved key
  onRowClick?: (row, index, cx) => void       // cx is the callback's own context
  caption?: string                            // rendered + used as the table's aria name
  zebra?: boolean
  aria?: string }
```

| Feature | Verified |
|---|---|
| Header/body/caption render from columns+rows | `ocr` table-dark8.png (both DataTables) |
| Row click | `xdotool click` on Ben row → `results.json` `{"dataTable-row-click": true}` |
| Selection highlight on click | click sets row `selected` → re-render paints row #27272a (px (39,39,42)); light #f4f4f5 |
| Zebra striping (opt-in, not a shadcn default) | `px` samples: row0 #09090b, row1 (19,19,21) = muted@0.34, row2 plain; light: 251,251,252 |
| Column alignment | `shot`: Amount column right-aligned in both themes (x-end 1246/1247) |
| Column widths | fixed `width` cols pin (Item 260px, Qty 120px in hand table); default `flex_grow(1)/basis 0` gives equal thirds (Email col starts x621 ≈ 611 boundary) |
| Element cell values | supported (rows accept `string | Element`) |

### Skipped / out of scope (with reasons)
- **Sorting, paging, filtering, virtualization**: shadcn's DataTable is
  TanStack Table config; the assignment scopes this group to "simple
  declarative" — columns/rows/click/selection only. Needed API for more:
  none missing; it is scope, not runtime (paging could be built from the
  shipped `pagination_items` primitive later).
- **`TableFooter`**: exists in shadcn's table.tsx (border-t bg-muted/50) but
  is not in this group's component list; trivial to add later from
  `TableBody` + a top border if the coordinator wants it.
- **Keyboard row navigation / focus**: `tab_index` is not honoured on table
  parts (runtime fact); would need focusable wrappers per row.
- **TableCaption a11y role**: runtime's TableCaption is an identified
  container only; would need a real caption role in the primitive.

### tokens.ts / index.ts needs for the coordinator
- tokens.ts: **none** — every color used (foreground, muted, border) exists.
- index.ts: export `shadTable, shadTableHeader, shadTableBody, shadTableRow,
  shadTableHead, shadTableCell, shadTableCaption, shadDataTable` (types:
  `TableOptions, TableGroupOptions, TableRowOptions, TableHeadOptions,
  TableCellOptions, TableCaptionOptions, TableCellStyleOptions,
  DataTableColumn, DataTableRow, DataTableOptions, TableCellAlign`).

---

## Mini-demo & artifacts
- `tools/mini/table/` = mod.json + main.js + herdr-shadcn.js (esbuild bundle
  of src/table.ts, per the brief's command). Rebuild: esbuild command from
  the brief, then copy to the lane home (hot-reload needs a fresh
  `tab.new`, not just a file copy — observed live).
- Final interaction state in `/tmp/hs-val-table/data/results.json`:
  `{"dataTable-row-click": true, "tableCell-click": true, "done": true}`.
- Lane 3 stopped and released; `/tmp/hs-val-table` left in place.
