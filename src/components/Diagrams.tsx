import type { ReactNode } from "react";

/* One small drawing per engineering domain. All decorative: the text beside
   each one carries the same information. */

type DiagramProps = {
  className?: string;
  /** Only the large drawings have room for words. */
  labels?: boolean;
};

function Frame({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 200"
      fill="none"
      strokeWidth={1.5}
      strokeLinejoin="round"
      className={`stroke-technical [&_*]:[vector-effect:non-scaling-stroke] [&_text]:fill-mineral [&_text]:stroke-none [&_text]:font-mono [&_text]:text-[12px] ${className}`}
    >
      {children}
    </svg>
  );
}

/** Gateway, two services, one database. */
export function BranchingDiagram({ className, labels }: DiagramProps) {
  const boxes = [
    { x: 110, y: 14, name: "Gateway" },
    { x: 30, y: 84, name: "Service A" },
    { x: 190, y: 84, name: "Service B" },
    { x: 110, y: 154, name: "Database" },
  ];
  return (
    <Frame className={className}>
      <path d="M160 46v18H80v20M160 64h80v20M80 116v20h80v18M240 116v20h-80" />
      {boxes.map(({ x, y, name }) => (
        <g key={name}>
          <rect
            x={x}
            y={y}
            width={100}
            height={32}
            rx={6}
            className={name === "Database" ? "stroke-coral" : undefined}
          />
          {labels ? (
            <text x={x + 50} y={y + 20} textAnchor="middle">
              {name}
            </text>
          ) : null}
        </g>
      ))}
    </Frame>
  );
}

const NET = [
  { x: 56, ys: [48, 88, 128], name: "Scan" },
  { x: 160, ys: [28, 68, 108, 148], name: "Vision LLM" },
  { x: 264, ys: [68, 108], name: "Score" },
];

/** A small neural net, hidden layer in coral. */
export function NeuralDiagram({ className, labels }: DiagramProps) {
  const links = NET.slice(1)
    .flatMap((layer, i) =>
      NET[i].ys.flatMap((from) =>
        layer.ys.map((to) => `M${NET[i].x} ${from}L${layer.x} ${to}`)
      )
    )
    .join("");
  return (
    <Frame className={className}>
      <path d={links} strokeOpacity={0.45} />
      {NET.map((layer, i) => (
        <g key={layer.name}>
          {layer.ys.map((y) => (
            <circle
              key={y}
              cx={layer.x}
              cy={y}
              r={9}
              className={
                i === 1 ? "fill-coral stroke-coral" : "fill-graphite-2"
              }
            />
          ))}
          {labels ? (
            <text x={layer.x} y={188} textAnchor="middle">
              {layer.name}
            </text>
          ) : null}
        </g>
      ))}
    </Frame>
  );
}

/** Three stacked isometric layers. */
export function CloudDiagram({ className }: DiagramProps) {
  return (
    <Frame className={className}>
      <path d="M60 55v90M260 55v90M160 85v90" strokeOpacity={0.45} />
      {[145, 100, 55].map((y) => (
        <path
          key={y}
          d={`M160 ${y - 30}L260 ${y}L160 ${y + 30}L60 ${y}Z`}
          className={y === 55 ? "stroke-coral" : undefined}
        />
      ))}
    </Frame>
  );
}

/** Interface inside component inside page. */
export function NestedDiagram({ className }: DiagramProps) {
  return (
    <Frame className={className}>
      <rect x={40} y={16} width={240} height={168} rx={8} />
      <path d="M40 44h240" />
      <rect x={60} y={60} width={200} height={108} rx={6} />
      <rect
        x={80}
        y={80}
        width={96}
        height={68}
        rx={4}
        className="stroke-coral"
      />
      <path d="M192 88h48M192 108h48M192 128h32" />
    </Frame>
  );
}
