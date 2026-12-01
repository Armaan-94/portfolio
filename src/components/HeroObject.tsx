"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useMedia } from "@/lib/useMedia";
import { REST_PITCH, REST_YAW, SHAPES, project } from "@/lib/heroShapes";
import {
  INITIAL_CONTROLS,
  addCanvas,
  aimAt,
  allowMotion,
  getControls,
  setControls,
  shapeOf,
  subscribeControls,
} from "@/lib/heroScene";

const STATIC_SIZE = 600;

/** The first shape as paths, for the server render and for no JavaScript. */
function staticPaths() {
  const shape = SHAPES[0];
  const screen = shape.points.map((p) =>
    project(p, REST_YAW, REST_PITCH, STATIC_SIZE)
  );
  const at = (i: number) =>
    `${screen[i][0].toFixed(1)} ${screen[i][1].toFixed(1)}`;
  return {
    edges: shape.edges.map(([a, b]) => `M${at(a)}L${at(b)}`).join(""),
    dots: screen.map((_, i) => `M${at(i)}h0`).join(""),
    accents: Array.from(shape.accents, (i) => `M${at(i)}h0`).join(""),
  };
}

const STATIC = staticPaths();
const subscribeNever = () => () => {};

const CONTROL =
  "ap-label min-h-11 min-w-11 cursor-pointer border-b-2 border-transparent px-2 text-muted transition-colors hover:text-ink";

/**
 * The home hero's 3D form.
 *
 * The scene lives in lib/heroScene so the seam can paint the same animation
 * under the other designs. The one on the page is the `lead`: it owns the
 * pointer and the motion setting, the copies (`lead={false}`) only show it.
 */
export function HeroObject({ lead = true }: { lead?: boolean }) {
  const reduce = useMedia("(prefers-reduced-motion: reduce)", false);
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const controls = useSyncExternalStore(
    subscribeControls,
    getControls,
    () => INITIAL_CONTROLS
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = shapeOf(controls);

  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? addCanvas(canvas) : undefined;
  }, []);

  useEffect(() => {
    if (!lead) return;
    allowMotion(!reduce);
    return () => allowMotion(false);
  }, [lead, reduce]);

  return (
    <div data-seam-object className="mx-auto w-full max-w-md lg:max-w-none">
      <div
        role="img"
        aria-label="Abstract 3D form that changes between a network graph, a torus, a particle field and a wireframe mesh"
        className="relative aspect-square w-full"
        onPointerMove={
          lead
            ? (e) => {
                if (e.pointerType !== "mouse") return;
                const box = e.currentTarget.getBoundingClientRect();
                aimAt(
                  ((e.clientX - box.left) / box.width - 0.5) * 0.5,
                  ((e.clientY - box.top) / box.height - 0.5) * 0.35
                );
              }
            : undefined
        }
        onPointerLeave={lead ? () => aimAt(0, 0) : undefined}
      >
        <div aria-hidden className="ap-grid ap-fade absolute inset-0" />
        <div aria-hidden className="ap-glow absolute inset-0" />
        {mounted ? null : (
          <svg
            aria-hidden
            viewBox={`0 0 ${STATIC_SIZE} ${STATIC_SIZE}`}
            fill="none"
            strokeLinecap="round"
            className="absolute inset-0 size-full"
          >
            <path
              d={STATIC.edges}
              className="stroke-technical"
              strokeOpacity={0.4}
              suppressHydrationWarning
            />
            <path
              d={STATIC.dots}
              className="stroke-mineral"
              strokeWidth={3}
              suppressHydrationWarning
            />
            <path
              d={STATIC.accents}
              className="stroke-coral"
              strokeWidth={8}
              suppressHydrationWarning
            />
          </svg>
        )}
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>

      {/* Height is reserved so the controls arriving moves nothing. */}
      <div
        role="group"
        aria-label="Choose a shape"
        className="flex min-h-11 flex-wrap items-center justify-center"
      >
        {mounted ? (
          <>
            {SHAPES.map((shape, i) => (
              <button
                key={shape.id}
                type="button"
                aria-pressed={controls.pinned === i}
                data-current={target === i ? "" : undefined}
                onClick={() =>
                  setControls({
                    pinned: controls.pinned === i ? null : i,
                    auto: i,
                  })
                }
                className={`${CONTROL} data-[current]:border-coral data-[current]:text-ink aria-pressed:bg-graphite`}
              >
                {shape.label}
              </button>
            ))}
            {reduce ? null : (
              <button
                type="button"
                onClick={() => setControls({ paused: !controls.paused })}
                className={`${CONTROL} ml-2 text-technical`}
              >
                {controls.paused ? "Play" : "Pause"}
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
