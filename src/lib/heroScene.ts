/**
 * The hero's 3D form, kept outside React so one animation can be painted onto
 * any number of canvases.
 *
 * The home hero has one canvas. With the seam open there are four (the home one
 * and a copy under each of the other designs), and the shape has to carry
 * across the cuts unbroken, so they cannot each run their own clock. One loop
 * advances the scene and repaints every canvas that is on screen; it stops
 * altogether when none is.
 */
import {
  REST_PITCH,
  REST_YAW,
  SHAPES,
  project,
  type Point,
} from "./heroShapes";

/** Four shapes at six seconds each: a 24 second cycle. */
const HOLD_MS = 6000;
/** Thirty paints a second is plenty for a form turning at 0.14 rad/s. */
const FRAME_MS = 32;
/** Dot depth is drawn in this many steps so each step is one path. */
const DEPTH_STEPS = 5;

type View = {
  ctx: CanvasRenderingContext2D;
  colors: { line: string; dot: string; accent: string };
  size: number;
  visible: boolean;
};

const scene = {
  points: SHAPES[0].points.map((p): Point => [...p]),
  /** How present each shape's edges are, 0 to 1. */
  weights: SHAPES.map((_, s): number => (s === 0 ? 1 : 0)),
  target: 0,
  spin: 0,
  time: 0,
  aim: [0, 0] as [number, number],
  tilt: [0, 0] as [number, number],
};

/** Which points are accent-coloured in each shape, looked up per frame. */
const ACCENT = SHAPES.map((shape) =>
  Array.from({ length: shape.points.length }, (_, i) => shape.accents.has(i))
);

const views = new Set<View>();

/** The scene projected once per frame in unit space; each canvas scales it. */
const unit = new Float32Array(SHAPES[0].points.length * 3);

function projectScene() {
  const yaw = REST_YAW + scene.spin + scene.tilt[0];
  const pitch = REST_PITCH + scene.tilt[1];
  scene.points.forEach((p, i) => {
    const [x, y, depth] = project(p, yaw, pitch, 1);
    unit[i * 3] = x;
    unit[i * 3 + 1] = y;
    unit[i * 3 + 2] = depth;
  });
}

function paint({ ctx, colors, size }: View) {
  const { weights, target } = scene;
  const count = unit.length / 3;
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
        if (unit[a * 3 + 2] + unit[b * 3 + 2] > 1 !== near) continue;
        ctx.moveTo(unit[a * 3] * size, unit[a * 3 + 1] * size);
        ctx.lineTo(unit[b * 3] * size, unit[b * 3 + 1] * size);
      }
      ctx.stroke();
    }
  });

  // Dots: one path per colour and depth step instead of one per dot.
  const isAccent = (i: number) => {
    let sum = 0;
    for (let s = 0; s < SHAPES.length; s++) {
      if (ACCENT[s][i]) sum += weights[s];
    }
    return sum > 0.5;
  };
  for (const accent of [false, true]) {
    ctx.fillStyle = accent ? colors.accent : colors.dot;
    for (let step = 0; step < DEPTH_STEPS; step++) {
      const depth = (step + 0.5) / DEPTH_STEPS;
      ctx.globalAlpha = 0.3 + 0.7 * depth;
      const radius = (accent ? 3 : 1.3) * (0.6 + 0.8 * depth);
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        if (isAccent(i) !== accent) continue;
        const bucket = Math.min(
          DEPTH_STEPS - 1,
          Math.floor(unit[i * 3 + 2] * DEPTH_STEPS)
        );
        if (bucket !== step) continue;
        const x = unit[i * 3] * size;
        const y = unit[i * 3 + 1] * size;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  // Three coral pulses travelling the edges, like requests through a system.
  const { edges } = SHAPES[target];
  if (edges.length && weights[target] > 0.6) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    for (let j = 0; j < 3; j++) {
      const t = scene.time * 0.7 + j / 3;
      const hop = Math.floor(t);
      const [a, b] = edges[(hop * 37 + j * 71) % edges.length];
      const f = t - hop;
      const x = (unit[a * 3] + (unit[b * 3] - unit[a * 3]) * f) * size;
      const y =
        (unit[a * 3 + 1] + (unit[b * 3 + 1] - unit[a * 3 + 1]) * f) * size;
      ctx.moveTo(x + 2.6, y);
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawAll() {
  projectScene();
  views.forEach((view) => {
    if (view.visible && view.size > 0) paint(view);
  });
}

/** Move `amount` (0 to 1) of the way to the target shape. */
function morph(amount: number) {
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

/* Controls: what the visitor has chosen, shared by every copy of the buttons. */

export type Controls = { auto: number; pinned: number | null; paused: boolean };
export const INITIAL_CONTROLS: Controls = {
  auto: 0,
  pinned: null,
  paused: false,
};
let controls = INITIAL_CONTROLS;
const listeners = new Set<() => void>();

export const getControls = () => controls;

export function subscribeControls(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export const shapeOf = ({ pinned, auto }: Controls) => pinned ?? auto;

/* The loop: runs only while something is moving and something can be seen. */

let allowed = false;
let frame = 0;
let last = 0;
let timer = 0;

function step(now: number) {
  frame = requestAnimationFrame(step);
  if (now - last < FRAME_MS) return;
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
  last = now;
  const ease = 1 - Math.exp(-dt * 2.6);
  morph(ease);
  scene.spin += dt * 0.14;
  scene.time += dt;
  scene.tilt[0] += (scene.aim[0] - scene.tilt[0]) * ease;
  scene.tilt[1] += (scene.aim[1] - scene.tilt[1]) * ease;
  drawAll();
}

function anyVisible() {
  for (const view of views) if (view.visible) return true;
  return false;
}

function sync() {
  const on = allowed && !controls.paused && anyVisible();
  if (on && !frame) {
    last = 0;
    frame = requestAnimationFrame(step);
  } else if (!on && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  const cycling = on && controls.pinned === null;
  if (cycling && !timer) {
    timer = window.setInterval(
      () => setControls({ auto: (controls.auto + 1) % SHAPES.length }),
      HOLD_MS
    );
  } else if (!cycling && timer) {
    window.clearInterval(timer);
    timer = 0;
  }
}

export function setControls(next: Partial<Controls>) {
  controls = { ...controls, ...next };
  const target = shapeOf(controls);
  if (scene.target !== target) {
    scene.target = target;
    // A shape picked while the form is still must appear at once. Pausing
    // mid-morph leaves the frame where it is.
    if (!frame) {
      morph(1);
      drawAll();
    }
  }
  sync();
  listeners.forEach((notify) => notify());
}

/** False under reduced motion: the form then only changes when picked. */
export function allowMotion(value: boolean) {
  allowed = value;
  sync();
}

/** Point the form at the pointer; `(0, 0)` lets it settle. */
export function aimAt(x: number, y: number) {
  scene.aim = [x, y];
}

/** Paint the scene on this canvas for as long as it is mounted. */
export function addCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const styles = getComputedStyle(canvas);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  const view: View = {
    ctx,
    colors: {
      line: color("--color-technical"),
      dot: color("--color-mineral"),
      accent: color("--color-coral"),
    },
    size: 0,
    visible: true,
  };
  views.add(view);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.size = canvas.clientWidth;
    canvas.width = view.size * dpr;
    canvas.height = view.size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    projectScene();
    if (view.size > 0) paint(view);
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting;
    if (view.visible && !frame) {
      projectScene();
      if (view.size > 0) paint(view);
    }
    sync();
  });
  sight.observe(canvas);
  sync();

  return () => {
    views.delete(view);
    sizes.disconnect();
    sight.disconnect();
    sync();
  };
}
