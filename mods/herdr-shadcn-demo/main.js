// herdr-shadcn demo — every component, fake data only.
// The main view is the component catalog; when opened as an overlay
// (props().role) it renders the Dialog/Alert/Sheet/Drawer content instead.
// Interactions write data/herdr-shadcn-demo.json so an agent can verify
// behavior without reading pixels.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, InputState, TextareaState, OtpState, SliderState, CalendarState, ScrollHandle } from "gpui-base";
import { writeTextFile, readTextFile, appHome, props, checking } from "herdr";
import * as shad from "./herdr-shadcn.js";
const {
  tokens: t, with_alpha, Button, Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter,
  Tabs, Input, Checkbox, Switch, Toggle, ToggleGroup, RadioGroup,
  Select, Combobox, newComboboxState, Command, newCommandState,
  Popover, PopoverContent, HoverCard, HoverCardContent, Collapsible, CollapsibleTrigger,
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  DropdownMenu, ContextMenu, Menubar,
  Dialog, AlertDialog, DialogClose, DialogHeader, DialogFooter,
  openDialog, openSheet, openDrawer, closeDialog,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell, DataTable,
  Pagination, ScrollArea, Avatar, Progress, BarChart, LineChart, Carousel,
  NavigationMenu, TableOfContents, Textarea, NumberInput, InputGroup, InputOTP, Link,
  Calendar, DatePicker, Slider, Form, FormField, FormLabel, FormDescription, FormMessage,
  Label, Separator, Skeleton, Alert, AlertTitle, AlertDescription,
  Breadcrumb, BreadcrumbItem, BreadcrumbSeparator, AspectRatio, Tooltip, Toast,
} = shad;

const A = "mods/herdr-shadcn-demo/";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian" },
];
const FRAMEWORKS = [
  { value: "nextjs", label: "Next.js" },
  { value: "react", label: "React" },
  { value: "svelte", label: "Svelte" },
  { value: "vue", label: "Vue" },
];
const CHART = [
  { label: "Jan", value: 186 }, { label: "Feb", value: 305 }, { label: "Mar", value: 237 },
  { label: "Apr", value: 173 }, { label: "May", value: 209 }, { label: "Jun", value: 314 },
];
const PEOPLE = [
  { name: "Alice Archer", email: "alice@example.com", amount: "$1,999.00" },
  { name: "Ben Basset", email: "ben@example.com", amount: "$250.00" },
  { name: "Clara Cole", email: "clara@example.com", amount: "$12,500.00" },
  { name: "Devon Diaz", email: "devon@example.com", amount: "$375.75" },
];

export default class Demo extends View {
  init(_props, cx) {
    this.clicks = {};
    this.tab = 0;
    // field states
    this.input = InputState.new({ placeholder: "Type here..." });
    this.input.on("change", (_e, hcx) => this.save(hcx));
    this.ta = TextareaState.new({ placeholder: "Multiline notes...", rows: 3 });
    this.num = InputState.new({ value: "10" });
    this.num.set_step(1); this.num.set_min(0); this.num.set_max(20);
    this.grp = InputState.new({ placeholder: "0" });
    this.otp = OtpState.new(6);
    // toggle family
    this.s = { cb: false, sw: true, tg: false, radio: "comfortable", tgSingle: "bold" };
    // select / combobox / command
    this.sel = { value: null, open: false, hi: -1 };
    this.selTrig = cx.focus_handle(); this.selList = cx.focus_handle();
    this.cb = newComboboxState(cx, { placeholder: "Search framework..." });
    this.cbSel = null;
    this.cmd = newCommandState(cx, { placeholder: "Type a command..." });
    // popover / collapsible / accordion / menus / nav
    this.pop = { open: false, count: 0 };
    this.col = { open: true };
    this.acc = "a";
    this.menu = { open: false, hi: -1, ctxOpen: false, ctxHi: -1, bar: -1, barHi: -1 };
    this.menuFocus = cx.focus_handle(); this.ctxFocus = cx.focus_handle(); this.barFocus = cx.focus_handle();
    this.nav = { drop: false, toc: 0 };
    this.tocScroll = ScrollHandle.new();
    // slider / progress / carousel / calendar / pagination / form
    this.slide = SliderState.new({ value: 50 });
    this.slideLock = SliderState.new({ value: 40 });
    this.pv = 40;
    this.carousel = ScrollHandle.new();
    this.cal = CalendarState.new();
    this.pick = CalendarState.new();
    this.pickOpen = false;
    this.pickFocus = cx.focus_handle();
    this.page = 1;
    this.formEmail = InputState.new({ placeholder: "you@example.com" });
    this.formError = null;
    // overlays
    this.sheetSize = 384; this.drawerSize = 320;
    this.handle = cx.focus_handle();
    const p = props() ?? {};
    this.role = p.role ?? "main";
    readTextFile(appHome() + "/data/herdr-shadcn-demo.json")
      .then((c) => { this.saved = c; })
      .catch(() => {});
  }

  scrollRows() {
    const rows = [];
    for (let i = 1; i <= 8; i++) rows.push(div().text_sm().child("Scrollable fake row " + i));
    return rows;
  }

  cmdItems() {
    return [
      { value: "calendar", label: "Calendar", group: "Application", icon: svg(A + "calendar.svg").size(16).flex_none() },
      { value: "activity", label: "Activity", group: "Application", icon: svg(A + "activity.svg").size(16).flex_none() },
      { value: "smile", label: "Smile", group: "Extras", icon: svg(A + "smile.svg").size(16).flex_none() },
    ];
  }

  save(cx) {
    const next = JSON.stringify({
      clicks: this.clicks,
      typed: this.input.value(),
      tab: this.tab,
      select: this.sel.value,
      combobox: this.cbSel,
      page: this.page,
      progress: this.pv,
    }, null, 1);
    writeTextFile(appHome() + "/data/herdr-shadcn-demo.json", next, this.saved ?? null)
      .then(() => { this.saved = next; })
      .catch(() => {});
    cx.notify();
  }

  count(key, cx) { this.clicks[key] = (this.clicks[key] ?? 0) + 1; this.save(cx); }
  set(k, v, cx) { this.s[k] = v; cx.notify(); }

  render(cx) {
    if (this.role !== "main") return this.overlayBody(cx);
    const sec = (title, ...children) =>
      v_flex().gap(12).children([div().text_xl().font_semibold().child(title), ...children]);
    return v_flex()
      .id("demo-root")
      .size_full()
      .p(24)
      .gap(28)
      .overflow_scroll()
      .children([
        this.buttonSection(cx),
        this.badgeSection(),
        this.cardSection(cx),
        this.tabsSection(cx),
        this.inputSection(cx),

        sec("Checkbox / Switch / Toggle / Radio",
          h_flex().gap(16).items_center().children([
            Checkbox({ id: "d-cb", checked: this.s.cb, label: "Notify me", onChange: (v, hcx) => this.set("cb", v, hcx) }),
            Switch({ id: "d-sw", checked: this.s.sw, onChange: (v, hcx) => this.set("sw", v, hcx) }),
            Toggle({ id: "d-tg", pressed: this.s.tg, label: "Bold", onChange: (v, hcx) => this.set("tg", v, hcx) }),
            Checkbox({ id: "d-cb-dis", checked: true, disabled: true }),
            Switch({ id: "d-sw-dis", checked: false, disabled: true }),
          ]),
          ToggleGroup({
            id: "d-tg-group", items: [{ value: "bold", label: "B" }, { value: "italic", label: "I" }, { value: "underline", label: "U" }],
            value: this.s.tgSingle, type: "single", onChange: (v, hcx) => this.set("tgSingle", v, hcx),
          }),
          RadioGroup({
            id: "d-radio", value: this.s.radio,
            items: [{ value: "default", label: "Default" }, { value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }],
            onChange: (v, hcx) => this.set("radio", v, hcx),
          }),
        ),

        sec("Select / Combobox",
          Select({
            id: "d-select", options: FRUITS, value: this.sel.value, open: this.sel.open,
            trigger_focus: this.selTrig, list_focus: this.selList, highlighted: this.sel.hi,
            placeholder: "Pick a fruit", aria: "Fruit select", width: 260,
            icons: { chevron: A + "chevron-down.svg", check: A + "check.svg" },
            on_change: (v, c) => { this.sel.value = v; c.notify(); },
            on_open_change: (open, c) => { this.sel.open = open; c.notify(); },
            on_highlight: (i, c) => { this.sel.hi = i; c.notify(); },
          }),
          Combobox({
            id: "d-combobox", state: this.cb, items: FRAMEWORKS, width: 260,
            placeholder: "Search framework...",
            chevron: svg(A + "chevrons-up-down.svg").size(16).flex_none(),
            search_icon: svg(A + "search.svg").size(16).flex_none(),
            check_icon: svg(A + "check.svg").size(16).flex_none(),
            on_select: (v, c) => { this.cbSel = v; c.notify(); },
          }),
        ),

        sec("Command",
          Command({
            id: "d-command", state: this.cmd, items: this.cmdItems(), width: 320, max_rows: 6,
            search_icon: svg(A + "search.svg").size(16).flex_none(),
            on_select: (v, c) => { this.clicks["cmd-" + v] = 1; this.save(c); },
          }),
        ),

        sec("Popover / HoverCard / Collapsible / Tooltip",
          h_flex().gap(12).items_center().children([
            Popover({
              id: "d-pop", open: this.pop.open,
              trigger: Button({ id: "d-pop-trig", label: "Open popover", variant: "outline", size: "sm" }),
              content: PopoverContent({
                id: "d-pop-content",
                children: [
                  div().text_base().font_semibold().child("Create project"),
                  div().text_sm().text_color(t().muted_foreground).child("Press outside or Escape to dismiss."),
                  Button({ id: "d-pop-inc", label: "Count +1", variant: "secondary", size: "sm" })
                    .on_click((_e, hcx) => { this.pop.count++; hcx.notify(); }),
                ],
              }),
              onOpenChange: (open, hcx) => { this.pop.open = open; hcx.notify(); },
            }),
            HoverCard({
              id: "d-hover",
              trigger: Button({ id: "d-hc-trig", label: "Hover me", variant: "ghost", size: "sm" }),
              content: HoverCardContent({ id: "d-hc-content", children: [div().text_sm().child("A hover card from herdr-shadcn.")] }),
            }),
            Tooltip({ child: Button({ id: "d-tip", label: "Tooltipped", variant: "outline", size: "sm" }), text: "A native shell tooltip" }),
          ]),
          Collapsible({
            id: "d-col", open: this.col.open,
            trigger: CollapsibleTrigger({ id: "d-col-trig", label: "Ingredients", open: this.col.open, chevronDown: svg(A + "chevron-down.svg").size(16).flex_none(), chevronRight: svg(A + "chevron-right.svg").size(16).flex_none(), onToggle: (_v, hcx) => { this.col.open = !this.col.open; hcx.notify(); } }),
            content: div().p(12).text_sm().child("Fake recipe data: flour, water, salt, yeast."),
          }),
        ),

        sec("Accordion",
          Accordion({
            id: "d-acc",
            children: [
              AccordionItem({
                open: this.acc === "a",
                trigger: AccordionTrigger({ id: "d-acc-a", label: "Is it accessible?", open: this.acc === "a", icon: svg(A + "chevron-down.svg").size(16).flex_none(), onToggle: (_v, hcx) => { this.acc = this.acc === "a" ? null : "a"; hcx.notify(); } }),
                content: AccordionContent({ child: "Yes. It adheres to the WAI-ARIA design pattern." }),
              }),
              AccordionItem({
                open: this.acc === "b", last: true,
                trigger: AccordionTrigger({ id: "d-acc-b", label: "Is it styled?", open: this.acc === "b", icon: svg(A + "chevron-down.svg").size(16).flex_none(), onToggle: (_v, hcx) => { this.acc = this.acc === "b" ? null : "b"; hcx.notify(); } }),
                content: AccordionContent({ child: "Yes. It matches the other components' aesthetics." }),
              }),
            ],
          }),
        ),

        sec("Menus",
          h_flex().gap(12).items_center().flex_wrap().children([
            DropdownMenu({
              id: "d-dd", triggerLabel: "Open",
              items: [
                { kind: "item", label: "Status bar", onSelect: (_c) => {} },
                { kind: "separator" },
                { kind: "item", label: "Disabled", disabled: true },
                { kind: "item", label: "Destructive", destructive: true, onSelect: (_c) => {} },
              ],
              open: this.menu.open,
              onOpenChange: (open, hcx) => { this.menu.open = open; hcx.notify(); },
              focus: this.menuFocus, highlight: this.menu.hi,
              onHighlight: (i, hcx) => { this.menu.hi = i; hcx.notify(); },
            }),
            Menubar({
              id: "d-bar", focus: this.barFocus, highlight: this.menu.barHi,
              menus: [{ label: "File", items: [{ kind: "item", label: "Fake item", onSelect: (_c) => {} }] }, { label: "Edit", items: [{ kind: "item", label: "Fake edit", onSelect: (_c) => {} }] }],
              openIndex: this.menu.bar,
              onOpenChange: (i, hcx) => { this.menu.bar = i; hcx.notify(); },
            }),
          ]),
          ContextMenu({
            id: "d-ctx", items: [{ kind: "item", label: "Copy", onSelect: (_c) => {} }, { kind: "item", label: "Paste", onSelect: (_c) => {} }],
            open: this.menu.ctxOpen, focus: this.ctxFocus, highlight: this.menu.ctxHi,
            onOpenChange: (open, hcx) => { this.menu.ctxOpen = open; hcx.notify(); },
            trigger: v_flex().w(360).h(96).flex_none().items_center().justify_center().rounded_xl().border(1).border_color(t().border).bg(t().muted).child(div().text_sm().child("Right-click this area")),
          }),
        ),

        sec("Dialog / AlertDialog / Sheet / Drawer",
          h_flex().gap(12).flex_wrap().children([
            Button({ id: "d-open-dialog", label: "Dialog", variant: "outline" })
              .on_click(() => openDialog({ mod: "herdr-shadcn-demo", width: 480, props: { role: "dialog" } })),
            Button({ id: "d-open-alert", label: "AlertDialog", variant: "outline" })
              .on_click(() => openDialog({ mod: "herdr-shadcn-demo", width: 480, props: { role: "alert" } })),
            Button({ id: "d-open-sheet", label: "Sheet", variant: "outline" })
              .on_click(() => openSheet({ mod: "herdr-shadcn-demo", side: "right", props: { role: "sheet" } })),
            Button({ id: "d-open-drawer", label: "Drawer", variant: "outline" })
              .on_click(() => openDrawer({ mod: "herdr-shadcn-demo", props: { role: "drawer" } })),
          ]),
        ),

        sec("Table",
          DataTable({
            id: "d-table", zebra: true, caption: "A list of your recent invoices (fake).",
            columns: [{ key: "name", header: "Name" }, { key: "email", header: "Email" }, { key: "amount", header: "Amount", align: "right" }],
            rows: PEOPLE,
            onRowClick: (row, hcx) => { this.count("row-" + row.name.split(" ")[0], hcx); },
          }),
        ),

        sec("Pagination / ScrollArea",
          Pagination({
            id: "d-page", page: this.page, total_pages: 12,
            icon_prev: svg(A + "chevron-left.svg").size(16).flex_none(),
            icon_next: svg(A + "chevron-right.svg").size(16).flex_none(),
            on_page_change: (p, hcx) => { this.page = p; this.save(hcx); },
          }),
          ScrollArea({
            id: "d-scroll", height: 120,
            children: v_flex().gap(8).children(this.scrollRows()),
          }),
        ),

        sec("Avatar / Progress",
          h_flex().gap(12).items_center().children([
            Avatar({ image: A + "avatar.png", fallback: "SM", size: "sm" }),
            Avatar({ image: A + "avatar.svg", fallback: "SV" }),
            Avatar({ fallback: "LG", size: "lg" }),
          ]),
          Progress({ id: "d-prog", value: this.pv }),
          Button({ id: "d-prog-more", label: "Progress +20", variant: "secondary", size: "sm" })
            .on_click((_e, hcx) => { this.pv = (this.pv + 20) % 101; this.save(hcx); }),
        ),

        sec("Chart / Carousel",
          BarChart({ id: "d-bar-chart", title: "Bar Chart", description: "Revenue by month (fake)", data: CHART, showValues: true }),
          LineChart({ id: "d-line-chart", title: "Line Chart", data: CHART.map((d) => ({ label: d.label, value: d.value - 40 })) }),
          Carousel({
            id: "d-carousel", handle: this.carousel,
            children: [0, 1, 2, 3, 4, 5].map((i) =>
              v_flex().w(160).flex_none().h(80).rounded_xl().border(1).border_color(t().border).bg(t().card)
                .items_center().justify_center().child(div().text_sm().child("Card " + (i + 1)))),
          }),
        ),

        sec("NavigationMenu / TableOfContents",
          NavigationMenu({
            id: "d-nav",
            items: [
              { kind: "link", label: "Docs", onSelect: (c) => { this.count("nav-docs", c); } },
              {
                kind: "dropdown", label: "Components", open: this.nav.drop,
                onOpenChange: (open, hcx) => { this.nav.drop = open; hcx.notify(); },
                chevron: svg(A + "chevron-down.svg").size(12).flex_none(),
                chevronOpen: svg(A + "chevron-up.svg").size(12).flex_none(),
                links: [{ title: "Button", description: "Variants, sizes, icons." }, { title: "Card", description: "Surfaces for content." }],
              },
            ],
          }),
          TableOfContents({
            id: "d-toc", active: this.nav.toc, scroll: this.tocScroll,
            items: [{ label: "Overview", level: 1 }, { label: "Buttons", level: 2 }, { label: "Cards", level: 2 }],
            onSelect: (i, hcx) => { this.nav.toc = i; hcx.notify(); },
          }),
        ),

        sec("Textarea / NumberInput / InputGroup",
          Textarea({ state: this.ta, aria: "demo textarea" }),
          NumberInput({ state: this.num, min: 0, max: 20, width: 240, aria: "demo number input" }),
          InputGroup({ state: this.grp, start: ["$"], end: [".00"], width: 240, aria: "demo input group" }),
        ),

        sec("InputOTP / Link",
          InputOTP({ state: this.otp }),
          h_flex().gap(12).items_center().children([
            Link({ id: "d-link", href: "https://herdr.dev", label: "herdr.dev" }),
            Link({ id: "d-link-dis", href: "https://herdr.dev", label: "disabled", disabled: true }),
          ]),
        ),

        sec("Calendar / DatePicker",
          Calendar({ id: "d-cal", state: this.cal }),
          DatePicker({ id: "d-picker", state: this.pick, open: this.pickOpen, trigger_focus: this.pickFocus, placeholder: "Pick a date", on_change: (_v, hcx) => this.save(hcx), on_open_change: (open, hcx) => { this.pickOpen = open; hcx.notify(); } }),
        ),

        sec("Slider",
          Slider({ state: this.slide, aria: "volume" }),
          Slider({ state: this.slideLock, disabled: true }),
        ),

        sec("Form / Toast",
          Form({ id: "d-form", children: [
            FormField({
              id: "d-form-email", label: "Email", required: true,
              description: "Your login email (fake).",
              message: this.formError,
              children: Input({ state: this.formEmail, aria: "email" }),
            }),
          ]}),
          Button({ id: "d-toast", label: "Send toast", variant: "outline", size: "sm" })
            .on_click((_e, hcx) => { Toast({ title: "Scheduled", body: "Fake toast from herdr-shadcn.", level: "info" }); this.count("toast", hcx); }),
        ),

        sec("Label / Separator / Skeleton / Alert / Breadcrumb / AspectRatio",
          h_flex().gap(12).items_center().children([
            Label({ label: "FormLabel" }),
            Separator({}),
            Label({ label: "after separator" }),
          ]),
          Skeleton({ w: 240, h: 20 }),
          h_flex().gap(12).flex_wrap().children([
            Alert({ variant: "default", children: [
              AlertTitle({ label: "Heads up!" }),
              AlertDescription({ label: "You can add components to your app using the CLI." }),
            ] }),
            Alert({ variant: "destructive", children: [
              AlertTitle({ label: "Error" }),
              AlertDescription({ label: "Fake error description." }),
            ] }),
          ]),
          Breadcrumb({ children: [
            BreadcrumbItem({ label: "Home", on_click: (_e, hcx) => this.count("crumb-home", hcx) }),
            BreadcrumbSeparator(),
            BreadcrumbItem({ label: "Components", page: true }),
          ] }),
          AspectRatio({ width: 200, ratio: 1, child: div().w_full().h_full().bg(t().muted).rounded_md() }),
        ),
      ]);
  }

  overlayBody(cx) {
    const close = { overlay: props().overlay, onClose: null };
    if (this.role === "dialog") {
      return Dialog({
        ...close,
        title: "Fake dialog",
        description: "This is the Dialog content part of herdr-shadcn.",
        footer: [Button({ id: "ov-close", label: "Got it" }).on_click(() => closeDialog(props().overlay))],
      });
    }
    if (this.role === "alert") {
      return AlertDialog({
        ...close,
        title: "Are you absolutely sure?",
        description: "This fake action cannot be undone.",
        cancelLabel: "Cancel", actionLabel: "Continue",
        onAction: () => closeDialog(),
      });
    }
    if (this.role === "sheet") {
      const { Sheet, SheetTitle, SheetDescription } = shad;
      return Sheet({
        ...close, side: "right", size: this.sheetSize,
        title: "Fake sheet", description: "Sheet content part.",
      });
    }
    const { Drawer, DrawerTitle, DrawerDescription } = shad;
    return Drawer({
      ...close, size: this.drawerSize,
      title: "Fake drawer", description: "Drawer content part.",
    });
  }

  buttonSection(cx) {
    const variants = ["default", "secondary", "destructive", "outline", "ghost", "link"];
    const sizes = ["sm", "default", "lg"];
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Button"),
        h_flex().gap(8).items_center().flex_wrap().children(
          variants.map((v) =>
            Button({ id: `btn-${v}`, label: v, variant: v })
              .on_click((_e, hcx) => this.count(v, hcx)),
          )
        ),
        h_flex().gap(8).items_center().children(
          sizes.map((s) =>
            Button({ id: `btn-size-${s}`, label: s, size: s })
              .on_click((_e, hcx) => this.count("size-" + s, hcx)),
          )
        ),
        h_flex().gap(8).items_center().children([
          Button({ id: "btn-disabled", label: "disabled", disabled: true }),
          Button({ id: "btn-clicked", label: "clicked " + (this.clicks["clicked"] ?? 0) + "×" })
            .on_click((_e, hcx) => this.count("clicked", hcx)),
          Button({ id: "btn-icon", size: "icon", tooltip: "Done", child: svg(A + "check.svg").size(16) })
            .on_click((_e, hcx) => this.count("icon", hcx)),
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

  cardSection(cx) {
    return Card().children([
      CardHeader().children([
        CardTitle("Deploy to production"),
        CardDescription("Fake data: push your project to its live environment."),
      ]),
      CardContent().child(
        div().text_sm().text_color(t().muted_foreground).child(
          "A card is a bordered container for related content: header, title, description, content and footer parts."),
      ),
      CardFooter().children([
        Button({ id: "card-deploy", label: "Deploy", variant: "outline" })
          .on_click((_e, hcx) => this.count("deploy", hcx)),
        Button({ id: "card-cancel", label: "Cancel", variant: "ghost" })
          .on_click((_e, hcx) => this.count("cancel", hcx)),
      ]),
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

  inputSection(cx) {
    return v_flex()
      .gap(12)
      .children([
        div().text_xl().font_semibold().child("Input"),
        h_flex().gap(8).items_center().children([
          Input({ state: this.input, aria: "demo input" }).w(240).flex_none(),
          Input({ state: this.grp, disabled: true }).w(180).flex_none(),
        ]),
        div().text_sm().child(
          "You typed: " + JSON.stringify(this.input.value()),
        ),
      ]);
  }
}
