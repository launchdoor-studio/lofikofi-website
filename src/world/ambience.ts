import * as THREE from "three";
import { WIND_WAY, air } from "./air";
import { Boxes, UNIT, ease, matte, seeded } from "./boxes";
import { Person } from "./character";
import { BENCH, CAFE, CHIMES, PATIO, PINES, inStream, onIsland } from "./layout";

/** How much of each sound shows, 0 when off, otherwise its volume. */
export interface Levels {
  wind: number;
  crickets: number;
  windchimes: number;
  keyboard: number;
  birds: number;
}

const open = (x: number, z: number) =>
  onIsland(x, z, 1) && !inStream(x, z) && !PINES.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1) && !(x > CAFE.x0 - 1 && x < CAFE.x1 + 1 && z > CAFE.z0 - 1 && z < CAFE.z1 + 1) &&
  !(x > PATIO.x0 - 0.5 && x < PATIO.x1 + 0.5 && z > PATIO.z0 - 0.5 && z < PATIO.z1 + 0.5);

/** Streaks of air that slide across the island in the wind. */
function createStreaks(random: () => number) {
  const COUNT = 26;
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = UNIT.index;
  geometry.setAttribute("position", UNIT.attributes.position);
  const data = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    data.set([(random() - 0.5) * 22, 0.5 + random() * 3.5, random(), i / COUNT], i * 4);
  }
  geometry.setAttribute("streak", new THREE.InstancedBufferAttribute(data, 4));
  geometry.instanceCount = COUNT;
  const uniforms = { time: { value: 0 }, amount: { value: 0 } };
  const way = WIND_WAY.clone().normalize();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float time, amount;
        attribute vec4 streak;
        varying float alpha;
        void main() {
          // Each streak crosses the island, then starts again from the far side.
          float t = fract(time * (0.16 + streak.z * 0.08) + streak.z * 7.0);
          vec2 along = vec2(${way.x.toFixed(3)}, ${way.y.toFixed(3)});
          vec2 across = vec2(-along.y, along.x);
          vec2 at = across * streak.x + along * (t * 30.0 - 15.0);
          float show = step(streak.w, amount);
          alpha = sin(t * 3.14159) * 0.55 * show;
          vec3 size = vec3(1.6 + streak.z * 1.2, 0.06, 0.06) * show;
          float turn = atan(along.y, along.x);
          vec3 p = position * size;
          p = vec3(p.x * cos(turn) - p.z * sin(turn), p.y, p.x * sin(turn) + p.z * cos(turn));
          p += vec3(at.x, streak.y + sin(time * 2.0 + streak.z * 9.0) * 0.15, at.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float alpha;
        void main() { gl_FragColor = vec4(1.0, 1.0, 1.0, alpha); }
      `,
    }),
  );
  mesh.frustumCulled = false;
  return {
    mesh,
    update(time: number, wind: number) {
      uniforms.time.value = time;
      uniforms.amount.value = wind > 0.02 ? 0.25 + wind * 0.75 : 0;
      mesh.visible = wind > 0.02;
    },
  };
}

/** Fireflies over the grass while the crickets sing; brighter after dark. */
function createFireflies(random: () => number) {
  const COUNT = 44;
  const places: number[] = [];
  while (places.length < COUNT * 4) {
    const x = (random() - 0.5) * 22;
    const z = (random() - 0.5) * 22;
    if (open(x, z)) places.push(x, 0.4 + random() * 1.4, z, random() * 6.28);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(COUNT * 3), 3));
  geometry.setAttribute("firefly", new THREE.Float32BufferAttribute(places, 4));
  const uniforms = { time: { value: 0 }, amount: { value: 0 }, night: { value: 0 }, pixels: { value: 1 } };
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float time, amount, night, pixels;
        attribute vec4 firefly;
        varying float glow;
        void main() {
          float t = time * 0.35 + firefly.w;
          vec3 p = firefly.xyz + vec3(sin(t * 1.3) * 0.7, sin(t * 2.1) * 0.25, cos(t * 0.9) * 0.7);
          float blink = max(0.0, sin(time * 1.7 + firefly.w * 3.0));
          glow = amount * (0.25 + 0.75 * blink) * (0.45 + night * 0.55);
          gl_PointSize = (4.0 + 6.0 * blink) * pixels;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float glow;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float edge = 1.0 - smoothstep(0.05, 0.5, length(c));
          gl_FragColor = vec4(vec3(1.0, 0.93, 0.55) * glow * edge * 1.5, glow * edge);
        }
      `,
    }),
  );
  points.frustumCulled = false;
  return {
    points,
    update(time: number, crickets: number, night: number, pixels: number) {
      uniforms.time.value = time;
      uniforms.amount.value = crickets > 0 ? Math.min(1, 0.4 + crickets) : 0;
      uniforms.night.value = night;
      uniforms.pixels.value = pixels;
      points.visible = crickets > 0;
    },
  };
}

/** Five metal tubes on a wooden disc. */
function createChimes() {
  const group = new THREE.Group();
  // Built bigger than life, so they read from the camera's distance.
  group.position.set(CHIMES.x, CHIMES.top * (1 - 1.6), CHIMES.z);
  group.scale.setScalar(1.6);
  const top = CHIMES.top;
  group.add(
    new Boxes()
      .add(0, top - 0.25, 0, 0.025, 0.25, 0.025, 0x6b5a4e)
      .add(0, top - 0.3, 0, 0.42, 0.05, 0.42, 0xc49a6c)
      .build(matte(), false),
  );
  const metal = matte({ color: 0xdfe5e6, emissive: 0x404a4c });
  const tubes: { pivot: THREE.Group; phase: number; speed: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.15, top - 0.32, Math.sin(a) * 0.15);
    const length = 0.32 + (i % 3) * 0.1 + i * 0.03;
    const tube = new THREE.Mesh(UNIT, metal);
    tube.scale.set(0.05, length, 0.05);
    tube.position.y = -0.04 - length / 2;
    pivot.add(tube);
    group.add(pivot);
    tubes.push({ pivot, phase: i * 1.7, speed: 2.4 + i * 0.37 });
  }
  const clapper = new THREE.Group();
  clapper.position.set(0, top - 0.32, 0);
  clapper.add(new Boxes().add(0, -0.5, 0, 0.02, 0.5, 0.02, 0x6b5a4e).add(0, -0.62, 0, 0.16, 0.12, 0.03, 0xc49a6c).build(matte(), false));
  group.add(clapper);
  let swing = 0;
  return {
    group,
    update(dt: number, time: number, ringing: number, wind: number) {
      swing = ease(swing, (ringing > 0 ? 0.1 + ringing * 0.12 : 0) + wind * 0.18, 2, dt);
      for (const { pivot, phase, speed } of tubes) {
        pivot.rotation.x = Math.sin(time * speed + phase) * swing;
        pivot.rotation.z = Math.cos(time * speed * 0.8 + phase) * swing * 0.7;
      }
      clapper.rotation.x = Math.sin(time * 1.9) * swing * 1.4;
      clapper.rotation.z = Math.sin(time * 1.3 + 1) * swing;
    },
  };
}

/** A friend working on the bench, there while the keyboard plays. */
function createFriend() {
  const friend = new Person({ skin: 0xf2c9a8, hair: 0x6b4a33, top: 0x8fb39a, bottom: 0x47423c, shoes: 0xfffdf9 });
  friend.pose = "type";
  friend.group.position.set(BENCH.x - 0.3, 0.06, BENCH.z - 0.05);
  const screen = matte({ color: 0xdfe8ea, emissive: 0xbfd8ff });
  friend.group.add(
    new Boxes()
      .add(0, 0.6, 0.42, 0.52, 0.03, 0.34, 0xcfc8c0)
      .add(0, 0.62, 0.6, 0.52, 0.34, 0.03, 0xb8b1a8)
      .build(),
    new Boxes().add(0, 0.65, 0.58, 0.46, 0.28, 0.01, 0xffffff).build(screen, false),
  );
  friend.group.visible = false;
  return {
    group: friend.group,
    update(dt: number, typing: number, night: number) {
      friend.group.visible = typing > 0;
      screen.emissiveIntensity = 0.1 + night * 0.7;
      if (typing > 0) friend.update(dt);
    },
  };
}

/** Small birds that come down to the grass during the rain with birds. */
function createBirds(random: () => number) {
  const LOOKS = [
    [0x5f6e8a, 0x7d8ca6],
    [0x8a6b4e, 0xd9734e],
    [0x6b5a4e, 0xe6d3b3],
    [0x47423c, 0xf6e7b4],
  ];
  const HOME = [[3.2, 4.6], [9.6, 3.4], [-3.5, 6.2], [-8.5, 1.5]];
  const birds = LOOKS.map(([back, front], i) => {
    const group = new THREE.Group();
    const head = new THREE.Group();
    head.position.set(0, 0.2, 0.12);
    head.add(new Boxes().add(0, 0, 0, 0.13, 0.13, 0.13, back).add(0, 0.03, 0.09, 0.04, 0.03, 0.07, 0xe8946b).build());
    group.add(
      new Boxes()
        .add(0, 0.05, 0, 0.16, 0.15, 0.24, back)
        .add(0, 0.06, 0.06, 0.15, 0.11, 0.1, front)
        .add(0, 0.12, -0.17, 0.08, 0.03, 0.14, back)
        .add(-0.04, 0, 0.02, 0.02, 0.06, 0.02, 0xc49a6c)
        .add(0.04, 0, 0.02, 0.02, 0.06, 0.02, 0xc49a6c)
        .build(),
      head,
    );
    const [hx, hz] = HOME[i];
    group.position.set(hx, 0, hz);
    return { group, head, home: new THREE.Vector2(hx, hz), from: new THREE.Vector2(hx, hz), to: new THREE.Vector2(hx, hz), hop: 1, wait: random() * 2 };
  });
  const group = new THREE.Group();
  group.add(...birds.map((b) => b.group));
  group.visible = false;
  return {
    group,
    update(dt: number, time: number, here: number) {
      group.visible = here > 0;
      if (!group.visible) return;
      for (const bird of birds) {
        if (bird.hop < 1) {
          bird.hop = Math.min(1, bird.hop + dt * 3);
          const p = bird.from.clone().lerp(bird.to, bird.hop);
          bird.group.position.set(p.x, Math.sin(bird.hop * Math.PI) * 0.25, p.y);
        } else if ((bird.wait -= dt) < 0) {
          // A short hop near home, turning to face the way it goes.
          bird.from.copy(bird.to);
          const next = bird.home.clone().add(new THREE.Vector2((random() - 0.5) * 2.4, (random() - 0.5) * 2.4));
          if (open(next.x, next.y)) {
            bird.to.copy(next);
            bird.group.rotation.y = Math.atan2(next.x - bird.from.x, next.y - bird.from.y);
            bird.hop = 0;
          }
          bird.wait = 0.8 + random() * 2.5;
        }
        // Pecking at the grass now and then.
        bird.head.rotation.x = bird.hop >= 1 && Math.sin(time * 3 + bird.home.x) > 0.6 ? 0.9 : 0;
      }
    },
  };
}

/** Thunder, wind, crickets, chimes, the friend with the keyboard, and birds in the rain. */
export function createAmbience() {
  const random = seeded(23);
  const group = new THREE.Group();
  const streaks = createStreaks(random);
  const fireflies = createFireflies(random);
  const chimes = createChimes();
  const friend = createFriend();
  const birds = createBirds(random);
  group.add(streaks.mesh, fireflies.points, chimes.group, friend.group, birds.group);

  let wind = 0;
  return {
    group,
    /** The wind as it is now, eased in and out. */
    get wind() {
      return wind;
    },
    update(dt: number, time: number, levels: Levels, night: number, pixels: number) {
      wind = ease(wind, levels.wind > 0 ? 0.3 + levels.wind * 0.7 : 0, 0.8, dt);
      air.time.value = time;
      air.wind.value = wind;
      streaks.update(time, wind);
      fireflies.update(time, levels.crickets, night, pixels);
      chimes.update(dt, time, levels.windchimes, wind);
      friend.update(dt, levels.keyboard, night);
      birds.update(dt, time, levels.birds);
    },
  };
}
