"use client";

import { useEffect, useState } from "react";
import { useMedia } from "@/lib/useMedia";
import { THEMES, type ThemeId } from "@/themes/registry";

/** Matches the veil animation in globals.css. */
const VEIL_MS = 220;

/**
 * The preview renders a real page at a desktop width and is scaled down, so
 * what you see is the actual layout rather than an impression of it. These two
 * numbers are the only place the ratio lives; the CSS reads them.
 */
const FRAME_W = 1280;
const FRAME_H = 800;

/**
 * Theme switcher: a labelled bar fixed to the bottom of the other designs (the
 * home page does not render it), with every name written out. One click switches; a mouse also gets a live preview.
 *
 * This replaced four unlabelled dots in each header, which people did not read
 * as a control. The bar is drawn from the CURRENT theme's tokens, so it cannot
 * clash with the page it sits on.
 *
 * WHY THE PREVIEW IS AN IFRAME. The themes are not skins. Each is a separate
 * statically prerendered route with its own components, its own section order
 * and its own markup, so previewing one means rendering the real route. Only
 * one frame is alive at a time, and each theme gets a fresh element, because
 * changing the src of a live frame adds a step to the Back button.
 */
export function ThemeDots({ current }: { current: ThemeId }) {
  const [preview, setPreview] = useState<ThemeId | null>(null);
  const [leaving, setLeaving] = useState<ThemeId | null>(null);

  // No hover on a touch screen, so the frame is never mounted there: a phone
  // does not fetch a second full document for a thumbnail nobody asked for.
  const canHover = useMedia("(hover: hover) and (pointer: fine)", false);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [preview]);

  // Back can restore this page from the browser's cache exactly as it was left,
  // veil included, which would be a blank screen.
  useEffect(() => {
    const onRestore = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setLeaving(null);
      setPreview(null);
    };
    window.addEventListener("pageshow", onRestore);
    return () => window.removeEventListener("pageshow", onRestore);
  }, []);

  // There is nothing to preview about the page already on screen.
  const show = (id: ThemeId) => setPreview(id === current ? null : id);
  const hide = () => setPreview(null);

  function pick(
    e: React.MouseEvent<HTMLAnchorElement>,
    t: (typeof THEMES)[number]
  ) {
    // Modified clicks belong to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    if (t.id === current) return;
    try {
      sessionStorage.setItem("theme:entering", t.id);
    } catch {
      // Private mode. The next page appears without the fade-up.
    }
    setLeaving(t.id);
    window.setTimeout(() => window.location.assign(t.href), VEIL_MS);
  }

  const previewed = THEMES.find((t) => t.id === preview);
  const leavingTheme = THEMES.find((t) => t.id === leaving);

  return (
    <div
      className="theme-dots"
      role="group"
      aria-label="Theme"
      onPointerLeave={hide}
    >
      {previewed && canHover ? (
        <span
          aria-hidden
          className="theme-dots__preview"
          style={{ background: previewed.swatch[0] }}
        >
          <iframe
            key={previewed.id}
            src={previewed.href}
            title=""
            tabIndex={-1}
            scrolling="no"
            onLoad={(e) => {
              e.currentTarget.dataset.ready = "";
            }}
            width={FRAME_W}
            height={FRAME_H}
          />
        </span>
      ) : null}

      <span aria-hidden className="theme-dots__title">
        Theme
      </span>

      <ul>
        {THEMES.map((t) => (
          <li key={t.id}>
            <a
              href={t.href}
              onClick={(e) => pick(e, t)}
              onPointerEnter={() => show(t.id)}
              onFocus={() => show(t.id)}
              onBlur={hide}
              aria-current={t.id === current ? "page" : undefined}
            >
              {t.label}
            </a>
          </li>
        ))}
      </ul>

      {/* The fade out. Painted in the DESTINATION theme's ground, so the two
          pages meet on the same colour and the switch reads as one move
          rather than as a flash of the old palette. */}
      {leavingTheme ? (
        <span
          aria-hidden
          className="theme-veil theme-dots__veil"
          style={{ background: leavingTheme.swatch[0] }}
        />
      ) : null}
    </div>
  );
}
