import type { Viewport } from "next";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { SeamHero } from "@/components/seam/SeamHero";
import { seamFontVars } from "@/components/seam/fonts";
import { Metrics } from "@/components/Metrics";
import { Projects } from "@/components/Projects";
import { Experience } from "@/components/Experience";
import { Skills } from "@/components/Skills";
import { CodingActivity } from "@/components/CodingActivity";
import { About } from "@/components/About";
import { OtherThemes } from "@/components/OtherThemes";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ThemeShell } from "@/themes/ThemeShell";
import { defaultFontVars } from "@/themes/default/fonts";

export const viewport: Viewport = {
  themeColor: "#412a39",
  colorScheme: "dark",
};

/**
 * The default theme.
 *
 * Everything in src/components IS this theme; the other themes live in
 * src/themes/<id> and render the same content from src/content.ts in their own
 * way. Design decisions are recorded in DESIGN.md.
 */
export default function Home() {
  return (
    <ThemeShell theme="default" fontVars={`${defaultFontVars} ${seamFontVars}`}>
      <Nav />
      <main id="content">
        <SeamHero base={<Hero />} copy={<Hero copy />} />
        <Metrics />
        <Projects />
        <Experience />
        <Skills />
        <CodingActivity />
        <About />
        <OtherThemes />
        <Contact />
      </main>
      <Footer />
    </ThemeShell>
  );
}
