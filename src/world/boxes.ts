import * as THREE from "three";

/** Collects coloured boxes and turns them into one draw call. */
export class Boxes {
  private items: { p: [number, number, number]; s: [number, number, number]; c: THREE.Color }[] = [];

  /** x and z are the centre, y is the bottom. */
  add(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    this.items.push({ p: [x, y + h / 2, z], s: [w, h, d], c: new THREE.Color(color) });
    return this;
  }

  build(material: THREE.Material = matte(), shadows = true) {
    const mesh = new THREE.InstancedMesh(UNIT, material, this.items.length);
    const m = new THREE.Matrix4();
    this.items.forEach(({ p, s, c }, i) => {
      mesh.setMatrixAt(i, m.makeScale(...s).setPosition(...p));
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    // Instances never move on their own, and groups are always near the middle of the view.
    mesh.frustumCulled = false;
    return mesh;
  }
}

export const UNIT = new THREE.BoxGeometry(1, 1, 1);
export const matte = (options: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial(options);

/** Small seeded generator, so the island looks the same on every launch. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Moves a value toward a target at a rate that doesn't depend on frame rate. */
export const ease = (from: number, to: number, rate: number, dt: number) =>
  Math.abs(to - from) < 0.0005 ? to : from + (to - from) * (1 - Math.exp(-rate * dt));
