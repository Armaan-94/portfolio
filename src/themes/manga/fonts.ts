import localFont from "next/font/local";

/**
 * Both faces are by Japanese foundries, which is the point.
 *
 * The brief was English text that still feels like an old manga print, and the
 * honest way to get that is to set Latin in type that was drawn in Japan rather
 * than to reach for a novelty "comic" font. Zen Kaku Gothic New is a modern
 * gothic whose Latin is properly drawn rather than an afterthought, and Zen Old
 * Mincho is a traditional mincho that carries the vintage-print register for
 * labels and stamps.
 *
 * The files are local (typeface/, Latin only, OFL) rather than next/font/google:
 * for a Japanese family that loader writes an @font-face rule for every CJK
 * slice, about 850 of them and 224KB of compressed render-blocking CSS, for a
 * page set in English. The few Japanese marks use the system face.
 *
 * preload:false so no page pays for them before it needs them.
 */
export const zenKaku = localFont({
  variable: "--font-zen-kaku",
  src: [
    { path: "./typeface/zen-kaku-400.woff2", weight: "400" },
    { path: "./typeface/zen-kaku-500.woff2", weight: "500" },
    { path: "./typeface/zen-kaku-700.woff2", weight: "700" },
    { path: "./typeface/zen-kaku-900.woff2", weight: "900" },
  ],
  display: "swap",
  preload: false,
});

export const zenMincho = localFont({
  variable: "--font-zen-mincho",
  src: [
    { path: "./typeface/zen-old-mincho-400.woff2", weight: "400" },
    { path: "./typeface/zen-old-mincho-700.woff2", weight: "700" },
    { path: "./typeface/zen-old-mincho-900.woff2", weight: "900" },
  ],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
});

export const mangaFontVars = `${zenKaku.variable} ${zenMincho.variable}`;
