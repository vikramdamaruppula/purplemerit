export type AccentThemeId = "purple" | "charcoal" | "orange" | "red";

export type FontPresetId = "geist" | "figtree" | "dm-sans" | "urbanist";

export interface AccentSwatch {
  id: AccentThemeId;
  label: string;
  cssVar: string;
  hex: string;
}

export interface FontPreset {
  id: FontPresetId;
  label: string;
}
