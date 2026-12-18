import * as THREE from "three";
import { Boxes, UNIT, ease, seeded } from "./boxes";
import { FIRE, PATIO } from "./layout";

const FLAMES = 14;
const EMBERS = 10;
const SMOKE = 6;
const HOT = [0xfff1b8, 0xffc45e, 0xf58a42, 0xe8643a].map((c) => new THREE.Color(c));

export function createFireplace() {
  const group = new THREE.Group();
  const { x, z } = FIRE;
  const y = PATIO.floor;
  const random = seeded(21);
  const stone = () => [0xb9aea3, 0xa99e93, 0xc6bcb1][Math.floor(random() * 3)];

  const body = new Boxes();
  body.add(x, y, z, 2.8, 0.25, 1.4, 0x9c9187);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) body.add(x + side * 1.02, y + 0.25 + i * 0.4, z, 0.7, 0.38, 1.1, stone());
  }
  body.add(x, y + 0.25, z - 0.45, 1.4, 1.6, 0.2, 0x4a3e37);
  body.add(x, y + 1.6, z, 2.74, 0.4, 1.1, stone());
  body.add(x, y + 2, z, 3, 0.16, 1.4, 0xc49a6c);
  body.add(x, y + 2.16, z - 0.1, 1.9, 0.6, 0.95, stone());
  body.add(x, y + 2.76, z - 0.1, 1.4, 0.6, 0.85, stone());
  body.add(x, y + 3.36, z - 0.1, 1.1, 0.7, 0.8, stone());
  body.add(x, y + 4.06, z - 0.1, 1.35, 0.18, 1, 0x9c9187);
  // Mantel: a small plant and a candle.
  body.add(x - 1.1, y + 2.16, z + 0.45, 0.26, 0.22, 0.26, 0xe8946b);
  body.add(x - 1.1, y + 2.38, z + 0.45, 0.34, 0.24, 0.34, 0x7fae7c);
  body.add(x + 1.1, y + 2.16, z + 0.45, 0.14, 0.32, 0.14, 0xfffdf9);
  // Logs in the grate and a stack beside the hearth.
  body.add(x, y + 0.25, z + 0.12, 1, 0.16, 0.2, 0x7a5a40);
  body.add(x, y + 0.25, z - 0.16, 1, 0.16, 0.2, 0x6b4c35);
  body.add(x + 0.05, y + 0.41, z, 0.22, 0.14, 0.6, 0x7a5a40);
  for (let i = 0; i < 6; i++) {
    const row = i < 3 ? 0 : i < 5 ? 1 : 2;
    const col = i < 3 ? i : i < 5 ? i - 3 + 0.5 : 1;
    body.add(x + 2 + col * 0.27, y + row * 0.26, z + 0.1, 0.24, 0.24, 0.8, i % 2 ? 0xb08968 : 0xa07a5a);
  }

  // A cushion and low table, off to the side.
  body.add(9.1, y, -5.4, 0.9, 0.35, 0.9, 0xb49bd0);
  body.add(9.1, y + 0.35, -5.4, 0.8, 0.1, 0.8, 0xe2d8f0);

  const glowing = new THREE.MeshBasicMaterial();
  const flames = new THREE.InstancedMesh(UNIT, glowing, FLAMES + EMBERS);
  const smokeMaterial = new THREE.MeshLambertMaterial({ color: 0xe6e0da, transparent: true, opacity: 0.45 });
  const smoke = new THREE.InstancedMesh(UNIT, smokeMaterial, SMOKE);
  flames.frustumCulled = smoke.frustumCulled = false;

  const light = new THREE.PointLight(0xff9a4d, 0, 10, 1.3);
  light.position.set(x, y + 1, z + 1.2);
  group.add(body.build(), flames, smoke, light);

  const seeds = Array.from({ length: FLAMES + EMBERS }, () => [random(), random(), random()]);
  const m = new THREE.Matrix4();
  const colour = new THREE.Color();
  let heat = 0;

  return {
    group,
    update(dt: number, time: number, volume: number, night: number) {
      heat = ease(heat, volume > 0 ? 0.45 + volume * 0.75 : 0, 2.5, dt);
      flames.visible = smoke.visible = heat > 0.01;
      light.intensity = heat * (6 + night * 14) * (1 + Math.sin(time * 9) * 0.05 + Math.sin(time * 5.3) * 0.08);
      if (!flames.visible) return;

      for (let i = 0; i < FLAMES + EMBERS; i++) {
        const [a, b, c] = seeds[i];
        if (i < FLAMES) {
          const t = (time * (0.7 + c * 0.5) + a) % 1;
          const side = (b - 0.5) * 0.9;
          const size = (0.3 - t * 0.2) * Math.min(1, t * 6) * (0.5 + heat * 0.6);
          const rise = t * 0.95 * heat * (1 - Math.abs(side) * 0.8);
          m.makeScale(size, size * 1.25, size);
          m.setPosition(x + side * (1 - t * 0.6), y + 0.5 + rise, z + (c - 0.5) * 0.4);
          const shade = Math.min(2.99, t * 3);
          colour.copy(HOT[Math.floor(shade)]).lerp(HOT[Math.floor(shade) + 1], shade % 1);
        } else {
          // Embers drift out of the front and up past the mantel.
          const t = (time * (0.16 + c * 0.12) + a) % 1;
          const size = 0.045 * Math.sin(t * Math.PI) * heat;
          m.makeScale(size, size, size);
          m.setPosition(x + (b - 0.5) * 1.1 + Math.sin(t * 9 + a * 6) * 0.15, y + 0.7 + t * 2.6, z + 0.75 + t * 0.5);
          colour.copy(HOT[1]);
        }
        flames.setMatrixAt(i, m);
        flames.setColorAt(i, colour);
      }
      flames.instanceMatrix.needsUpdate = true;
      flames.instanceColor!.needsUpdate = true;

      for (let i = 0; i < SMOKE; i++) {
        const t = (time * 0.13 + i / SMOKE) % 1;
        const size = (0.25 + t * 0.6) * Math.sin(t * Math.PI) * Math.min(1, heat * 1.4);
        m.makeScale(size, size, size);
        m.setPosition(x + t * 0.9, y + 4.3 + t * 2.8, z - 0.1 + Math.sin(t * 4 + i) * 0.2);
        smoke.setMatrixAt(i, m);
      }
      smoke.instanceMatrix.needsUpdate = true;
    },
  };
}
