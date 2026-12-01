/**
 * Geometry for the hero object: four shapes built from the same number of
 * points, so any one can morph into any other point for point.
 *
 * Pure and seeded, because the server renders the first shape as SVG and the
 * canvas has to draw the same thing when it takes over.
 */

export type Point = [number, number, number];
export type Edge = [number, number];

export type Shape = {
  id: "network" | "torus" | "particles" | "mesh";
  label: string;
  points: Point[];
  edges: Edge[];
  /** Points drawn larger and in coral. */
  accents: ReadonlySet<number>;
};

const COLS = 16;
const ROWS = 14;
export const POINT_COUNT = COLS * ROWS;

/** The view the static frame and the first canvas frame share. */
export const REST_YAW = 0.6;
export const REST_PITCH = 0.42;

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Even spread of directions over a unit sphere. */
function onSphere(i: number, count: number): Point {
  const y = 1 - (2 * (i + 0.5)) / count;
  const r = Math.sqrt(1 - y * y);
  const theta = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(theta) * r, y, Math.sin(theta) * r];
}

function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** ROWS hubs, each with a cluster of COLS - 1 satellites. */
function network(): Shape {
  const rand = seeded(7);
  const hubs = Array.from({ length: ROWS }, (_, h) => {
    const [x, y, z] = onSphere(h, ROWS);
    return [x * 0.82, y * 0.82, z * 0.82] as Point;
  });

  const points: Point[] = [];
  const edges: Edge[] = [];
  hubs.forEach((hub, h) => {
    const root = h * COLS;
    points.push(hub);
    for (let k = 1; k < COLS; k++) {
      points.push([
        hub[0] + (rand() - 0.5) * 0.46,
        hub[1] + (rand() - 0.5) * 0.46,
        hub[2] + (rand() - 0.5) * 0.46,
      ]);
      if (k % 2) edges.push([root, root + k]);
    }
  });

  hubs.forEach((hub, h) => {
    hubs
      .map((other, o) => ({ o, d: distance(hub, other) }))
      .filter(({ o }) => o !== h)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ o }) => {
        if (o > h) edges.push([h * COLS, o * COLS]);
      });
  });

  return {
    id: "network",
    label: "Network",
    points,
    edges,
    accents: new Set(
      hubs.map((_, h) => h * COLS).filter((_, h) => h % 3 === 0)
    ),
  };
}

/** A grid of COLS x ROWS points mapped through `place`, joined to neighbours. */
function grid(
  place: (col: number, row: number) => Point,
  wrap: boolean
): { points: Point[]; edges: Edge[] } {
  const points: Point[] = [];
  const edges: Edge[] = [];
  const at = (col: number, row: number) => row * COLS + col;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      points.push(place(col, row));
      if (wrap || col < COLS - 1)
        edges.push([at(col, row), at((col + 1) % COLS, row)]);
      if (wrap || row < ROWS - 1)
        edges.push([at(col, row), at(col, (row + 1) % ROWS)]);
    }
  }
  return { points, edges };
}

function torus(): Shape {
  const { points, edges } = grid((col, row) => {
    const u = (col / COLS) * Math.PI * 2;
    const v = (row / ROWS) * Math.PI * 2;
    const ring = 0.74 + 0.32 * Math.cos(v);
    return [ring * Math.cos(u), 0.32 * Math.sin(v), ring * Math.sin(u)];
  }, true);
  return { id: "torus", label: "Torus", points, edges, accents: new Set() };
}

function particles(): Shape {
  const rand = seeded(23);
  const points = Array.from({ length: POINT_COUNT }, (_, i) => {
    const [x, y, z] = onSphere(i, POINT_COUNT);
    const r = 0.3 + 0.8 * Math.cbrt(rand());
    return [x * r, y * r, z * r] as Point;
  });
  return {
    id: "particles",
    label: "Particles",
    points,
    edges: [],
    accents: new Set(points.map((_, i) => i).filter((i) => i % 19 === 0)),
  };
}

function mesh(): Shape {
  const { points, edges } = grid((col, row) => {
    const x = (col / (COLS - 1)) * 2 - 1;
    const z = (row / (ROWS - 1)) * 2 - 1;
    const y = 0.3 * Math.sin(x * Math.PI * 1.3) * Math.cos(z * Math.PI * 1.3);
    return [x * 0.9, y, z * 0.9];
  }, false);
  return { id: "mesh", label: "Mesh", points, edges, accents: new Set() };
}

export const SHAPES: readonly Shape[] = [
  network(),
  torus(),
  particles(),
  mesh(),
];

/**
 * Rotate then project onto a square `size` wide. Returns screen x, y and a depth
 * from 0 (far) to 1 (near) for fading and sizing.
 */
export function project(
  [x, y, z]: Point,
  yaw: number,
  pitch: number,
  size: number
): Point {
  const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
  const rz = z * Math.cos(yaw) - x * Math.sin(yaw);
  const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
  const depth = y * Math.sin(pitch) + rz * Math.cos(pitch);
  const scale = (size * 0.36 * 4) / (4 - depth);
  return [
    size / 2 + rx * scale,
    size / 2 + ry * scale,
    Math.min(1, Math.max(0, (depth + 1.2) / 2.4)),
  ];
}
