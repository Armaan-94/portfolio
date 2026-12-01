import { JetBrains_Mono } from "next/font/google";
import { mangaFontVars } from "@/themes/manga/fonts";
import { retroFontVars } from "@/themes/retro/fonts";

/**
 * The faces the seam draws the other designs in. Manga and Retro already ship
 * with preload off. Weyland's own file preloads, which on the home page would
 * put a font ahead of the headline, so the seam declares the two weights it
 * uses with preload off. All of them are fetched only when first painted, and
 * the seam paints after the page is idle.
 */
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600"],
  preload: false,
});

export const seamFontVars = `${mangaFontVars} ${jetbrains.variable} ${retroFontVars}`;
