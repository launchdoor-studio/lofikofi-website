import * as THREE from "three";
import { Boxes, UNIT, ease, matte, seeded } from "./boxes";
import { CAFE, onIsland } from "./layout";

const DROPS = 1100;
const SPLASHES = 220;
const TOP = 8.5;
/** Clouds sit over the back of the island, where they don't hide it from the camera. */
const CLOUDS = [
  { x: -6, y: 9.6, z: -7, size: 1.15, seed: 3 },
  { x: 4.5, y: 10.4, z: -8, size: 1.35, seed: 5 },
  { x: -1, y: 11.6, z: -11, size: 1, seed: 9 },
  { x: 10.5, y: 9.2, z: -2.5, size: 0.9, seed: 12 },
  { x: -11, y: 10.4, z: 0, size: 0.8, seed: 15 },
];

const WHITE = new THREE.Color(0xffffff);
const GREY = new THREE.Color(0x98a5ad);
const STORM = new THREE.Color(0x6f7c86);

/** What the weather is asked to do. Each runs from 0 to 1. */
export interface Sky {
  rain: number;
  /** Calm rain falls lighter and slower. */
  calm: boolean;
  thunder: number;
  wind: number;
  /** A lightning flash, fading from 1. */
  flash: number;
}

const roofs = /* glsl */ `
  bool covered(vec2 p) {
    return p.x > ${(CAFE.x0 - 0.5).toFixed(2)} && p.x < ${(CAFE.x1 + 0.5).toFixed(2)}
        && p.y > ${(CAFE.z0 - 0.5).toFixed(2)} && p.y < ${(CAFE.z1 + 0.5).toFixed(2)};
  }
`;

export function createWeather() {
  const group = new THREE.Group();
  const random = seeded(99);
  const uniforms = {
    time: { value: 0 },
    /** Seconds of falling, which slows down in calm rain without the drops jumping. */
    fall: { value: 0 },
    amount: { value: 0 },
    tint: { value: new THREE.Color() },
  };

  const spot = () => {
    for (;;) {
      const x = (random() - 0.5) * 25;
      const z = (random() - 0.5) * 25;
      if (onIsland(x, z, 0.1)) return [x, z];
    }
  };
  // Each instance gets x, z, a phase, and its rank. Ranks above `amount` are hidden,
  // so the volume slider thins or thickens the rain without touching the buffers.
  const scatter = (count: number) => {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = UNIT.index;
    geometry.setAttribute("position", UNIT.attributes.position);
    const data = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) data.set([...spot(), random(), i / count], i * 4);
    geometry.setAttribute("drop", new THREE.InstancedBufferAttribute(data, 4));
    geometry.instanceCount = count;
    return geometry;
  };
  const fragmentShader = /* glsl */ `
    uniform vec3 tint;
    varying float alpha;
    void main() {
      gl_FragColor = vec4(tint, alpha);
      #include <colorspace_fragment>
    }
  `;
  const rain = new THREE.Mesh(
    scatter(DROPS),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float fall, amount;
        attribute vec4 drop;
        varying float alpha;
        ${roofs}
        void main() {
          float y = mod(drop.z * 37.0 - fall * (10.0 + drop.z * 3.0), ${TOP.toFixed(1)});
          float show = step(drop.w, amount);
          if (covered(drop.xy) && y < 5.4) show = 0.0;
          alpha = 0.55;
          vec3 p = position * vec3(0.035, 0.5, 0.035) * show + vec3(drop.x, y, drop.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader,
    }),
  );
  const splashes = new THREE.Mesh(
    scatter(SPLASHES),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float time, amount;
        attribute vec4 drop;
        varying float alpha;
        ${roofs}
        void main() {
          float beat = time * 1.7 + drop.z * 10.0;
          float t = fract(beat);
          // Land somewhere new, close by, on every beat.
          vec2 at = drop.xy + (fract(sin(floor(beat) * vec2(12.99, 78.23) + drop.z) * 4375.5) - 0.5) * 1.2;
          float show = step(drop.w, amount) * (covered(at) ? 0.0 : 1.0);
          alpha = (1.0 - t) * 0.5;
          vec3 size = vec3(0.08 + t * 0.24, 0.02, 0.08 + t * 0.24);
          vec3 p = position * size * show + vec3(at.x, 0.12, at.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader,
    }),
  );
  rain.frustumCulled = splashes.frustumCulled = false;
  group.add(rain, splashes);

  const cloudMaterial = matte({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 });
  const clouds = CLOUDS.map(({ x, y, z, size, seed }) => {
    const r = seeded(seed);
    const boxes = new Boxes();
    boxes.add(0, 0, 0, 3.6, 0.9, 2, 0xffffff);
    for (let i = 0; i < 6; i++) {
      const w = 1 + r() * 0.9;
      boxes.add((r() - 0.5) * 3, 0.2 + r() * 0.5, (r() - 0.5) * 1.3, w, 0.7 + r() * 0.5, w, 0xffffff);
    }
    const cloud = boxes.build(cloudMaterial, false);
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(size);
    group.add(cloud);
    return { cloud, x, y, size, phase: r() * 6 };
  });

  // Three shapes of lightning, one shown under a cloud for each flash.
  const boltMaterial = new THREE.MeshBasicMaterial({ color: 0xf4f7ff, transparent: true });
  const bolts = [1, 2, 3].map((seed) => {
    const r = seeded(seed * 31);
    const boxes = new Boxes();
    let x = 0;
    let y = 0;
    while (y > -7.5) {
      const drop = 0.7 + r() * 0.9;
      const nx = x + (r() - 0.5) * 1.4;
      // A run of small blocks from (x, y) to (nx, y - drop).
      for (let i = 0; i < 5; i++) {
        const t = i / 5;
        boxes.add(x + (nx - x) * t, y - drop * (t + 0.2), 0, 0.14, drop / 5 + 0.06, 0.14, 0xffffff);
      }
      if (r() < 0.3) boxes.add(nx + 0.4, y - drop * 0.8, 0, 0.1, drop * 0.5, 0.1, 0xffffff);
      x = nx;
      y -= drop;
    }
    const bolt = boxes.build(boltMaterial, false);
    bolt.visible = false;
    group.add(bolt);
    return bolt;
  });
  let bolt = bolts[0];

  let amount = 0;
  let gloom = 0;
  let pace = 1;
  let drift = 0;
  return {
    group,
    /** How far in the rain is, 0 to 1. The sky and light follow it. */
    get amount() {
      return amount;
    },
    /** How dark the sky is from rain and thunder, 0 to 1. The light follows it. */
    get gloom() {
      return gloom;
    },
    /** Puts a fresh bolt under one of the clouds. */
    strike(random: () => number) {
      const { cloud } = clouds[Math.floor(random() * clouds.length)];
      bolt = bolts[Math.floor(random() * bolts.length)];
      bolt.position.set(cloud.position.x + (random() - 0.5) * 2, cloud.position.y - 0.2, cloud.position.z + 1);
      bolt.rotation.y = random() * Math.PI;
    },
    update(dt: number, time: number, sky: Sky, night: number) {
      const wanted = sky.rain > 0 ? (sky.calm ? 0.12 + sky.rain * 0.38 : 0.25 + sky.rain * 0.75) : 0;
      amount = ease(amount, wanted, 1.6, dt);
      pace = ease(pace, sky.calm ? 0.6 : 1, 1.5, dt);
      gloom = ease(gloom, Math.max(amount, sky.thunder > 0 ? 0.55 + sky.thunder * 0.45 : 0), 1.2, dt);
      uniforms.time.value = time;
      uniforms.fall.value += dt * pace;
      uniforms.amount.value = amount;
      uniforms.tint.value.setHex(0x6f97ac).lerp(WHITE, night * 0.35);
      rain.visible = splashes.visible = amount > 0.005;
      cloudMaterial.color.copy(WHITE).lerp(GREY, Math.min(1, gloom * 1.3));
      if (sky.thunder > 0) cloudMaterial.color.lerp(STORM, Math.min(1, gloom - amount * 0.5));
      cloudMaterial.emissiveIntensity = 0.28 * (1 - night) * (1 - gloom * 0.7) + sky.flash * 1.4;
      boltMaterial.opacity = Math.min(1, sky.flash * 1.6);
      for (const b of bolts) b.visible = b === bolt && sky.flash > 0.25;
      drift += dt * (0.07 + sky.wind * 0.3);
      for (const { cloud, x, y, size, phase } of clouds) {
        cloud.position.x = x * (1 - gloom * 0.15) + Math.sin(drift + phase) * (0.8 + sky.wind * 1.6);
        cloud.position.y = y - gloom * 0.6;
        cloud.scale.setScalar(size * (0.8 + gloom * 0.5));
      }
    },
    clouds: clouds.map((c) => c.cloud),
  };
}
