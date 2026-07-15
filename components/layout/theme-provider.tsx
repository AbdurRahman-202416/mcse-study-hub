"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export const THEMES = [
  "light",
  "dark",
  "sepia",
  "oled",
  "contrast",
  "pink",
] as const;
export type ThemeName = (typeof THEMES)[number];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={[...THEMES]}
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
