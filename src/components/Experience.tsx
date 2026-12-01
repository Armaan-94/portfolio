import { experience } from "@/content";
import { Section } from "./Section";
import { ArrowRightIcon } from "./Icons";

export function Experience() {
  return (
    <Section
      id="experience"
      tone="mineral"
      eyebrow="03 / Professional experience"
      title="Built in the real world."
    >
      <ol className="border-t border-graphite/25">
        {experience.map((job, i) => (
          <li key={job.company} className="border-b border-graphite/25">
            {/* Native disclosure: works without JavaScript. */}
            <details className="ap-row" open={i === 0}>
              <summary className="grid grid-cols-[2.5rem_1fr_1.5rem] items-center gap-x-3 py-6 md:grid-cols-[4rem_1fr_auto_1.5rem] md:gap-x-6">
                <span aria-hidden className="ap-label self-start pt-1.5">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="ap-row-title ap-h3 block">
                    {job.company}
                  </span>
                  <span className="mt-1 block text-graphite/80">
                    {job.role}
                  </span>
                  <span className="ap-label mt-1 block md:hidden">
                    {job.period}
                  </span>
                </span>
                <span className="ap-label hidden md:block">{job.period}</span>
                <ArrowRightIcon className="ap-row-arrow" />
              </summary>
              <div className="pb-8 pl-[3.25rem] md:pl-[5.5rem]">
                <p className="ap-label">{job.location}</p>
                <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed marker:text-graphite/50">
                  {job.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <ul aria-label="Stack" className="mt-5 flex flex-wrap gap-2">
                  {job.stack.map((item) => (
                    <li
                      key={item}
                      className="rounded-sm border border-graphite/35 px-2.5 py-1 font-mono text-[0.8125rem]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </Section>
  );
}
