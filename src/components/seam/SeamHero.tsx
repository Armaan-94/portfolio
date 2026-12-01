"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useMedia } from "@/lib/useMedia";
import { THEMES } from "@/themes/registry";
import { HeroObject } from "../HeroObject";
import "./seam.css";

type Id = "manga" | "weyland" | "retro";

/**
 * Manga is the upright cut. The other two are parallel diagonals in its lower
 * corner: `top` is where each meets the right edge, in svh so it stays above
 * the fold. `x` and `y` are where the handle rests (% of width, svh).
 */
const PIECES: readonly {
  id: Id;
  name: string;
  x: number;
  y: number;
  top: number;
}[] = [
  { id: "manga", name: "Manga", x: 68, y: 50, top: 0 },
  { id: "weyland", name: "Weyland", x: 81, y: 76, top: 52 },
  { id: "retro", name: "Retro", x: 90, y: 88, top: 76 },
];
type Piece = (typeof PIECES)[number];

/** svh a diagonal drops per 1% of width, and rises per 1% of pull. */
const SLOPE = 1.25;
const LIFT = 2.4;

/** Pull a handle this far left (% of width), let go, and the design opens. */
const COMMIT = 22;
/** How far each piece slides out in the one-time peek. */
const PEEK = 5;

/** The clip for a piece pulled `dx`; `rim` grows it to draw the coloured edge. */
function cut({ id, top }: Piece, dx: number, open: boolean, rim = 0) {
  if (id === "manga") {
    const shift = open ? 90 : dx;
    return `polygon(calc(${76 - shift}% - ${rim}px) 0, 100% 0, 100% 100%, calc(${60 - shift}% - ${rim}px) 100%)`;
  }
  const right = open ? -120 * SLOPE : top - LIFT * dx;
  const left = right + 120 * SLOPE;
  return `polygon(-20% calc(${left}svh - ${rim}px), 100% calc(${right}svh - ${rim}px), 100% 100%, -20% 100%)`;
}

function handleAt({ id, x, y }: Piece, dx: number) {
  const left = `${x - dx}%`;
  if (id === "manga") return { left, top: `${y}svh` };
  return { left, top: `max(7rem, ${y - (LIFT - SLOPE) * dx}svh)` };
}

// Closed previews stay closed for this visitor.
const KEY = "seam:previews-hidden";
const listeners = new Set<() => void>();
let chosen: boolean | null = null;

function isHidden() {
  if (chosen !== null) return chosen;
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function setHidden(value: boolean) {
  chosen = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // Storage blocked: the choice lasts until the page is reloaded.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

type Pull = { id: Id; dx: number; by: "user" | "peek" };
type Box = { left: number; top: number; width: number };

/**
 * The home hero with the other three designs cut into it.
 *
 * `base` is the real hero. `copy` is the same hero without its id, heading or
 * 3D form, drawn again under each design's colours and type. Nothing but the
 * base is read by assistive tech or reachable by keyboard; the handles, the
 * strip on a phone and the plain links on /manga, /weyland and /retro are the
 * way in.
 *
 * Nothing the other designs need loads until the page is idle: the copies, the
 * handles and the four extra font families all wait, so the headline paints
 * exactly as it did before the seam existed.
 */
export function SeamHero({ base, copy }: { base: ReactNode; copy: ReactNode }) {
  const wide = useMedia("(min-width: 64rem)", false);
  const hidden = useSyncExternalStore(subscribe, isHidden, () => false);
  const [ready, setReady] = useState(false);
  const [pull, setPull] = useState<Pull | null>(null);
  const [dragging, setDragging] = useState(false);
  const [going, setGoing] = useState<Id | null>(null);
  const startX = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const live = wide && ready && !hidden;

  useEffect(() => {
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setReady(true), { timeout: 1500 })
      : window.setTimeout(() => setReady(true), 400);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  // Each skin's fonts lay the hero out differently, so the other designs put
  // their object exactly where the home one is instead of where theirs falls.
  useEffect(() => {
    if (!live) return;
    const seam = root.current;
    const object = seam?.querySelector("[data-seam-object]");
    const grid = object?.closest(".ap-wrap");
    if (!seam || !object || !grid) return;
    const measure = () => {
      const from = seam.getBoundingClientRect();
      const to = object.getBoundingClientRect();
      setBox({
        left: to.left - from.left,
        top: to.top - from.top,
        width: to.width,
      });
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(object);
    sizes.observe(grid);
    return () => sizes.disconnect();
  }, [live]);

  // Coming back with the Back button must not show a fully opened piece.
  useEffect(() => {
    const reset = () => {
      setGoing(null);
      setPull(null);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // The peek: each design leans out once, one after another, then never again
  // until the next load. Any press or key stops it.
  useEffect(() => {
    if (!live) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = PIECES.map(({ id }, i) =>
      window.setTimeout(
        () => setPull({ id, dx: PEEK, by: "peek" }),
        400 + i * 420
      )
    );
    const settle = () => setPull((now) => (now?.by === "peek" ? null : now));
    timers.push(window.setTimeout(settle, 400 + PIECES.length * 420));
    const stop = () => {
      timers.forEach(window.clearTimeout);
      settle();
    };
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [live]);

  function commit(id: Id) {
    setDragging(false);
    setGoing(id);
    // A full load, as the theme bar does: each design brings its own CSS.
    const { href } = THEMES.find((t) => t.id === id)!;
    window.setTimeout(() => window.location.assign(href), 340);
  }

  function rest() {
    setDragging(false);
    setPull(null);
  }

  function move(e: PointerEvent<HTMLButtonElement>, id: Id) {
    if (!dragging) return;
    const width = e.currentTarget.closest(".seam")!.clientWidth;
    const dx = ((startX.current - e.clientX) / width) * 100;
    setPull({ id, dx: Math.min(60, Math.max(0, dx)), by: "user" });
  }

  function key(e: KeyboardEvent, id: Id) {
    const dx = pull?.id === id ? pull.dx : 0;
    if (e.key === "ArrowLeft") {
      setPull({ id, dx: Math.min(60, dx + 5), by: "user" });
    } else if (e.key === "ArrowRight") {
      setPull({ id, dx: Math.max(0, dx - 5), by: "user" });
    } else if (e.key === "Escape") rest();
    else if (e.key === "Enter") commit(id);
    else return;
    e.preventDefault();
  }

  const pulled = pull?.by === "user" && pull.dx > 0 ? pull.id : null;

  return (
    <div ref={root} className="seam" data-dragging={dragging ? "" : undefined}>
      {base}

      {/* A phone has no drag, so the three designs are plain links up top.
          Drawn on the server and hidden by CSS from 64rem, so the layout never
          changes after load. */}
      <nav className="seam-strip" aria-label="Other designs">
        {PIECES.map(({ id, name }) => (
          <a key={id} href={`/${id}`} className={`seam-pill pill-${id}`}>
            {name}
          </a>
        ))}
      </nav>

      {wide && ready && hidden ? (
        <button
          type="button"
          className="seam-tab"
          onClick={() => setHidden(false)}
        >
          Other designs
        </button>
      ) : null}

      {live
        ? PIECES.map((piece) => {
            const { id } = piece;
            const dx = pull?.id === id ? pull.dx : 0;
            const open = going === id;
            const front = open ? "" : undefined;
            return (
              <div key={id}>
                <div
                  aria-hidden
                  data-going={front}
                  className={`seam-edge edge-${id}`}
                  style={{ clipPath: cut(piece, dx, open, 5) }}
                />
                <div
                  aria-hidden
                  inert
                  data-going={front}
                  className={`seam-over skin-${id}`}
                  style={{ clipPath: cut(piece, dx, open) }}
                >
                  {copy}
                  {box ? (
                    <div style={{ position: "absolute", ...box }}>
                      <HeroObject lead={false} />
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })
        : null}

      {live && !going
        ? PIECES.map((piece) => {
            const { id, name } = piece;
            const dx = pull?.id === id ? pull.dx : 0;
            const armed = dx >= COMMIT;
            const handle = {
              type: "button",
              role: "slider",
              "aria-label": `Preview the ${name} design. Press Enter to switch.`,
              "aria-valuemin": 0,
              "aria-valuemax": 60,
              "aria-valuenow": Math.round(dx),
              onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                startX.current = e.clientX;
                setPull({ id, dx: 0, by: "user" });
                setDragging(true);
              },
              onPointerMove: (e: PointerEvent<HTMLButtonElement>) =>
                move(e, id),
              onPointerUp: () => {
                if (!dragging) return;
                if (armed) commit(id);
                else rest();
              },
              onPointerCancel: rest,
              onKeyDown: (e: KeyboardEvent) => key(e, id),
              onBlur: () => {
                if (!dragging) rest();
              },
            } as const;
            return (
              <div
                key={id}
                className="seam-grip"
                style={{
                  ...handleAt(piece, dx),
                  // Nothing else floats over the design being previewed.
                  visibility: pulled && pulled !== id ? "hidden" : undefined,
                }}
              >
                {id === "manga" ? (
                  <>
                    <button {...handle} className="seam-handle">
                      ⇔
                    </button>
                    <span className="seam-name">
                      {armed ? "Let go for Manga" : "Drag for Manga"}
                    </span>
                  </>
                ) : (
                  <button {...handle} className={`seam-pill pill-${id}`}>
                    <span aria-hidden>⇔ </span>
                    {armed ? `Let go for ${name}` : name}
                  </button>
                )}
              </div>
            );
          })
        : null}

      {live && !pulled && !going ? (
        <button
          type="button"
          className="seam-close"
          onClick={() => setHidden(true)}
        >
          ✕ Hide previews
        </button>
      ) : null}
    </div>
  );
}
