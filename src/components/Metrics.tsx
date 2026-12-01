import { stats } from "@/content";

const stat = (label: string) => stats.find((s) => s.label === label)!.value;

// Every figure comes from content.ts; only the formatting happens here.
const METRICS = [
  { value: stat("Records processed"), label: "Records processed" },
  { value: stat("Internships").padStart(2, "0"), label: "Internships" },
  {
    value: stat("Work experience").replace(" year +", " yr+"),
    label: "Experience",
  },
  { value: stat("CGPA"), label: "CGPA" },
];

export function Metrics() {
  return (
    <section
      aria-labelledby="numbers-heading"
      className="bg-graphite pt-16 lg:pt-24"
    >
      <div className="ap-wrap">
        <h2 id="numbers-heading" className="ap-label text-technical">
          01 / Engineering in numbers
        </h2>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {METRICS.map((metric, i) => (
            // Reversed so the figure reads large on top while the term stays
            // first for assistive technology.
            <div
              key={metric.label}
              className="flex flex-col-reverse justify-end gap-2 border-l border-edge pl-4 lg:pl-6"
            >
              <dt className="ap-label text-muted">{metric.label}</dt>
              <dd
                className={`font-display text-[clamp(2.25rem,1rem+4vw,5rem)] leading-none font-bold tracking-tighter whitespace-nowrap uppercase tabular-nums ${i === 0 ? "text-coral" : "text-ink"}`}
              >
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
