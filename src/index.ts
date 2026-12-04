// herdr-shadcn — shadcn/ui components for Herdr desktop mods.
//
// Bundled into a mod's folder as ./herdr-shadcn.js and imported from there:
//   import { Button, Card, Badge } from "./herdr-shadcn.js";
//
// Colors come from the active Herdr theme (see tokens.ts); nothing is
// hardcoded, so a mod keeps working in light and dark themes alike.
// Component status and per-feature caveats: reports/ and SKIPPED.md.

// core
export { tokens, with_alpha } from "./tokens";
export type { ShadcnTokens } from "./tokens";

// original five
export { shadButton as Button } from "./button";
export type { ButtonVariant, ButtonSize, ButtonOptions } from "./button";
export { shadBadge as Badge } from "./badge";
export type { BadgeVariant, BadgeOptions } from "./badge";
export { shadCard as Card, shadCardHeader as CardHeader, shadCardTitle as CardTitle, shadCardDescription as CardDescription, shadCardContent as CardContent, shadCardFooter as CardFooter } from "./card";
export type { CardOptions } from "./card";
export { shadTabs as Tabs } from "./tabs";
export type { TabsOptions } from "./tabs";
export { shadInput as Input } from "./input";
export type { InputOptions } from "./input";

// toggle controls
export { shadCheckbox as Checkbox, shadSwitch as Switch, shadToggle as Toggle, shadToggleGroup as ToggleGroup, shadRadio as Radio, shadRadioGroup as RadioGroup } from "./toggle-controls";
export type { CheckboxOptions, SwitchOptions, ToggleOptions, ToggleGroupOptions, ToggleGroupItemOption, RadioOptions, RadioGroupOptions, RadioGroupItemOption } from "./toggle-controls";

// selection & lists
export { shadSelect as Select } from "./select";
export type { SelectOptions, SelectOption, SelectSize } from "./select";
export { newComboboxState, shadCombobox as Combobox } from "./combobox";
export type { ComboboxOptions, ComboboxItem, ComboboxState } from "./combobox";
export { newCommandState, shadCommand as Command } from "./command";
export type { CommandOptions, CommandItem, CommandState } from "./command";

// overlay surfaces
export { shadPopover as Popover, shadPopoverContent as PopoverContent, shadPopoverHeader as PopoverHeader, shadPopoverTitle as PopoverTitle, shadPopoverDescription as PopoverDescription, shadHoverCard as HoverCard, shadHoverCardContent as HoverCardContent, shadCollapsible as Collapsible, shadCollapsibleTrigger as CollapsibleTrigger } from "./popover";
export type { PopoverOptions, PopoverContentOptions, HoverCardOptions, HoverCardContentOptions, CollapsibleOptions, CollapsibleTriggerOptions, CollapsibleTriggerVariant, CollapsibleTriggerSize } from "./popover";
export { shadAccordion as Accordion, shadAccordionItem as AccordionItem, shadAccordionTrigger as AccordionTrigger, shadAccordionContent as AccordionContent } from "./accordion";
export type { AccordionOptions, AccordionItemOptions, AccordionTriggerOptions, AccordionContentOptions } from "./accordion";

// menus
export { shadDropdownMenu as DropdownMenu, shadContextMenu as ContextMenu, shadMenubar as Menubar } from "./menus";
export type { DropdownMenuOptions, ContextMenuOptions, MenubarOptions, MenuItemSpec, MenuItemKind, MenubarMenuSpec } from "./menus";

// dialogs & sheets (content parts + open/close helpers over herdr openOverlay)
export { Dialog, AlertDialog, DialogClose, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Sheet, SheetHeader, SheetTitle, SheetDescription, SheetFooter, Drawer, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, openDialog, openSheet, openDrawer, closeDialog, overlayEscape } from "./overlays";
export type { DialogOptions, AlertDialogOptions, SheetOptions, DrawerOptions, OpenDialogSpec, OpenSheetSpec, OpenDrawerSpec, SheetSide, Closeable } from "./overlays";

// data display
export { shadTable as Table, shadTableHeader as TableHeader, shadTableBody as TableBody, shadTableRow as TableRow, shadTableHead as TableHead, shadTableCell as TableCell, shadTableCaption as TableCaption, shadDataTable as DataTable } from "./table";
export type { TableOptions, TableGroupOptions, TableRowOptions, TableHeadOptions, TableCellOptions, TableCaptionOptions, TableCellStyleOptions, TableCellAlign, DataTableOptions, DataTableColumn, DataTableRow } from "./table";
export { shadPagination as Pagination, shadPaginationLink as PaginationLink, shadPaginationEllipsis as PaginationEllipsis, shadPaginationSibling as PaginationSibling, shadPaginationPrevious as PaginationPrevious, shadPaginationNext as PaginationNext, shadScrollArea as ScrollArea } from "./pagination-scroll";
export type { PaginationOptions, PaginationLinkOptions, PaginationEllipsisOptions, PaginationSiblingOptions, PaginationDirection } from "./pagination-scroll";
export { shadAvatar as Avatar, shadAvatarImage as AvatarImage, shadAvatarFallback as AvatarFallback, shadProgress as Progress } from "./avatar-progress";
export type { AvatarOptions, AvatarImageOptions, AvatarFallbackOptions, AvatarSize, ProgressOptions } from "./avatar-progress";
export { shadBarChart as BarChart, shadLineChart as LineChart, shadCarousel as Carousel } from "./extras";
export type { BarChartOptions, LineChartOptions, ChartPoint, CarouselOptions, CarouselNavigateInfo } from "./extras";
export { shadNavigationMenu as NavigationMenu, shadTableOfContents as TableOfContents } from "./navigation";
export type { NavigationMenuOptions, NavigationMenuEntry, NavigationMenuLink, NavigationMenuLinkEntry, NavigationMenuDropdownEntry, TableOfContentsOptions, TableOfContentsItem, TableOfContentsScrollLink } from "./navigation";

// fields
export { shadTextarea as Textarea, shadNumberInput as NumberInput, shadInputGroup as InputGroup, shadInputGroupText as InputGroupText } from "./text-fields";
export type { TextareaOptions, NumberInputOptions, InputGroupOptions } from "./text-fields";
export { shadInputOTP as InputOTP, shadLink as Link } from "./otp-link";
export type { InputOTPOptions, LinkOptions } from "./otp-link";
export { shadCalendar as Calendar, shadDatePicker as DatePicker, format_date } from "./calendar";
export type { CalendarOptions, DatePickerOptions } from "./calendar";
export { shadSlider as Slider } from "./slider";
export type { SliderOptions, SliderOrientation } from "./slider";
export { shadForm as Form, shadFormField as FormField, shadFormLabel as FormLabel, shadFormDescription as FormDescription, shadFormMessage as FormMessage, shadToast as Toast, newForm, formValue, setFormValue, setFormError, formError } from "./form-toast";
export type { FormOptions, FormFieldOptions, FormLabelOptions, FormDescriptionOptions, FormMessageOptions, ToastOptions, ToastLevel, ShadFormState } from "./form-toast";

// styled basics
export { shadLabel as Label, shadSeparator as Separator, shadSkeleton as Skeleton, shadAlert as Alert, shadAlertTitle as AlertTitle, shadAlertDescription as AlertDescription, shadBreadcrumb as Breadcrumb, shadBreadcrumbItem as BreadcrumbItem, shadBreadcrumbSeparator as BreadcrumbSeparator, interleaveBreadcrumbItems, shadAspectRatio as AspectRatio } from "./styled-basics";
export type { LabelOptions, SeparatorOptions, SeparatorOrientation, SkeletonOptions, AlertOptions, AlertTitleOptions, AlertDescriptionOptions, AlertVariant, BreadcrumbOptions, BreadcrumbItemOptions, BreadcrumbSeparatorOptions, AspectRatioOptions } from "./styled-basics";

// a11y helpers
export { shadTooltip as Tooltip } from "./tooltip-badge-a11y";
export type { TooltipOptions } from "./tooltip-badge-a11y";
