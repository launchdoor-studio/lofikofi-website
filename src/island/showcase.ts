// A small window onto the island from the Mac app, built from the app's own scene code
// (apps/world/src/world) and lit the same way. The page chooses a moment of the day; the
// island eases into it and the character walks there. Nothing plays a sound and nothing in
// the world can be clicked.
import * as THREE from "three";
import { createAmbience } from "@world/ambience";
import { ease, seeded } from "@world/boxes";
import { createCafe, createWorkTable } from "@world/cafe";
import { Person } from "@world/character";
import { createDistance } from "@world/distance";
import { createFireplace } from "@world/fireplace";
import { createIsland } from "@world/island";
import { CAFE, FIRE, SEATS, SPOTS, groundAt, inCafe } from "@world/layout";
import { findPath } from "@world/nav";
import { createScenery } from "@world/scenery";
import { createWeather } from "@world/weather";

// The app's camera.
const PITCH = 0.6;
const YAW = Math.PI / 4;
const FOV = 28;
const WALK_SPEED = 5;

const SKY = {
  day: new THREE.Color(0xd3e6ea),
  dayRain: new THREE.Color(0xb3c2c6),
  night: new THREE.Color(0x2a2a40),
  nightRain: new THREE.Color(0x20232f),
};
const SUN = { day: new THREE.Color(0xfff0d8), night: new THREE.Color(0x9db2e6) };

/** A moment of the day: how much of each thing there is, from 0 to 1, and where you are. */
export interface Moment {
  night: number;
  rain: number;
  wind: number;
  birds: number;
  crickets: number;
  keyboard: number;
  stream: number;
  forest: number;
  cafe: number;
  fire: number;
  city: number;
  train: number;
  music: boolean;
  /** Where the character goes. Sitting at the café desk takes them inside. */
  go: "start" | "bench" | "fire" | "music" | "desk";
  /** How much of the island fills the view when outside; the app shows 15.2. */
  half: number;
}

const QUIET = { rain: 0, wind: 0, birds: 0, crickets: 0, keyboard: 0, stream: 0, forest: 0, cafe: 0, fire: 0, city: 0, train: 0 };

export const MOMENTS = {
  morning: { ...QUIET, night: 0, wind: 0.35, birds: 1, stream: 0.6, forest: 0.5, music: false, go: "start", half: 15.2 },
  rain: { ...QUIET, night: 0, rain: 0.85, wind: 0.5, stream: 0.6, cafe: 0.4, music: false, go: "bench", half: 14.5 },
  focus: { ...QUIET, night: 0, rain: 0.55, wind: 0.3, cafe: 0.7, music: false, go: "desk", half: 15 },
  evening: { ...QUIET, night: 1, wind: 0.2, crickets: 1, keyboard: 1, fire: 1, city: 1, train: 1, stream: 0.4, music: true, go: "fire", half: 15.2 },
} satisfies Record<string, Moment>;
export type MomentName = keyof typeof MOMENTS;

export function createShowcase(canvas: HTMLCanvasElement, { still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY.day);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 260);

  const sky = new THREE.HemisphereLight(0xffffff, 0xcbb79a, 1.7);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-7, 22, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 });
  scene.add(sky, sun);

  const island = createIsland();
  const cafe = createCafe();
  const fireplace = createFireplace();
  const patioTable = createWorkTable(SEATS.patio, 0xe8946b);
  const weather = createWeather();
  const ambience = createAmbience();
  const scenery = createScenery();
  const distance = createDistance();
  scene.add(island.group, cafe.group, fireplace.group, patioTable.group, weather.group, ambience.group, scenery.group, distance.group);

  const starMaterial = new THREE.PointsMaterial({ color: 0xf5ebe0, size: 2, sizeAttenuation: false, transparent: true });
  const random = seeded(4);
  const starAt: number[] = [];
  for (let i = 0; i < 220; i++) {
    const p = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize().multiplyScalar(110);
    starAt.push(p.x, p.y, p.z);
  }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(starAt, 3)), starMaterial);
  scene.add(stars);

  const you = new Person({ skin: 0xe9b48f, hair: 0x4a3328, top: 0xe8946b, bottom: 0x3d6a86, shoes: 0xfffdf9, headphones: 0x8fb39a });
  scene.add(you.group);

  // --- Where things are going ------------------------------------------------

  let moment: Moment = MOMENTS.morning;
  /** The levels as they are now, easing toward the moment's. */
  const now = { ...MOMENTS.morning };
  const at = SPOTS.start.clone();
  let facing = YAW;
  let path: THREE.Vector2[] = [];
  let seated = false;
  let arrived = true;
  let stir = 2;
  const wake = (seconds = 1.2) => (stir = Math.max(stir, seconds));

  const places = { start: SPOTS.start, bench: SPOTS.bench, fire: SPOTS.fire, music: SPOTS.music, desk: SEATS.cafe.stand };
  /** What to face on arriving. */
  const faces = { start: YAW, bench: Math.PI * 0.75, fire: Math.atan2(FIRE.x - SPOTS.fire.x, FIRE.z - SPOTS.fire.y), music: -Math.PI / 4, desk: 0 };

  function setMoment(next: Moment) {
    if (next === moment) return;
    moment = next;
    if (seated) {
      at.copy(SEATS.cafe.stand);
      seated = false;
    }
    const to = places[next.go];
    if (still) {
      at.copy(to);
      path = [];
    } else {
      path = findPath(at, to);
    }
    arrived = false;
    wake(2);
  }

  function moveYou(dt: number) {
    if (path.length) {
      let reach = WALK_SPEED * dt;
      while (path.length && reach > 0) {
        const step = path[0].clone().sub(at);
        const d = step.length();
        if (d > 0.001) facing = Math.atan2(step.x, step.y);
        if (d <= reach) {
          at.copy(path.shift()!);
          reach -= d;
        } else {
          at.addScaledVector(step, reach / d);
          reach = 0;
        }
      }
      wake(0.4);
    } else if (!arrived) {
      arrived = true;
      facing = faces[moment.go];
      if (moment.go === "desk") seated = true;
      wake(1.5);
    }

    const p = you.group.position;
    if (seated) {
      p.lerp(SEATS.cafe.position, still ? 1 : 1 - Math.exp(-12 * dt));
      facing = SEATS.cafe.facing;
    } else {
      p.set(at.x, still ? groundAt(at.x, at.y) : ease(p.y, groundAt(at.x, at.y), 16, dt), at.y);
    }
    const turn = Math.atan2(Math.sin(facing - you.group.rotation.y), Math.cos(facing - you.group.rotation.y));
    you.group.rotation.y += still ? turn : turn * (1 - Math.exp(-12 * dt));
    you.pose = seated ? "type" : path.length ? "walk" : "stand";
    const wet = weather.amount > 0.1 && !inCafe(p.x, p.z);
    if (wet !== you.umbrellaUp) wake();
    you.umbrellaUp = wet;
    you.update(dt);
  }

  // --- Camera: the app's ----------------------------------------------------------

  const look = new THREE.Vector3(0, 1.2, -0.6);
  const view = { half: 15.2 };
  let width = 1;
  let height = 1;

  function moveCamera(dt: number, time: number, snap: boolean) {
    const p = you.group.position;
    const inside = inCafe(p.x, p.z);
    const target = new THREE.Vector3(0, 1.2, -0.6);
    let half = moment.half;
    if (inside) {
      half = seated ? 4.6 : 5.6;
      target.set((CAFE.x0 + CAFE.x1) / 2, 1, (CAFE.z0 + CAFE.z1) / 2);
      if (seated) target.lerp(p, 0.4);
    }
    const step = (from: number, to: number, rate: number) => (snap ? to : ease(from, to, rate, dt));
    look.set(step(look.x, target.x, 1.8), step(look.y, target.y, 1.8), step(look.z, target.z, 1.8));
    view.half = step(view.half, half, 1.8);
    if (Math.abs(view.half - half) > 0.02) wake(0.3);

    // Wide enough for the island in a narrow window, tall enough for it in a short one.
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const distance = Math.max(view.half, (view.half * 1.25) / (width / height)) / tan;
    // A slow drift, so the island is alive while you look.
    const a = YAW + (still ? 0 : Math.sin(time * 0.09) * 0.07);
    camera.position.set(
      look.x + Math.sin(a) * Math.cos(PITCH) * distance,
      look.y + Math.sin(PITCH) * distance,
      look.z + Math.cos(a) * Math.cos(PITCH) * distance,
    );
    camera.lookAt(look);
  }

  // --- Light: the app's -----------------------------------------------------------

  const rainy = new THREE.Color();
  function light() {
    const night = now.night;
    const rain = weather.gloom;
    (scene.background as THREE.Color).copy(SKY.day).lerp(SKY.night, night).lerp(rainy.copy(SKY.dayRain).lerp(SKY.nightRain, night), rain);
    sky.intensity = THREE.MathUtils.lerp(1.9, 0.75, night);
    sky.color.set(0xffffff).lerp(rainy.set(0x8f9fd8), night);
    sun.intensity = THREE.MathUtils.lerp(2.3, 0.6, night) * (1 - rain * 0.55);
    sun.color.copy(SUN.day).lerp(SUN.night, night);
    stars.visible = night > 0.02;
    starMaterial.opacity = night * (1 - rain) * 0.7;
    island.setNight(night);
  }

  // --- Frames ------------------------------------------------------------------------

  let last = performance.now();
  let time = 0;
  let running = false;
  let paused = false;
  /** Nothing is drawn while the window is scrolled out of sight. */
  let offscreen = false;
  let ready: (() => void) | null = null;

  function frame(clock: number) {
    if (paused || offscreen || document.hidden) {
      running = false;
      return;
    }
    const dt = still ? 1 : Math.min(0.1, (clock - last) / 1000);
    last = clock;
    time += still ? 0 : dt;
    stir = Math.max(0, stir - dt);

    for (const key of Object.keys(QUIET) as (keyof typeof QUIET)[]) {
      const before = now[key];
      now[key] = still ? moment[key] : ease(before, moment[key], key === "rain" ? 3 : 1.4, dt);
      if (Math.abs(now[key] - before) > 0.002) wake(0.3);
    }
    const before = now.night;
    now.night = still ? moment.night : ease(now.night, moment.night, 1.1, dt);
    if (Math.abs(now.night - before) > 0.002) wake(0.3);

    moveYou(dt);
    const pixels = renderer.getPixelRatio();
    ambience.update(dt, time, { wind: now.wind, crickets: now.crickets, windchimes: 0, keyboard: now.keyboard, birds: now.birds }, now.night, pixels);
    scenery.update(dt, time, { stream: now.stream, forest: now.forest, music: moment.music && arrived }, now.night);
    distance.update(dt, time, { city: now.city, train: now.train }, now.night, scene.background as THREE.Color);
    weather.update(dt, time, { rain: now.rain, calm: false, thunder: 0, wind: ambience.wind, flash: 0 }, now.night);
    const p = you.group.position;
    if (cafe.update(dt, inCafe(p.x, p.z), now.cafe, now.night)) wake(0.3);
    fireplace.update(dt, time, now.fire, now.night);
    // The cup on the desk empties over a minute, then is filled again.
    cafe.seat.update(time, seated, 1 - ((time % 60) / 60));
    patioTable.update(time, false, 1);
    light();
    moveCamera(dt, time, still);

    if (stir > 0 || still) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if (ready) {
      ready();
      ready = null;
    }
    if (still) {
      running = false;
      return;
    }
    const work = performance.now() - clock;
    const fps = stir > 0 ? 30 : 24;
    setTimeout(() => requestAnimationFrame(frame), Math.max(0, 1000 / fps - work - 8));
  }

  function play() {
    if (running || paused || offscreen || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", play);

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wake(0.3);
    if (still) play();
  }
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    offscreen = !entry.isIntersecting;
    play();
  });
  sight.observe(canvas);
  resize();
  moveYou(1);
  moveCamera(0, 0, true);

  return {
    /** Calls back once the first frame is on screen. */
    whenReady(run: () => void) {
      ready = run;
      play();
    },
    show(name: MomentName) {
      setMoment(MOMENTS[name]);
      play();
    },
    /** Stops drawing, as when the visitor asks for less motion. */
    setPaused(value: boolean) {
      paused = value;
      play();
    },
    destroy() {
      paused = true;
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", play);
      renderer.dispose();
    },
  };
}

export type Showcase = ReturnType<typeof createShowcase>;
