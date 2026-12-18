import * as THREE from "three";

/** Shared measurements, in world units. One unit is one ground block. */
export const CAFE = { x0: -9, x1: -1, z0: -9, z1: -3, floor: 0.1, wall: 3.2, door: -3.5 };
export const PATIO = { x0: 3, x1: 10, z0: -8, z1: -2, floor: 0.08 };
export const FIRE = { x: 6.5, z: -7.3 };

export interface Seat {
  position: THREE.Vector3;
  /** Where the character stands before sitting down. */
  stand: THREE.Vector2;
  facing: number;
}

export const SEATS: Record<"cafe" | "patio", Seat> = {
  cafe: { position: new THREE.Vector3(-2.5, CAFE.floor, -7.6), stand: new THREE.Vector2(-3.5, -7), facing: 0 },
  patio: { position: new THREE.Vector3(4.5, PATIO.floor, -4.9), stand: new THREE.Vector2(5.75, -5), facing: 0 },
};
/** The seat's table is this far in front of it. */
export const TABLE_REACH = 0.85;

export const LAMP = { x: 1.5, z: -1.4 };
export const BENCH = { x: -6.6, z: 3 };
/** Wind chimes hang from the front of the café's awning, at its left end. */
export const CHIMES = { x: -8.05, z: -1.85, top: 2.36 };

/** The forest's pines, front left: [x, z, size]. */
export const PINES: [number, number, number][] = [
  [-7.6, 7, 0.9], [-8.9, 9.6, 0.8], [-11.2, 5, 0.75], [-6.6, 10.9, 0.7], [-4.2, 10.8, 0.75], [-11.3, 2.4, 0.7],
  [-3.4, 8.8, 0.65],
];
/** Middle of the forest, where its sound comes from. */
export const FOREST = { x: -8, z: 8 };

/**
 * The stream, one ground block per cell from the spring to the waterfall, in the order
 * the water flows. Cell centres sit on half units, like the ground blocks.
 */
export const STREAM: [number, number][] = [
  [4.5, 2.5], [5.5, 2.5], [4.5, 3.5], [5.5, 3.5],
  [5.5, 4.5], [6.5, 4.5], [6.5, 5.5], [7.5, 5.5], [7.5, 6.5], [7.5, 7.5], [7.5, 8.5], [7.5, 9.5], [8.5, 9.5], [8.5, 10.5],
];
const streamCells = new Set(STREAM.map(([x, z]) => `${x},${z}`));
export const inStream = (x: number, z: number) => streamCells.has(`${Math.floor(x) + 0.5},${Math.floor(z) + 0.5}`);
/** The record player's cabinet, at the patio's front right corner. */
export const RECORD = { x: 9.3, z: -2.7 };

export const SPOTS = {
  start: new THREE.Vector2(0.5, 2.5),
  cafe: new THREE.Vector2(-3.5, -5),
  fire: new THREE.Vector2(6.5, -5.5),
  chimes: new THREE.Vector2(-7.4, -0.9),
  bench: new THREE.Vector2(-5.2, 4.3),
  forest: new THREE.Vector2(-6, 6.3),
  stream: new THREE.Vector2(5, 1.4),
  music: new THREE.Vector2(8.1, -3.9),
};
export type Place = Exclude<keyof typeof SPOTS, "start">;

export const onIsland = (x: number, z: number, margin = 0) =>
  Math.pow(Math.pow(Math.abs(x), 3.2) + Math.pow(Math.abs(z), 3.2), 1 / 3.2) < 12.4 - margin;

const within = (a: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) =>
  x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1;

export const inCafe = (x: number, z: number) => within(CAFE, x, z);
export const groundAt = (x: number, z: number) =>
  inCafe(x, z) ? CAFE.floor : within(PATIO, x, z) ? PATIO.floor : 0;

/** Things the character walks around: [centre x, centre z, width, depth]. */
export const TREES: [number, number, number][] = [
  [-10.6, 0.2, 1], [-9.2, 4.4, 1.15], [-10.4, 7.6, 0.85], [-5.6, 9.4, 0.95], [10.7, 1.4, 1.1],
  [1, -10.4, 1.2], [-1.4, -11, 0.9], [8.8, 8.2, 0.8], [3.4, -10.8, 0.95],
];
export const OBSTACLES: [number, number, number, number][] = [
  // Café walls, with a gap for the door.
  [-5, CAFE.z0, 8.3, 0.3],
  [CAFE.x0, -6, 0.3, 6.3],
  [CAFE.x1, -6, 0.3, 6.3],
  [-6.6, CAFE.z1, 4.8, 0.3],
  [-1.9, CAFE.z1, 1.8, 0.3],
  // Counter and everything behind it, tables, plant.
  [-6.6, -7.9, 4.6, 1.8],
  [-7.2, -4.9, 2.6, 1],
  [-2.5, -7.1, 1.5, 1.7],
  [-1.6, -3.7, 0.7, 0.7],
  // Patio.
  [FIRE.x, FIRE.z, 3, 1.4],
  [4.5, -4.4, 1.6, 1.6],
  [9.1, -5.4, 1, 1],
  [LAMP.x, LAMP.z, 0.4, 0.4],
  [BENCH.x, BENCH.z, 2.2, 0.8],
  [RECORD.x, RECORD.z, 0.9, 0.7],
  ...TREES.map(([x, z]): [number, number, number, number] => [x, z, 0.8, 0.8]),
  ...PINES.map(([x, z]): [number, number, number, number] => [x, z, 0.7, 0.7]),
  ...STREAM.map(([x, z]): [number, number, number, number] => [x, z, 1, 1]),
];
