// Typer för temat (core/theme.js). Håll i takt med koden.

export type Hex = `#${string}`;
export type ColorValue = Hex | { light: Hex; dark?: Hex } | [Hex, Hex];
export type ColorName =
  | "bg" | "ink" | "muted" | "line" | "card" | "mine" | "brand" | "brand-deep" | "on-brand"
  | "accent" | "on-accent" | "danger" | "ok";

/** Det föreningen skriver i ui/config.js under theme. Allt är valfritt. */
export interface ThemeInput {
  name?: string;
  /** Fil bredvid appen i ui/ (svg, png, webp), en data:-bild, eller false för ingen logga. */
  logo?: string | false;
  colors?: Partial<Record<ColorName, ColorValue>>;
  fonts?: { body?: string; heading?: string };
  radius?: number;
}

export interface Theme {
  name: string;
  logo: string | null;
  colors: Record<ColorName, { light: Hex; dark: Hex }>;
  fonts: { body: string; heading: string };
  radius: number;
}

export type ComponentName = "brand" | "header" | "hero" | "footer";

export const DEFAULT_THEME: Theme;
export const COMPONENTS: ComponentName[];
export function resolveTheme(theme?: ThemeInput): { theme: Theme; errors: string[] };
export function themeVars(theme: Theme, opts?: { darkMode?: boolean }): Record<string, string>;
export function mergeComponents<T extends Record<string, Function>>(defaults: T, overrides?: Partial<Record<ComponentName, Function>>): T;
