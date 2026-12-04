// Mini-demo for the herdr-shadcn "table" group: renders the whole Table
// family and a declarative DataTable, and flips booleans in results.json as
// each interaction is verified. Visual checks (colors, alignment, zebra,
// borders, caption) are done by the agent via herdr-app shots + tools/px.py.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { writeTextFile, readTextFile, appHome } from "herdr";
import {
  shadTable,
  shadTableHeader,
  shadTableBody,
  shadTableRow,
  shadTableHead,
  shadTableCell,
  shadTableCaption,
  shadDataTable,
} from "./herdr-shadcn.js";

const PEOPLE = [
  { name: "Alice Archer", email: "alice@example.com", amount: "$1,999.00" },
  { name: "Ben Basset", email: "ben@example.com", amount: "$250.00" },
  { name: "Clara Cole", email: "clara@example.com", amount: "$12,500.00" },
  { name: "Devon Diaz", email: "devon@example.com", amount: "$375.75" },
];

// Every interaction test this demo can pass on its own; "done" is written
// once all of them are true.
const TESTS = ["dataTable-row-click", "tableCell-click"];

export default class Mini extends View {
  init() {
    this.state = { selected: -1 }; // -1 = no row selected
    this.results = {};
    readTextFile(appHome() + "/data/results.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  pass(name, cx) {
    this.results[name] = true;
    if (TESTS.every((t) => this.results[t])) this.results.done = true;
    const next = JSON.stringify(this.results, null, 1);
    writeTextFile(appHome() + "/data/results.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  render(cx) {
    const mainRows = PEOPLE.map((r, i) =>
      i === this.state.selected ? { ...r, selected: true } : r,
    );

    return v_flex()
      .id("mini-root")
      .size_full()
      .p(16)
      .gap(16)
      .overflow_scroll()
      .children([
        div().text_xl().font_semibold().child("Table"),

        div().text_base().font_semibold().child("DataTable — clickable, selectable, right-aligned column"),
        shadDataTable({
          id: "dt-main",
          columns: [
            { key: "name", header: "Name" },
            { key: "email", header: "Email" },
            { key: "amount", header: "Amount", align: "right" },
          ],
          rows: mainRows,
          caption: "A list of your recent invoices.",
          onRowClick: (_row, index, rcx) => {
            this.state.selected = index;
            this.pass("dataTable-row-click", rcx);
          },
        }),

        div().text_base().font_semibold().child("DataTable — zebra striping"),
        shadDataTable({
          id: "dt-zebra",
          columns: [
            { key: "name", header: "Name" },
            { key: "role", header: "Role" },
            { key: "team", header: "Team" },
          ],
          rows: [
            { name: "Alice Archer", role: "Engineer", team: "Platform" },
            { name: "Ben Basset", role: "Designer", team: "Product" },
            { name: "Clara Cole", role: "Engineer", team: "Search" },
          ],
          zebra: true,
          caption: "Teams with zebra striping.",
        }),

        div().text_base().font_semibold().child("Table parts composed by hand"),
        shadTable({
          id: "hand-table",
          aria: "Hand-composed table of inventory",
          children: [
            shadTableHeader({
              id: "hand-header",
              children: [
                shadTableRow({
                  id: "hand-header-row",
                  row_index: 1,
                  hoverable: false,
                  children: [
                    shadTableHead({ id: "hand-h1", column_index: 1, label: "Item", width: 260 }),
                    shadTableHead({ id: "hand-h2", column_index: 2, label: "Qty", align: "right", width: 120 }),
                    shadTableHead({ id: "hand-h3", column_index: 3, label: "Note" }),
                  ],
                }),
              ],
            }),
            shadTableBody({
              id: "hand-body",
              children: [
                shadTableRow({
                  id: "hand-r1",
                  row_index: 1,
                  children: [
                    shadTableCell({ id: "hand-c1", column_index: 1, label: "Widget", width: 260 }),
                    shadTableCell({ id: "hand-c2", column_index: 2, label: "3", align: "right", width: 120 }),
                    shadTableCell({
                      id: "hand-c3",
                      column_index: 3,
                      child: div()
                        .id("hand-c3-hit")
                        .cursor_pointer()
                        .on_click((_e, hcx) => this.pass("tableCell-click", hcx))
                        .child("click me"),
                    }),
                  ],
                }),
                shadTableRow({
                  id: "hand-r2",
                  row_index: 2,
                  children: [
                    shadTableCell({ id: "hand-c4", column_index: 1, label: "Gadget", width: 260 }),
                    shadTableCell({ id: "hand-c5", column_index: 2, label: "12", align: "right", width: 120 }),
                    shadTableCell({ id: "hand-c6", column_index: 3, label: "plain cell" }),
                  ],
                }),
                shadTableRow({
                  id: "hand-r3",
                  row_index: 3,
                  bordered: false,
                  selected: true,
                  children: [
                    shadTableCell({ id: "hand-c7", column_index: 1, label: "Gizmo", width: 260 }),
                    shadTableCell({ id: "hand-c8", column_index: 2, label: "5", align: "right", width: 120 }),
                    shadTableCell({ id: "hand-c9", column_index: 3, label: "selected row" }),
                  ],
                }),
              ],
            }),
            shadTableCaption({ text: "Composed from Table parts by hand." }),
          ],
        }),
      ]);
  }
}
