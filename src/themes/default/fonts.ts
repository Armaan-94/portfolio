import { Geist, IBM_Plex_Mono, Space_Grotesk } from "next/font/google";

// Imported only by app/page.tsx, so the other themes never download these.
// Preload stays on: this is the front door and the headline is its LCP.

const display = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const body = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
});

export const defaultFontVars = `${display.variable} ${body.variable} ${mono.variable}`;
