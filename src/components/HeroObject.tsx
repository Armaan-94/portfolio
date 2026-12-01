"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMedia } from "@/lib/useMedia";
import {
  REST_PITCH,
  REST_YAW,
  SHAPES,
  project,
  type Point,
} from "@/lib/heroShapes";

/** Four shapes at six seconds each: a 24 second cycle. */
const HOLD_MS = 6000;
const STATIC_SIZE = 600;

type Scene = {
  ctx: CanvasRenderingContext2D;
  colors: { line: string; dot: string; accent: string };
  size: number;
  points: Point[];
  /** How present each shape's edges are, 0 to 1. */
  weights: number[];
  target: number;
  spin: number;
  time: number;
  aim: [number, number];
  tilt: [number, number];
};

function draw(scene: Scene) {
  const { ctx, colors, size, points, weights, target } = scene;
  const yaw = REST_YAW + scene.spin + scene.tilt[0];
  const pitch = REST_PITCH + scene.tilt[1];
  const screen = points.map((p) => project(p, yaw, pitch, size));
  ctx.clearRect(0, 0, size, size);

  ctx.lineWidth = 1;
  ctx.strokeStyle = colors.line;
  SHAPES.forEach((shape, s) => {
    if (weights[s] < 0.02) return;
    // Two depth bands: far edges fainter than near ones.
    for (const near of [false, true]) {
      ctx.globalAlpha = weights[s] * (near ? 0.55 : 0.22);
      ctx.beginPath();
      for (const [a, b] of shape.edges) {
        if (screen[a][2] + screen[b][2] > 1 !== near) continue;
        ctx.moveTo(screen[a][0], screen[a][1]);
        ctx.lineTo(screen[b][0], screen[b][1]);
      }
      ctx.stroke();
    }
  });

  screen.forEach(([x, y, depth], i) => {
    const accent =
      SHAPES.reduce(
        (sum, shape, s) => sum + (shape.accents.has(i) ? weights[s] : 0),
        0
      ) > 0.5;
    ctx.globalAlpha = 0.3 + 0.7 * depth;
    ctx.fillStyle = accent ? colors.accent : colors.dot;
    ctx.beginPath();
    ctx.arc(x, y, (accent ? 3 : 1.3) * (0.6 + 0.8 * depth), 0, Math.PI * 2);
    ctx.fill();
  });

  // Three coral pulses travelling the edges, like requests through a system.
  const { edges } = SHAPES[target];
  if (edges.length && weights[target] > 0.6) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.accent;
    for (let j = 0; j < 3; j++) {
      const t = scene.time * 0.7 + j / 3;
      const hop = Math.floor(t);
      const [a, b] = edges[(hop * 37 + j * 71) % edges.length];
      const f = t - hop;
      ctx.beginPath();
      ctx.arc(
        screen[a][0] + (screen[b][0] - screen[a][0]) * f,
        screen[a][1] + (screen[b][1] - screen[a][1]) * f,
        2.6,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** Move `amount` (0 to 1) of the way to the target shape. */
function morph(scene: Scene, amount: number) {
  const goal = SHAPES[scene.target].points;
  scene.points.forEach((p, i) => {
    p[0] += (goal[i][0] - p[0]) * amount;
    p[1] += (goal[i][1] - p[1]) * amount;
    p[2] += (goal[i][2] - p[2]) * amount;
  });
  scene.weights.forEach((w, s) => {
    scene.weights[s] = w + ((s === scene.target ? 1 : 0) - w) * amount;
  });
}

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

export function HeroObject() {
  const reduce = useMedia("(prefers-reduced-motion: reduce)", false);
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const [auto, setAuto] = useState(0);
  const [pinned, setPinned] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);

  const target = pinned ?? auto;
  const running = mounted && !reduce && !paused && inView;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const styles = getComputedStyle(canvas);
    const color = (name: string) => styles.getPropertyValue(name).trim();
    const scene: Scene = {
      ctx,
      colors: {
        line: color("--color-technical"),
        dot: color("--color-mineral"),
        accent: color("--color-coral"),
      },
      size: 0,
      points: SHAPES[0].points.map((p): Point => [...p]),
      weights: SHAPES.map((_, s) => (s === 0 ? 1 : 0)),
      target: 0,
      spin: 0,
      time: 0,
      aim: [0, 0],
      tilt: [0, 0],
    };
    sceneRef.current = scene;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      scene.size = canvas.clientWidth;
      canvas.width = scene.size * dpr;
      canvas.height = scene.size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(scene);
    };
    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting)
    );
    visibility.observe(canvas);
    return () => {
      sizes.disconnect();
      visibility.disconnect();
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const changed = scene.target !== target;
    scene.target = target;

    if (!running) {
      // A shape picked while still must appear at once. Pausing mid-morph
      // leaves the frame where it is.
      if (changed) {
        morph(scene, 1);
        draw(scene);
      }
      return;
    }

    let frame = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const ease = 1 - Math.exp(-dt * 2.6);
      morph(scene, ease);
      scene.spin += dt * 0.14;
      scene.time += dt;
      scene.tilt[0] += (scene.aim[0] - scene.tilt[0]) * ease;
      scene.tilt[1] += (scene.aim[1] - scene.tilt[1]) * ease;
      draw(scene);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, running]);

  useEffect(() => {
    if (!running || pinned !== null) return;
    const timer = window.setInterval(
      () => setAuto((a) => (a + 1) % SHAPES.length),
      HOLD_MS
    );
    return () => window.clearInterval(timer);
  }, [running, pinned]);

  function aim(x: number, y: number) {
    if (sceneRef.current) sceneRef.current.aim = [x, y];
  }

  return (
    <div className="mx-auto w-full max-w-md lg:max-w-none">
      <div
        role="img"
        aria-label="Abstract 3D form that changes between a network graph, a torus, a particle field and a wireframe mesh"
        className="relative aspect-square w-full"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const box = e.currentTarget.getBoundingClientRect();
          aim(
            ((e.clientX - box.left) / box.width - 0.5) * 0.5,
            ((e.clientY - box.top) / box.height - 0.5) * 0.35
          );
        }}
        onPointerLeave={() => aim(0, 0)}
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
                aria-pressed={pinned === i}
                data-current={target === i ? "" : undefined}
                onClick={() => {
                  setPinned(pinned === i ? null : i);
                  setAuto(i);
                }}
                className={`${CONTROL} data-[current]:border-coral data-[current]:text-ink aria-pressed:bg-graphite`}
              >
                {shape.label}
              </button>
            ))}
            {reduce ? null : (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className={`${CONTROL} ml-2 text-technical`}
              >
                {paused ? "Play" : "Pause"}
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
