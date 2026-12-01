import { THEMES } from "@/themes/registry";
import { ArrowRightIcon } from "./Icons";

/**
 * The other three remodels of this site. Plain links with full page loads:
 * each theme brings its own CSS, fonts and viewport.
 */
export function OtherThemes() {
  return (
    <section
      aria-labelledby="themes-heading"
      data-tone="plum"
      className="ap-section"
    >
      <div className="ap-wrap">
        <h2 id="themes-heading" className="ap-h2 ap-rise">
          Same work, three other builds.
        </h2>
        <ul className="mt-12 border-t border-hairline">
          {THEMES.filter((theme) => theme.id !== "default").map((theme) => (
            <li key={theme.id} className="border-b border-hairline">
              <a
                href={theme.href}
                className="group grid grid-cols-[3rem_1fr_1.5rem] items-center gap-4 py-5 md:grid-cols-[3rem_14rem_1fr_1.5rem]"
              >
                <span
                  aria-hidden
                  className="grid size-12 place-items-center rounded-md border border-hairline"
                  style={{ background: theme.swatch[0] }}
                >
                  <span
                    className="size-5 rounded-full"
                    style={{ background: theme.swatch[2] }}
                  />
                </span>
                <span className="ap-h3 underline-offset-4 group-hover:underline">
                  {theme.label}
                </span>
                <span className="text-body max-md:col-start-2 max-md:row-start-2">
                  {theme.tagline}
                </span>
                <ArrowRightIcon className="max-md:col-start-3 max-md:row-start-1" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
