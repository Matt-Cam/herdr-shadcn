// herdr-shadcn — shadcn/ui components for Herdr desktop mods.
//
// Bundled into a mod's folder as ./herdr-shadcn.js and imported from there:
//   import { Button, Card, Badge } from "./herdr-shadcn.js";
//
// Colors come from the active Herdr theme (see tokens.ts); nothing is
// hardcoded, so a mod keeps working in light and dark themes alike.

export { shadButton as Button } from "./button";
export type { ButtonVariant, ButtonSize, ButtonOptions } from "./button";
export { tokens, with_alpha } from "./tokens";
export { shadBadge as Badge } from "./badge";
export type { BadgeVariant, BadgeOptions } from "./badge";
export { shadCard as Card, shadCardHeader as CardHeader, shadCardTitle as CardTitle, shadCardDescription as CardDescription, shadCardContent as CardContent, shadCardFooter as CardFooter } from "./card";
export type { CardOptions } from "./card";
export { shadTabs as Tabs } from "./tabs";
export type { TabsOptions } from "./tabs";
export { shadInput as Input } from "./input";
export type { InputOptions } from "./input";
export type { ShadcnTokens } from "./tokens";
