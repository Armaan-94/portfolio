import type { ReactNode } from "react";

const TONES = {
  plum: "",
  graphite: "bg-graphite",
  mineral: "ap-light",
  coral: "ap-coral",
};

type SectionProps = {
  id: string;
  /** Which ground the section sits on. */
  tone?: keyof typeof TONES;
  eyebrow?: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

/** Section shell: full-width ground, numbered eyebrow, heading, optional intro. */
export function Section({
  id,
  tone = "plum",
  eyebrow,
  title,
  intro,
  children,
}: SectionProps) {
  // Blue fails contrast on the two light grounds, so those keep graphite.
  const dark = tone === "plum" || tone === "graphite";

  return (
    <section id={id} data-tone={tone} className={`ap-section ${TONES[tone]}`}>
      <div className="ap-wrap">
        <header className="ap-rise">
          {eyebrow ? (
            <p className={`ap-label mb-4 ${dark ? "text-technical" : ""}`}>
              {eyebrow}
            </p>
          ) : null}
          <h2 className="ap-h2">{title}</h2>
          {intro ? (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">{intro}</p>
          ) : null}
        </header>
        <div className="mt-12 lg:mt-16">{children}</div>
      </div>
    </section>
  );
}
