import type { CSSProperties } from "react";
import { profile } from "@/content";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons";
import { HeroObject } from "./HeroObject";

/** Order of a headline line in the load sequence. */
const line = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The home hero.
 *
 * `copy` draws the same markup for the seam, to sit under the other designs'
 * colours and type: no id and no heading (the page has one of each), and the
 * right column left open for the shared 3D form, which the seam places from
 * the measured position of the real one.
 */
export function Hero({ copy = false }: { copy?: boolean }) {
  const country = profile.location.split(", ").at(-1);
  const Title = copy ? "p" : "h1";

  return (
    <section
      id={copy ? undefined : "hero"}
      className="flex min-h-svh items-center pt-16 md:pt-18 lg:pt-20"
    >
      <div className="ap-wrap grid items-center gap-12 py-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <p className="ap-label flex items-center gap-3 text-body">
            <span aria-hidden className="size-2 rounded-full bg-technical" />
            {profile.title} / {country}
          </p>

          <Title
            className={`ap-hero-title ap-settle mt-6${copy ? " text-ink" : ""}`}
          >
            <span>Building </span>
            <span style={line(1)}>what comes </span>
            <span style={line(2)} className="text-coral">
              next.
            </span>
          </Title>

          <p className="mt-8 font-display text-xl font-bold tracking-tight text-ink uppercase">
            {profile.name}
          </p>
          <p className="ap-label mt-1 text-technical">
            Backend · Applied AI · Cloud
          </p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-body">
            I build backend systems and AI products that ship to production and
            move real numbers.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#projects" className="ap-btn ap-btn-coral">
              Explore my work
              <ArrowUpRightIcon width={18} height={18} />
            </a>
            <a href="#contact" className="ap-btn ap-btn-blue-line">
              Get in touch
              <ArrowRightIcon width={18} height={18} />
            </a>
          </div>

          <p className="ap-label mt-8 flex items-center gap-2 text-technical">
            <span
              aria-hidden
              className="size-[7px] rounded-full bg-technical"
            />
            Open to opportunities
          </p>
        </div>

        <div className="lg:col-span-5">{copy ? null : <HeroObject />}</div>
      </div>
    </section>
  );
}
