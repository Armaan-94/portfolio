import type { CSSProperties } from "react";

import { leetcode } from "@/content";
import { getLeetCodeData, DAYS } from "@/lib/leetcode";
import { Section } from "./Section";
import { Cascade } from "./Cascade";
import { ArrowUpRightIcon } from "./Icons";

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
      tone="graphite"
      title="Consistent reps on the fundamentals."
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-body">LeetCode: {subtitle}</p>
        <a
          href={leetcode.url}
          target="_blank"
          rel="noreferrer noopener"
          className="ap-link font-semibold text-technical"
        >
          View profile
          <ArrowUpRightIcon width={16} height={16} />
        </a>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
        {numbers.map((n) => (
          <div key={n.label} className="border-l border-edge pl-4">
            <dt className="ap-label text-muted">{n.label}</dt>
            <dd className="mt-1 font-display text-3xl font-medium tabular-nums text-ink">
              {n.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 overflow-x-auto pb-1 [container-type:inline-size]">
        <Cascade
          className="grid w-max gap-[3px]"
          style={
            {
              // Cells fill the row, so a short period neither floats in it nor
              // scrolls on phones. Below 7px the row scrolls.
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>{[data.period, leetcode.badge].filter(Boolean).join(" · ")}</span>
        <span className="flex items-center gap-1.5" aria-hidden>
          Less
          {HEAT_COLORS.map((c, i) => (
            <span
              key={i}
              className="size-[11px] rounded-[2px]"
              style={{
                backgroundColor: c,
                boxShadow: i === 0 ? EMPTY_RING : undefined,
              }}
            />
          ))}
          More
        </span>
      </div>
    </Section>
  );
}
