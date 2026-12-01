# Design decisions: default theme (`/`)

Source: the owner's "Portfolio design system — Expressive Digital Modernism"
specification. This records how `/` applies it and where it departs. `/manga`,
`/weyland` and `/retro` have their own designs and are not covered here.

**Thesis:** a software engineer's portfolio that shows engineering through
structure and computed graphics. It is not a SaaS landing page or a terminal
imitation (`/weyland` already owns the terminal).

**People and context:** recruiters and engineers, on a short first visit, on a
laptop or a phone, deciding whether to read further or get in touch.

**Core job:** within the first screen, say who this is and what they build, then
offer the work and a way to make contact.

**Domain vernacular:** gateway, service, database, pipeline, request, record,
network graph, mesh, layer.

**Personality:** intelligent, confident, curious; never: generic.

## Type

| Family                | Role                                          |
| --------------------- | --------------------------------------------- |
| Space Grotesk 500–700 | Headline, section and project titles, figures |
| Geist 400–600         | Body, navigation, buttons                     |
| IBM Plex Mono 400–500 | Short technical labels and tags only          |

Tracking is `-0.05em` on the hero, `-0.03em` on headings and `0.06em` on
uppercase labels. Sizes use `clamp()`. Fonts load per route, so other themes do
not download them.

## Color

| Token         | Hex       | Role                                                  |
| ------------- | --------- | ----------------------------------------------------- |
| Black cherry  | `#412A39` | Ground                                                |
| Mineral white | `#EAE7E4` | Text on dark; the experience section's ground         |
| Graphite      | `#25232C` | Technical surfaces and footer                         |
| Glacial blue  | `#91B5FF` | Technical information and detail                      |
| Hyper coral   | `#FF706B` | Action and emphasis; the contact section's ground     |
| Smoked mauve  | `#9C879B` | Decoration only; readable secondary text is `#C5B7C2` |

Surfaces alternate so the page is not one long dark field. Text on coral is
graphite, never white. On the mineral and coral grounds the focus ring turns
graphite, because blue and coral rings do not show there.

## Shape

Radius: card 8px, button and field 6px, tag 4px. Depth comes from borders and
surface contrast, not shadows. No glass.

## Density and layout

12 columns, content capped at 1440px, hero split 7/5 from 1024px. Navigation is
64, 72 and 80px tall. Below 1024px the headline and buttons come before the
graphic. Lists with dividers carry the dense information; only the two featured
projects are cards.

Order: hero, figures (01), work (02), experience (03), toolkit (04), coding
activity, about, other themes, contact (05).

## Motion

| What moves                                        | Timing                                 |
| ------------------------------------------------- | -------------------------------------- |
| Hero object: network, torus, particle field, mesh | 6s per shape, 24s cycle                |
| Headline lines on load                            | 650ms, 70ms stagger, transform only    |
| Section headings as they scroll in                | 24px of travel, CSS scroll timeline    |
| Button hover and press                            | 3px lift in 180ms; scale 0.97 in 100ms |
| Card hover and focus                              | 3px lift in 250ms                      |
| Experience row arrow                              | 200ms                                  |

Text never starts transparent, so it is readable before and without JavaScript.
Reduced motion stills the object and removes the lifts and entrances. Scrolling
is never taken over.

## Voice

1. Say what was built in plain words.
2. Buttons name where they go or what they do: "Explore my work", "Send message".
3. Figures come from `src/content.ts`; none are invented.

Sample empty state: a day with no submissions is a grey outline, not a filled
block. Sample success: "Message sent". Errors show the server's reason and move
focus to it.

## Signature detail

The procedural object in the hero. It follows a mouse, moves between four
structures, carries coral pulses along its edges like requests, and can be
paused or set to a chosen shape. It is Canvas 2D with no 3D library, stops when
off screen, and has a static SVG for the server render.

## Departures from the specification

| Specification                            | Here                                       | Why                                                                        |
| ---------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| Lucide icons                             | Local icons drawn at a 1.6 stroke          | Same look without a dependency for a dozen glyphs                          |
| Section entrance with opacity            | Travel only                                | Starting transparent hides content when scripts fail                       |
| Masked text reveal                       | Unmasked settle                            | Same reason                                                                |
| Navigation indicator slides              | Underline changes on the active link       | Not built                                                                  |
| "View case study" links                  | Code and live-site links                   | No case studies exist                                                      |
| Example skill tags and role rows         | Real groups and jobs from `src/content.ts` | The specification's were illustrative                                      |
| Motion, GSAP or Three.js                 | CSS and Canvas 2D                          | Nothing here needs them                                                    |
| Data matrices, section-transition curves | Not built                                  | Optional graphics; the hero and diagrams carry the idea                    |
| Hero side by side (55:45) on tablet      | Stacked below 1024px                       | At 768px the 55% column is too narrow for "what comes" at the display size |
| Hero display up to 144px                 | Capped at 132px                            | At 144px "what comes" is wider than its 7-column track and wraps           |

## Defaults rejected

The specification asks for some things that often mark generated design: Space
Grotesk with Geist, numbered uppercase labels over headings, one accented hero
word and a `A · B · C` line. They are kept because the owner's design system
specifies them. Rejected: the earlier liquid-glass orb, a bento grid, gradient
text, fake terminal chrome and typewriter text.

## Open questions

- The two project diagrams and the skill-group drawings are schematics. Drawing
  each project's real architecture would be more convincing.
- The hero headline and value line are written in `src/components/Hero.tsx`, not
  in `src/content.ts`.
- `profile.subtext` in `src/content.ts` says three years; the figures say one
  year or more. `/` does not use it.
