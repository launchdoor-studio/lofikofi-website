import { Vector2 } from "three";
import { OBSTACLES, onIsland } from "./layout";

const STEP = 0.5;
const HALF = 26;
const SIZE = HALF * 2 + 1;
const BODY = 0.25;

const at = (i: number) => (i - HALF) * STEP;
const key = (i: number, j: number) => j * SIZE + i;

function free(x: number, z: number) {
  return (
    onIsland(x, z, 0.9) &&
    !OBSTACLES.some(
      ([ox, oz, w, d]) => Math.abs(x - ox) < w / 2 + BODY && Math.abs(z - oz) < d / 2 + BODY,
    )
  );
}

const open = new Uint8Array(SIZE * SIZE);
for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) open[key(i, j)] = free(at(i), at(j)) ? 1 : 0;

function nearestOpen(p: Vector2) {
  let best = -1;
  let bestDistance = Infinity;
  for (let j = 0; j < SIZE; j++) {
    for (let i = 0; i < SIZE; i++) {
      if (!open[key(i, j)]) continue;
      const d = (at(i) - p.x) ** 2 + (at(j) - p.y) ** 2;
      if (d < bestDistance) [best, bestDistance] = [key(i, j), d];
    }
  }
  return best;
}

function clear(a: Vector2, b: Vector2) {
  const steps = Math.ceil(a.distanceTo(b) / 0.12);
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    if (!free(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

/** A* over the half-unit grid, then straightened. Returns the corners to walk through. */
export function findPath(from: Vector2, to: Vector2): Vector2[] {
  const start = nearestOpen(from);
  const goal = nearestOpen(to);
  const gi = goal % SIZE;
  const gj = Math.floor(goal / SIZE);
  const cost = new Float32Array(SIZE * SIZE).fill(Infinity);
  const parent = new Int32Array(SIZE * SIZE).fill(-1);
  const guess = (k: number) => Math.hypot((k % SIZE) - gi, Math.floor(k / SIZE) - gj);
  const queue = new Set([start]);
  cost[start] = 0;

  while (queue.size) {
    let current = -1;
    let lowest = Infinity;
    for (const k of queue) {
      const f = cost[k] + guess(k);
      if (f < lowest) [current, lowest] = [k, f];
    }
    if (current === goal) break;
    queue.delete(current);
    const ci = current % SIZE;
    const cj = Math.floor(current / SIZE);
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const i = ci + di;
        const j = cj + dj;
        if ((!di && !dj) || i < 0 || j < 0 || i >= SIZE || j >= SIZE) continue;
        // No squeezing diagonally past a corner.
        if (!open[key(i, j)] || !open[key(ci, j)] || !open[key(i, cj)]) continue;
        const next = cost[current] + Math.hypot(di, dj);
        if (next < cost[key(i, j)]) {
          cost[key(i, j)] = next;
          parent[key(i, j)] = current;
          queue.add(key(i, j));
        }
      }
    }
  }
  if (goal !== start && parent[goal] === -1) return [];

  const points: Vector2[] = [];
  for (let k = goal; k !== -1; k = parent[k]) {
    points.unshift(new Vector2(at(k % SIZE), at(Math.floor(k / SIZE))));
  }
  if (free(to.x, to.y)) points.push(to.clone());

  const path: Vector2[] = [];
  let here = from;
  let i = 0;
  while (i < points.length) {
    let far = i;
    for (let j = points.length - 1; j > i; j--) {
      if (clear(here, points[j])) {
        far = j;
        break;
      }
    }
    path.push(points[far]);
    here = points[far];
    i = far + 1;
  }
  return path;
}
