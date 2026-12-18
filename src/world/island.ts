import * as THREE from "three";
import { sways } from "./air";
import { Boxes, matte, seeded } from "./boxes";
import { BENCH, CAFE, LAMP, PATIO, PINES, TREES, inCafe, inStream, onIsland } from "./layout";

const GRASS = [0xa9c795, 0xb1cd9c, 0xa1c08d];
const DIRT = [0xb08968, 0xa67f5f];
const STONE = [0x9c948c, 0x8f8880];
const PATH = [0xe6d3b3, 0xdcc7a5];
const LEAVES = [0x7fae7c, 0x8fbc86, 0x6f9f71];
const NEEDLES = [0x5f8f6a, 0x6a9a72, 0x557f60];
const PETALS = [0xf4d0d3, 0xf6e7b4, 0xe2d8f0, 0xfffdf9];

const onPatio = (x: number, z: number) =>
  x > PATIO.x0 && x < PATIO.x1 && z > PATIO.z0 && z < PATIO.z1;

/** Stepping stones from the café door past the lamp to the patio, and down to the front. */
const onPath = (x: number, z: number) =>
  (x > -5 && x < -3 && z > -3 && z < 1) ||
  (x > -5 && x < 7 && z > -1 && z < 1) ||
  (x > 5 && x < 7 && z > -2 && z < 1) ||
  (x > 0 && x < 2 && z > 0 && z < 9);

export function createIsland() {
  const random = seeded(7);
  const pick = <T>(from: T[]) => from[Math.floor(random() * from.length)];
  const group = new THREE.Group();
  const ground = new Boxes();
  const things = new Boxes();
  /** Trees, bushes, grass and flowers, which move in the wind. */
  const plants = new Boxes();

  for (let x = -12.5; x <= 12.5; x++) {
    for (let z = -12.5; z <= 12.5; z++) {
      if (!onIsland(x, z)) continue;
      const path = onPath(x, z);
      if (inStream(x, z)) {
        // A lower bed of sand and pebbles for the water to run in.
        ground.add(x, -0.6, z, 1, 0.36, 1, pick([0xb9a88a, 0xad9c7f]));
      } else {
        ground.add(x, -0.6, z, 1, 0.6, 1, path ? pick(PATH) : pick(GRASS));
      }
      const inland = 12.4 - Math.pow(Math.abs(x) ** 3.2 + Math.abs(z) ** 3.2, 1 / 3.2);
      const dirt = 0.8 + Math.min(inland, 3) * 0.3 + random() * 0.6;
      ground.add(x, -0.6 - dirt, z, 1, dirt, 1, pick(DIRT));
      const rock = Math.floor(inland * 0.65 + random() * 1.6);
      if (rock > 0) ground.add(x, -0.6 - dirt - rock, z, 1, rock, 1, pick(STONE));

      const bare = !path && !inCafe(x, z) && !onPatio(x, z) && !inStream(x, z) && onIsland(x, z, 0.6);
      if (bare && random() < 0.17) {
        const fx = x + random() * 0.6 - 0.3;
        const fz = z + random() * 0.6 - 0.3;
        if (random() < 0.5) {
          plants.add(fx, 0, fz, 0.06, 0.28, 0.06, 0x6f9f71);
          plants.add(fx, 0.26, fz, 0.2, 0.16, 0.2, pick(PETALS));
        } else {
          for (let i = 0; i < 3; i++) {
            plants.add(fx + i * 0.13 - 0.13, 0, fz + (i % 2) * 0.1, 0.07, 0.16 + random() * 0.18, 0.07, 0x8db57c);
          }
        }
      }
    }
  }

  for (const [x, z, size] of TREES) {
    const trunk = 1.5 * size;
    plants.add(x, 0, z, 0.5 * size, trunk, 0.5 * size, 0x94704f);
    const leaf = pick(LEAVES);
    plants.add(x, trunk - 0.2, z, 2.3 * size, 1.1 * size, 2.3 * size, leaf);
    plants.add(x + 0.1, trunk + 0.9 * size - 0.2, z - 0.1, 1.7 * size, 0.9 * size, 1.7 * size, pick(LEAVES));
    plants.add(x, trunk + 1.8 * size - 0.3, z, 0.9 * size, 0.6 * size, 0.9 * size, pick(LEAVES));
    plants.add(x + 0.9 * size, trunk + 0.15, z + 0.8 * size, 0.8 * size, 0.6 * size, 0.8 * size, pick(LEAVES));
  }

  // Pines: a trunk and three tiers, narrower going up.
  for (const [x, z, size] of PINES) {
    const trunk = 0.9 * size;
    plants.add(x, 0, z, 0.4 * size, trunk + 0.4, 0.4 * size, 0x7a5a40);
    plants.add(x, trunk, z, 2 * size, 1 * size, 2 * size, pick(NEEDLES));
    plants.add(x, trunk + 0.9 * size, z, 1.45 * size, 0.95 * size, 1.45 * size, pick(NEEDLES));
    plants.add(x, trunk + 1.75 * size, z, 0.9 * size, 0.9 * size, 0.9 * size, pick(NEEDLES));
    plants.add(x, trunk + 2.55 * size, z, 0.4 * size, 0.5 * size, 0.4 * size, pick(NEEDLES));
  }

  for (const [x, z, w] of [[-8, -2.3, 1.4], [-6.2, -2.3, 1.1], [2.3, -6.8, 0.9], [10.6, -3, 0.9], [4.2, 6.6, 1.2], [-2.8, 6.8, 1]]) {
    plants.add(x, 0, z, w, 0.6, 0.8, pick(LEAVES));
    plants.add(x + 0.1, 0.55, z, w * 0.6, 0.25, 0.5, pick(LEAVES));
  }

  // Bench facing the front.
  things.add(BENCH.x, 0.42, BENCH.z, 2, 0.12, 0.6, 0xc49a6c);
  things.add(BENCH.x, 0.6, BENCH.z - 0.3, 2, 0.45, 0.1, 0xc49a6c);
  things.add(BENCH.x - 0.8, 0, BENCH.z, 0.14, 0.45, 0.5, 0x6b5a4e);
  things.add(BENCH.x + 0.8, 0, BENCH.z, 0.14, 0.45, 0.5, 0x6b5a4e);

  // Lamp post.
  things.add(LAMP.x, 0, LAMP.z, 0.4, 0.2, 0.4, 0x4f5b55);
  things.add(LAMP.x, 0.2, LAMP.z, 0.14, 2.3, 0.14, 0x4f5b55);
  things.add(LAMP.x, 3, LAMP.z, 0.55, 0.12, 0.55, 0x4f5b55);
  const bulb = matte({ emissive: 0xffc98a });
  const bulbMesh = new Boxes().add(LAMP.x, 2.5, LAMP.z, 0.4, 0.5, 0.4, 0xfff1d6).build(bulb, false);
  const light = new THREE.PointLight(0xffc98a, 0, 9, 1.4);
  light.position.set(LAMP.x, 2.6, LAMP.z);

  // Patio paving.
  for (let x = PATIO.x0 + 0.5; x < PATIO.x1; x++) {
    for (let z = PATIO.z0 + 0.5; z < PATIO.z1; z++) {
      ground.add(x, 0, z, 0.94, PATIO.floor, 0.94, pick([0xd8cec2, 0xcfc4b7, 0xe0d7cc]));
    }
  }
  // Solid bed under the café.
  ground.add((CAFE.x0 + CAFE.x1) / 2, 0, (CAFE.z0 + CAFE.z1) / 2, 8.3, 0.04, 6.3, 0x9c948c);

  group.add(ground.build(), things.build(), plants.build(sways(matte())), bulbMesh, light);
  return {
    group,
    setNight(night: number) {
      bulb.emissiveIntensity = night;
      light.intensity = night * 9;
    },
  };
}
