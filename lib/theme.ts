import type { AccentSwatch, FontPreset } from "@/types/theme";

/**
 * Accent color presets matching Screen 3g ("Make it yours") and `styles/colors.css`.
 */
export const ACCENT_SWATCHES: readonly AccentSwatch[] = [
  {
    id: "purple",
    label: "Purple",
    cssVar: "--color-brand-purple",
    hex: "#592eff",
  },
  {
    id: "charcoal",
    label: "Charcoal",
    cssVar: "--color-brand-charcoal",
    hex: "#18171d",
  },
  {
    id: "orange",
    label: "Orange",
    cssVar: "--color-brand-orange",
    hex: "#ff4d00",
  },
  {
    id: "red",
    label: "Red",
    cssVar: "--color-brand-red",
    hex: "#e9281f",
  },
] as const;

/**
 * Typography presets from Screen 3g ("Make it yours").
 */
export const FONT_PRESETS: readonly FontPreset[] = [
  { id: "geist", label: "Geist" },
  { id: "figtree", label: "Figtree" },
  { id: "dm-sans", label: "DM Sans" },
  { id: "urbanist", label: "Urbanist" },
] as const;
