import { JetBrains_Mono } from "next/font/google";

// The whole theme is set in this one face. Imported only by app/weyland.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const weylandFontVars = jetbrainsMono.variable;
