"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content";
import {
  ArrowUpRightIcon,
  CloseIcon,
  GitHubIcon,
  LinkedInIcon,
  MenuIcon,
} from "./Icons";
import { ThemeDots } from "@/components/shared/ThemeDots";
import { useDismissMenu } from "@/lib/useDismissMenu";
import { useScrollSpy } from "@/lib/useScrollSpy";

const LINKS = [
  { label: "Work", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "About", href: "#about" },
];

// The phone menu has room for the two destinations the bar leaves out.
const MENU_LINKS = [
  ...LINKS,
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

// "coding" has no link, but it must be watched or the indicator would stick on
// the section above it.
const SECTION_IDS = [
  "hero",
  ...MENU_LINKS.map((l) => l.href.slice(1)),
  "coding",
];

const ICON_LINK =
  "grid h-11 w-11 place-items-center rounded-md text-body transition-colors hover:text-ink";

export function Nav() {
  const [open, setOpen] = useState(false);
  useDismissMenu(open, setOpen);
  const active = useScrollSpy(SECTION_IDS, "hero");

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-hairline/60 bg-canvas">
      <nav
        aria-label="Primary"
        className="ap-wrap flex h-16 items-center justify-between gap-4 md:h-18 lg:h-20"
      >
        <a
          href="#hero"
          aria-label={`ap. ${profile.name}, back to top`}
          className="inline-flex min-h-11 min-w-11 items-center font-display text-[1.75rem] font-bold tracking-tighter text-ink"
        >
          ap<span className="text-coral">.</span>
        </a>

        <ul className="hidden items-center gap-2 md:flex lg:gap-6">
          {LINKS.map((link) => {
            const isActive = active === link.href.slice(1);
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  className="inline-flex min-h-11 items-center border-b-2 border-transparent px-2 text-[0.9375rem] text-body transition-colors hover:text-ink aria-[current]:border-coral aria-[current]:text-ink"
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeDots current="default" />
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className={`${ICON_LINK} max-lg:hidden`}
          >
            <GitHubIcon />
          </a>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="LinkedIn"
            className={`${ICON_LINK} max-lg:hidden`}
          >
            <LinkedInIcon />
          </a>
          <a
            href={profile.resume}
            download
            className="ap-btn ap-btn-coral-line max-sm:hidden"
          >
            Resume
            <ArrowUpRightIcon width={16} height={16} />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-11 w-11 place-items-center rounded-md text-ink md:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-hairline/60 bg-canvas md:hidden">
          <ul className="ap-wrap flex flex-col py-3">
            {MENU_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={
                    active === link.href.slice(1) ? "true" : undefined
                  }
                  className="flex min-h-12 items-center border-b border-hairline/60 font-display text-xl text-body aria-[current]:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 pt-4">
              <a
                href={profile.resume}
                download
                onClick={() => setOpen(false)}
                className="ap-btn ap-btn-coral-line"
              >
                Resume
                <ArrowUpRightIcon width={16} height={16} />
              </a>
              <span className="flex">
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="GitHub"
                  className={ICON_LINK}
                >
                  <GitHubIcon />
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="LinkedIn"
                  className={ICON_LINK}
                >
                  <LinkedInIcon />
                </a>
              </span>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
