import type { Metadata, Viewport } from "next";
import { ThemeShell } from "@/themes/ThemeShell";
import { WeylandLayout } from "@/themes/weyland/Layout";
import { weylandFontVars } from "@/themes/weyland/fonts";

/** Static route for the weyland theme. */
export const viewport: Viewport = {
  themeColor: "#08110f",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
};

export default function WeylandPage() {
  return (
    <ThemeShell theme="weyland" fontVars={weylandFontVars}>
      <WeylandLayout />
    </ThemeShell>
  );
}
