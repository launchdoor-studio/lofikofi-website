import * as THREE from "three";
import { Boxes, ease, matte } from "./boxes";

export interface Look {
  skin: number;
  hair: number;
  top: number;
  bottom: number;
  shoes: number;
  headphones?: number;
  apron?: number;
}

const part = (build: (b: Boxes) => void) => {
  const boxes = new Boxes();
  build(boxes);
  return boxes.build(matte());
};

export type Pose = "stand" | "walk" | "sit" | "type" | "serve";

/** A blocky person about 1.65 units tall, origin between the feet, facing +z. */
export class Person {
  readonly group = new THREE.Group();
  private head = new THREE.Group();
  private arms: THREE.Group[] = [];
  private legs: THREE.Group[] = [];
  private umbrella = new THREE.Group();
  private clock = Math.random() * 10;
  private sway = Math.random() * 6;
  pose: Pose = "stand";
  umbrellaUp = false;

  constructor(look: Look) {
    const torso = part((b) => {
      b.add(0, 0.5, 0, 0.56, 0.6, 0.32, look.top);
      if (look.apron) b.add(0, 0.48, 0.17, 0.42, 0.45, 0.03, look.apron);
    });
    this.head.position.y = 1.12;
    this.head.add(
      part((b) => {
        b.add(0, 0, 0, 0.52, 0.48, 0.48, look.skin);
        b.add(0, 0.36, -0.02, 0.58, 0.2, 0.54, look.hair);
        b.add(0, 0.08, -0.22, 0.58, 0.34, 0.12, look.hair);
        b.add(-0.12, 0.18, 0.242, 0.07, 0.1, 0.02, 0x3b302a);
        b.add(0.12, 0.18, 0.242, 0.07, 0.1, 0.02, 0x3b302a);
        b.add(-0.19, 0.1, 0.242, 0.08, 0.05, 0.015, 0xeeb0a0);
        b.add(0.19, 0.1, 0.242, 0.08, 0.05, 0.015, 0xeeb0a0);
        if (look.headphones) {
          b.add(0, 0.56, 0, 0.66, 0.07, 0.12, look.headphones);
          b.add(-0.31, 0.3, 0, 0.06, 0.28, 0.1, look.headphones);
          b.add(0.31, 0.3, 0, 0.06, 0.28, 0.1, look.headphones);
          b.add(-0.32, 0.12, 0, 0.1, 0.24, 0.24, look.headphones);
          b.add(0.32, 0.12, 0, 0.1, 0.24, 0.24, look.headphones);
        }
      }),
    );
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.38, 1.05, 0);
      arm.add(
        part((b) => {
          b.add(0, -0.36, 0, 0.18, 0.4, 0.22, look.top);
          b.add(0, -0.54, 0, 0.17, 0.18, 0.2, look.skin);
        }),
      );
      const leg = new THREE.Group();
      leg.position.set(side * 0.14, 0.5, 0);
      leg.add(
        part((b) => {
          b.add(0, -0.4, 0, 0.24, 0.42, 0.28, look.bottom);
          b.add(0, -0.5, 0.03, 0.25, 0.12, 0.34, look.shoes);
        }),
      );
      this.arms.push(arm);
      this.legs.push(leg);
    }
    this.umbrella.position.set(0.42, 0.7, 0.22);
    this.umbrella.scale.setScalar(0.001);
    this.umbrella.visible = false;
    this.umbrella.add(
      part((b) => {
        b.add(0, 0, 0, 0.05, 1.5, 0.05, 0x6b5a4e);
        b.add(-0.3, 1.35, -0.15, 1.5, 0.1, 1.5, 0xf0a988);
        b.add(-0.3, 1.45, -0.15, 1.05, 0.12, 1.05, 0xf8d9c6);
        b.add(-0.3, 1.57, -0.15, 0.5, 0.1, 0.5, 0xf0a988);
      }),
    );
    this.group.add(torso, this.head, ...this.arms, ...this.legs, this.umbrella);
  }

  update(dt: number) {
    this.clock += dt;
    const t = this.clock;
    const seated = this.pose === "sit" || this.pose === "type";
    const stride = this.pose === "walk" ? Math.sin(t * 9) * 0.7 : 0;
    const busy = this.pose === "type" || this.pose === "serve";
    this.legs.forEach((leg, i) => {
      const target = seated ? -Math.PI / 2 : i ? stride : -stride;
      leg.rotation.x = ease(leg.rotation.x, target, 14, dt);
    });
    this.arms.forEach((arm, i) => {
      let target = i ? -stride : stride;
      if (busy) target = -1.15 + Math.sin(t * 7 + i * 2.1) * 0.07;
      else if (seated) target = -0.75;
      if (i === 1 && this.umbrellaUp && !busy) target = -0.9;
      arm.rotation.x = ease(arm.rotation.x, target, 14, dt);
    });
    this.head.rotation.x = ease(this.head.rotation.x, this.pose === "type" ? 0.16 : 0, 5, dt);
    this.head.rotation.y = this.pose === "walk" ? 0 : Math.sin(t * 0.35 + this.sway) * 0.22;
    this.head.position.y = 1.12 + Math.sin(t * 1.8) * 0.008;

    const size = ease(this.umbrella.scale.x, this.umbrellaUp ? 1 : 0.001, 9, dt);
    this.umbrella.scale.setScalar(size);
    this.umbrella.visible = size > 0.02;
  }
}
