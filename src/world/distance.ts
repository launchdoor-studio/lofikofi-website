import * as THREE from "three";
import { Boxes, ease, seeded } from "./boxes";

/**
 * Far behind the island and well below it: a floating city whose towers rise over the
 * island's back edge, and a viaduct in front of it that trains cross. The camera looks
 * down steeply, so anything far away has to sit low to be seen at all; these heights
 * put both just above the island's back edge. Both fade in only while their sound plays.
 */

/** Away from the camera, and across the screen to the left. */
const BACK = new THREE.Vector3(-1, 0, -1).normalize();
const ACROSS = new THREE.Vector3(-1, 0, 1).normalize();
const at = (back: number, across: number, y: number) =>
  BACK.clone().multiplyScalar(back).addScaledVector(ACROSS, across).setY(y);
/** Turns a group so its x runs across the screen and its z runs away from the camera. */
const FACING = Math.atan2(ACROSS.z, ACROSS.x);

/** How much of the sky's colour far things take on, so they read as distant. */
const HAZE = { city: 0.55, viaduct: 0.5 };

function fading(color: number) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
}

function createCity() {
  const random = seeded(77);
  const group = new THREE.Group();
  group.position.copy(at(160, 4, -80));
  group.rotation.y = -FACING;

  const rock = new Boxes();
  // The floating island the city stands on, tapering into rock underneath.
  for (let layer = 0; layer < 6; layer++) {
    const w = 96 - layer * 13;
    rock.add(0, -layer * 3 - 3, 0, w, 3, 22 - layer * 2.6, layer ? 0x8f8880 : 0xa9c795);
  }
  const towers = new Boxes();
  const windows = new Boxes();
  const beacons: THREE.Vector3[] = [];
  for (let x = -44; x < 44; ) {
    const w = 3 + random() * 4;
    const d = 3 + random() * 4;
    const tall = Math.pow(random(), 1.6);
    const h = 4 + tall * 15 + (Math.abs(x) < 16 ? 4 : 0);
    const z = (random() - 0.5) * 10;
    towers.add(x + w / 2, 0, z, w, h, d, [0xb7b2c4, 0xc9c1b8, 0xa9b4c2, 0xd8cec2][Math.floor(random() * 4)]);
    // Rows of windows on the face toward the camera.
    for (let y = 1.5; y < h - 1; y += 1.6) {
      if (random() < 0.25) continue;
      windows.add(x + w / 2, y, z - d / 2 - 0.05, w * 0.8, 0.5, 0.1, 0xffffff);
    }
    if (h > 16) beacons.push(new THREE.Vector3(x + w / 2, h + 0.4, z));
    x += w + 0.6 + random() * 2.5;
  }
  const rockMaterial = fading(0x8f8880);
  const towerMaterial = fading(0xffffff);
  const windowMaterial = fading(0xffd9a0);
  const beaconMaterial = fading(0xff6a5a);
  const beaconBoxes = new Boxes();
  for (const b of beacons) beaconBoxes.add(b.x, b.y, b.z, 0.6, 0.6, 0.6, 0xffffff);
  group.add(rock.build(rockMaterial, false), towers.build(towerMaterial, false), windows.build(windowMaterial, false), beaconBoxes.build(beaconMaterial, false));

  let shown = 0;
  const tint = new THREE.Color();
  return {
    group,
    update(dt: number, time: number, on: number, night: number, sky: THREE.Color) {
      shown = ease(shown, on > 0 ? 1 : 0, 1.2, dt);
      group.visible = shown > 0.01;
      if (!group.visible) return;
      for (const [material, base] of [[rockMaterial, 0x8f8880], [towerMaterial, 0xc7c2cc]] as const) {
        material.color.copy(tint.setHex(base).multiplyScalar(1 - night * 0.6)).lerp(sky, HAZE.city);
        material.opacity = shown;
      }
      windowMaterial.color.setHex(0xffd9a0).lerp(sky, 0.25 * (1 - night));
      windowMaterial.opacity = shown * (0.25 + night * 0.75);
      beaconMaterial.opacity = shown * (Math.sin(time * 3) > 0.2 ? 1 : 0.15);
    },
  };
}

const CARS = 5;
const CAR = 3.6;

function createTrain() {
  const group = new THREE.Group();
  group.position.copy(at(132, 6, -63));
  group.rotation.y = -FACING;

  // A long viaduct on arches, running down out of sight.
  const bridge = new Boxes();
  bridge.add(0, 0, 0, 200, 0.8, 2.6, 0xc9b49a);
  bridge.add(0, 0.8, 1.1, 200, 0.3, 0.2, 0x8f8880);
  bridge.add(0, 0.8, -1.1, 200, 0.3, 0.2, 0x8f8880);
  for (let x = -96; x <= 96; x += 11) bridge.add(x, -24, 0, 1.1, 24, 1.6, 0xbca78c);
  const bridgeMaterial = fading(0xffffff);

  const train = new THREE.Group();
  const body = new Boxes();
  const glow = new Boxes();
  for (let i = 0; i < CARS; i++) {
    const x = -i * (CAR + 0.3);
    const engine = i === 0;
    body.add(x, 1.1, 0, CAR, 1.7, 2, engine ? 0xe8946b : 0x3d6a86);
    body.add(x, 1.1 + 1.7, 0, CAR - 0.2, 0.25, 1.8, engine ? 0x8f4f33 : 0xfbf7f1);
    body.add(x, 1.05, 0, CAR + 0.02, 0.18, 2.02, 0xfbf7f1);
    if (engine) body.add(x + CAR / 2 + 0.1, 1.1, 0, 0.3, 1.2, 1.7, 0x47423c);
    for (let w = 0; w < 3; w++) glow.add(x - CAR / 2 + 0.6 + w * 1.15, 1.7, -1.01, 0.7, 0.55, 0.05, 0xffffff);
  }
  const bodyMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0 });
  const light = new Boxes().add(CAR / 2 + 0.3, 1.4, 0, 0.1, 0.4, 0.8, 0xffffff).build(glowMaterial, false);
  train.add(body.build(bodyMaterial, false), glow.build(glowMaterial, false), light);
  group.add(bridge.build(bridgeMaterial, false), train);

  let shown = 0;
  /** Where the train is along the viaduct, and which way it's going. */
  let along = -110;
  let way = 1;
  let wait = 0;
  const tint = new THREE.Color();
  return {
    group,
    update(dt: number, on: number, night: number, sky: THREE.Color) {
      shown = ease(shown, on > 0 ? 1 : 0, 1.2, dt);
      group.visible = shown > 0.01;
      if (!group.visible) return;
      bridgeMaterial.color.setHex(0xc9b49a).multiplyScalar(1 - night * 0.55).lerp(sky, HAZE.viaduct);
      bridgeMaterial.opacity = shown;
      // A train every twenty seconds or so, alternating directions.
      if (on > 0) {
        if (wait > 0) wait -= dt;
        else {
          along += dt * 11 * way;
          if (Math.abs(along) > 110) {
            way = -way;
            along = 110 * -way;
            wait = 4;
          }
        }
      }
      train.position.x = along + (way < 0 ? (CARS - 1) * (CAR + 0.3) : 0);
      train.rotation.y = way > 0 ? 0 : Math.PI;
      bodyMaterial.color.copy(tint.setHex(0xffffff).multiplyScalar(1 - night * 0.5)).lerp(sky, HAZE.viaduct * 0.6);
      bodyMaterial.opacity = shown;
      glowMaterial.opacity = shown * (0.35 + night * 0.65);
    },
  };
}

export function createDistance() {
  const city = createCity();
  const train = createTrain();
  const group = new THREE.Group();
  group.add(city.group, train.group);
  return {
    group,
    update(dt: number, time: number, levels: { city: number; train: number }, night: number, sky: THREE.Color) {
      city.update(dt, time, levels.city, night, sky);
      train.update(dt, levels.train, night, sky);
    },
  };
}
