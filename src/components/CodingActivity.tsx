import type { CSSProperties } from "react";

import { leetcode } from "@/content";
import { getLeetCodeData, DAYS } from "@/lib/leetcode";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import { Cascade } from "./Cascade";
import { LeetCodeIcon, ExternalIcon } from "./Icons";

const HEAT_COLORS = [
  "transparent",
  "var(--color-hm-1)",
  "var(--color-hm-2)",
  "var(--color-hm-3)",
  "var(--color-hm-4)",
];

// An empty day is a grey outline, not a filled block.
const EMPTY_RING =
  "inset 0 0 0 1px color-mix(in srgb, var(--color-muted) 30%, transparent)";

export function CodingActivity() {
  // Live LeetCode data read from the committed snapshot; falls back gracefully.
  const data = getLeetCodeData();
  const { cells } = data;
  const weeks = Math.ceil(cells.length / DAYS);
  const isLive = data.source === "live";

  const numbers = [
    { label: "Solved", value: data.solved },
    { label: "Easy", value: data.easy },
    { label: "Medium", value: data.medium },
    { label: "Active days", value: data.activeDays },
  ];

  const subtitle =
    `${data.submissionsPastYear} submissions in the past year` +
    (data.streak > 0 ? ` · longest streak ${data.streak} days` : "");

  const heatLabel = isLive
    ? `LeetCode submission heatmap, ${data.period}: ${data.activeDays} active days`
    : `Illustrative submission heatmap, roughly ${data.activeDays} active days`;

  return (
    <Section
      id="coding"
      eyebrow="05 / Coding activity"
      title="Consistent reps on the fundamentals."
    >
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-hairline bg-gradient-to-b from-surface to-surface-2">
          <div className="flex flex-col gap-6 p-6 sm:p-8">
            {/* header row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-hairline bg-canvas text-cyan">
                  <LeetCodeIcon width={20} height={20} />
                </span>
                <div>
                  <p className="font-medium text-ink">LeetCode</p>
                  <p className="font-mono text-xs text-muted">{subtitle}</p>
                </div>
              </div>
              <a
                href={leetcode.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex w-fit items-center gap-1.5 rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-body transition-colors hover:border-indigo hover:text-ink"
              >
                View profile
                <ExternalIcon width={14} height={14} />
              </a>
            </div>

            {/* numbers */}
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {numbers.map((n) => (
                <div
                  key={n.label}
                  className="rounded-lg border border-hairline bg-canvas/40 px-4 py-3"
                >
                  <dt className="font-mono text-[11px] tracking-wide text-muted uppercase">
                    {n.label}
                  </dt>
                  <dd className="mt-0.5 text-xl font-semibold tabular-nums text-ink">
                    {n.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* heatmap */}
            <div>
              <div className="overflow-x-auto pb-1 [container-type:inline-size]">
                <Cascade
                  className="grid w-max gap-[3px]"
                  style={
                    {
                      // Cells fill the card, so a short period neither floats in
                      // it nor scrolls on phones. Below 7px the row scrolls.
                      "--cell": `clamp(7px, calc((100cqw - ${(weeks - 1) * 3}px) / ${weeks}), 20px)`,
                      gridAutoColumns: "var(--cell)",
                      gridAutoFlow: "column",
                      gridTemplateRows: `repeat(${DAYS}, var(--cell))`,
                    } as CSSProperties
                  }
                  role="img"
                  aria-label={heatLabel}
                >
                  {cells.map((level, i) => (
                    <span
                      key={i}
                      className="rounded-[2px]"
                      style={
                        {
                          backgroundColor: HEAT_COLORS[level],
                          boxShadow: level === 0 ? EMPTY_RING : undefined,
                          "--i": i,
                        } as CSSProperties
                      }
                    />
                  ))}
                </Cascade>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-faint">
                  {[data.period, leetcode.badge].filter(Boolean).join(" · ")}
                </span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-faint">
                  Less
                  {HEAT_COLORS.map((c, i) => (
                    <span
                      key={i}
                      className="h-[11px] w-[11px] rounded-[2px]"
                      style={{
                        backgroundColor: c,
                        boxShadow: i === 0 ? EMPTY_RING : undefined,
                      }}
                    />
                  ))}
                  More
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
