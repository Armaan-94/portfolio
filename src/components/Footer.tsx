import { profile } from "@/content";
import { ViewCount } from "@/components/shared/ViewCount";
import { ArrowUpIcon } from "./Icons";

const LINKS = [
  { label: "GitHub", href: profile.links.github },
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "LeetCode", href: profile.links.leetcode },
  { label: "Email", href: `mailto:${profile.email}` },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-graphite">
      <div className="ap-wrap flex flex-col gap-6 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-xl font-bold tracking-tight">
            {profile.name}
          </p>
          <p className="mt-1 text-sm text-muted">
            © {year} · Open to software engineering roles
          </p>
          <ViewCount className="mt-1 block text-sm text-muted" />
        </div>

        <ul className="flex flex-wrap items-center gap-x-6">
          {LINKS.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer noopener"
                className="ap-link"
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="#hero" className="ap-link font-semibold text-technical">
              Back to top
              <ArrowUpIcon width={16} height={16} />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
