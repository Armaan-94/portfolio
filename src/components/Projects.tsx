import { projects, type Project } from "@/content";
import { Section } from "./Section";
import { BranchingDiagram, NeuralDiagram } from "./Diagrams";
import { ArrowUpRightIcon } from "./Icons";

// content.ts lists the two featured projects first; these line up with them.
const FEATURED = [
  { label: "01 / Backend engineering", Diagram: BranchingDiagram },
  { label: "02 / Applied intelligence", Diagram: NeuralDiagram },
];

export function Projects() {
  return (
    <Section
      id="projects"
      tone="graphite"
      eyebrow="02 / Selected work"
      title="Ideas. Engineered."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {FEATURED.map(({ label, Diagram }, i) => {
          const project = projects[i];
          return (
            <article
              key={project.title}
              className="ap-card flex flex-col overflow-hidden"
            >
              <div className="ap-grid border-b border-edge p-6 sm:p-10">
                <Diagram labels className="mx-auto w-full max-w-sm" />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="ap-label text-technical">{label}</p>
                <h3 className="ap-h3 mt-3">{project.title}</h3>
                <p className="mt-4 flex-1 leading-relaxed text-body">
                  {project.description}
                </p>
                <Stack items={project.stack} />
                <Links project={project} />
              </div>
            </article>
          );
        })}
      </div>

      <ul className="mt-12 border-t border-edge">
        {projects.slice(FEATURED.length).map((project) => (
          <li
            key={project.title}
            className="grid gap-x-8 gap-y-3 border-b border-edge py-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-medium tracking-tight">
                {project.title}
              </h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-body">
                {project.description}
              </p>
            </div>
            <div className="lg:col-span-5">
              <Stack items={project.stack} />
              <Links project={project} />
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul aria-label="Built with" className="mt-5 flex flex-wrap gap-2 lg:mt-4">
      {items.map((item) => (
        <li key={item} className="ap-tag">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Links({ project }: { project: Project }) {
  const links = [
    { label: "Code", href: project.code },
    { label: "Live site", href: project.live },
  ];
  return (
    <div className="mt-4 flex flex-wrap gap-6">
      {links.map(({ label, href }) =>
        href ? (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="ap-link font-semibold text-technical"
          >
            {label}
            <span className="sr-only">: {project.title}</span>
            <ArrowUpRightIcon width={16} height={16} className="text-coral" />
          </a>
        ) : null
      )}
    </div>
  );
}
