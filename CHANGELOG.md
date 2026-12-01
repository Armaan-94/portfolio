# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project aims
to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The default theme is redesigned: plum, mineral and coral palette; Space
  Grotesk, Geist and IBM Plex Mono; a new section order with a metrics band,
  project system diagrams, expandable experience rows and links to the other
  themes. The favicon and share image follow the new palette.

### Removed

- The liquid-glass orb and its particle layers, the `src/three` engine, and the
  `three`, `@react-three/*` and `motion` dependencies. A 2D canvas object takes
  its place in the hero. Older entries below describe the removed orb.

### Added

- Traveling orb: the WebGL layer becomes a fixed viewport-height layer so the
  orb persists past the hero, shrinking and drifting to the margin as you
  scroll, with its palette drifting per section. Gated to mid/high tier with
  full motion; reduced motion and every touch device keep the previous
  hero-only behavior.
- Runtime FPS governor that ratchets quality down (dpr, particle draw range,
  bloom) when frames get expensive, on top of the existing device-tier
  heuristic.
- Scroll-driven CSS behind `@supports`: a reading-progress hairline on the nav
  and section rules that draw themselves in.
- Staggered cascade on the LeetCode heatmap.
- Cursor spotlights on the Skills and Experience cards, and hover lift on chips.
- CSS fallback for the canvas: shown while the Three.js chunk loads, when WebGL
  is unavailable, and if the GL context is lost.
- Optional `blur`, `scale`, `variant` and `duration` props on `Reveal`.
- Load moment: the starfield converges into the wordmark, holds, then scatters.
  Once per session, skipped under reduced motion, on touch devices, and on any
  deliberate input.
- Repository engineering: CI (lint / type-check / build), CodeQL, Dependabot,
  community health files, `.editorconfig`, `.gitattributes`, formatting config,
  and this changelog.

### Changed

- About no longer restates the CGPA in the education line directly above the
  stat card that already shows it.
- Résumé PDF and site content updated to the latest résumé: CGPA 8.77,
  Biocipher tenure through Aug 2026, expanded Biocipher bullets, and an AI
  Tools skill group.

### Fixed

- Footer links (GitHub, LinkedIn, LeetCode, Back to top) were unclickable. The
  hero's `isolate` makes it a positioned stacking context, which paints above
  non-positioned siblings, so the fixed canvas layer sat over the footer's
  static links. Content sections and the footer are now positioned, so they
  reliably out-paint the canvas, and the layer also releases pointer events past
  the hero.
- The hero's legibility scrim and bottom hairline both end exactly at the hero's
  bottom edge, which drew a hard seam across the orb now that the canvas
  persists past it. Both fade out over the first quarter viewport.
- The traveling orb and the load moment were gated on the render quality tier,
  which drops to `low` on any viewport under 700px on its smaller side. Both
  silently did nothing in an ordinary windowed browser. They now gate on device
  capability instead, so viewport size no longer disables them.
- The canvas now fades as the orb travels, driven per frame from the raw scroll
  position. Previously it dimmed only once the hero had fully left the viewport,
  by which point the orb was washing out the first paragraphs of About.
- `SpotlightCard` no longer calls `getBoundingClientRect` on every pointer
  move; the box is cached and invalidated on scroll and resize.
- The orb releases hover and restores the cursor when it travels out of the
  hero. Previously, if it moved out from under a stationary cursor no
  `pointerout` fired, so the pointer cursor stuck for the rest of the session.

## [0.1.0] - 2026-07-24

### Added

- Immersive WebGL hero (React Three Fiber): liquid-glass shader orb with
  procedural refraction/reflection and chromatic dispersion, cursor-reactive
  camera and interaction, layered particle atmosphere (starfield, dust,
  orbital), cinematic scroll, and device-tier quality scaling.
- Premium glass and magnetic buttons, cursor-spotlight project cards, hero
  parallax; full `prefers-reduced-motion` support.
- Working contact form backed by a `/api/contact` route (Resend) with
  server-side validation and a honeypot.
- About-section portrait and downloadable resume.

[Unreleased]: https://github.com/Armaan-94/portfolio/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Armaan-94/portfolio/releases/tag/v0.1.0
