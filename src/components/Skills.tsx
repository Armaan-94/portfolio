import type { ComponentType } from "react";
import { skills } from "@/content";
import { Section } from "./Section";
import {
  BranchingDiagram,
  CloudDiagram,
  NestedDiagram,
  NeuralDiagram,
} from "./Diagrams";

// Only groups with a drawing of their own get one.
const DIAGRAMS: Record<string, ComponentType<{ className?: string }>> = {
  "Backend & Frameworks": BranchingDiagram,
  "AI Engineering": NeuralDiagram,
  "Cloud & DevOps": CloudDiagram,
  Frontend: NestedDiagram,
};

export function Skills() {
  return (
    <Section
      id="skills"
      tone="graphite"
      eyebrow="04 / Technical capabilities"
      title="My engineering toolkit."
    >
      <ul className="border-t border-edge">
        {skills.map(({ group, items }) => {
          const Diagram = DIAGRAMS[group];
          return (
            <li
              key={group}
              className="grid items-center gap-x-8 gap-y-4 border-b border-edge py-6 md:grid-cols-[7rem_14rem_1fr]"
            >
              <div className={Diagram ? "w-24" : "max-md:hidden"}>
                {Diagram ? <Diagram className="w-full" /> : null}
              </div>
              <h3 className="font-display text-xl font-medium tracking-tight">
                {group}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <li key={item} className="ap-tag">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
