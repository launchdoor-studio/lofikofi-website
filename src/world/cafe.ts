import * as THREE from "three";
import { Boxes, ease, matte } from "./boxes";
import { Person } from "./character";
import { CAFE, SEATS, TABLE_REACH } from "./layout";

const WALL = 0xf6efe6;
const TRIM = 0x8fb39a;
const WOOD = 0xc49a6c;
const DARK_WOOD = 0x94704f;
const ROOF = [0xe8946b, 0xde8a62];

/** A table for one with a laptop and the cup that empties over a focus session. */
export function createWorkTable(seat: (typeof SEATS)["cafe"], chair: number) {
  const group = new THREE.Group();
  const { x, y, z } = seat.position;
  const tz = z + TABLE_REACH;
  const furniture = new Boxes()
    .add(x, y + 0.72, tz, 1.5, 0.1, 0.85, WOOD)
    .add(x - 0.6, y, tz, 0.12, 0.72, 0.6, DARK_WOOD)
    .add(x + 0.6, y, tz, 0.12, 0.72, 0.6, DARK_WOOD)
    .add(x, y + 0.36, z - 0.05, 0.62, 0.12, 0.56, chair)
    .add(x, y + 0.45, z - 0.33, 0.62, 0.7, 0.1, chair);
  for (const [dx, dz] of [[-0.25, -0.28], [0.25, -0.28], [-0.25, 0.16], [0.25, 0.16]]) {
    furniture.add(x + dx, y, z + dz, 0.08, 0.38, 0.08, DARK_WOOD);
  }

  const work = new THREE.Group();
  const top = y + 0.82;
  work.add(
    new Boxes()
      .add(x - 0.1, top, tz - 0.12, 0.5, 0.03, 0.32, 0xe4dfd8)
      .add(x - 0.1, top + 0.02, tz + 0.05, 0.5, 0.32, 0.03, 0xcfc8c0)
      // Cup: four sides and a handle, so the coffee shows from above.
      .add(x + 0.46, top, tz, 0.26, 0.03, 0.26, 0xf4d0d3)
      .add(x + 0.34, top, tz, 0.04, 0.28, 0.28, 0xf4d0d3)
      .add(x + 0.58, top, tz, 0.04, 0.28, 0.28, 0xf4d0d3)
      .add(x + 0.46, top, tz - 0.12, 0.28, 0.28, 0.04, 0xf4d0d3)
      .add(x + 0.46, top, tz + 0.12, 0.28, 0.28, 0.04, 0xf4d0d3)
      .add(x + 0.65, top + 0.08, tz, 0.1, 0.14, 0.05, 0xf4d0d3)
      .build(),
  );
  const coffee = new Boxes().add(0, 0, 0, 0.2, 1, 0.2, 0x7a4f33).build(matte(), false);
  coffee.position.set(x + 0.46, top + 0.02, tz);
  const steam = new THREE.Group();
  const steamMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
  for (let i = 0; i < 3; i++) {
    steam.add(new Boxes().add(0, 0, 0, 0.06, 0.1, 0.06, 0xffffff).build(steamMaterial, false));
  }
  steam.position.set(x + 0.46, top + 0.3, tz);
  work.add(coffee, steam);
  group.add(furniture.build(), work);

  return {
    group,
    /** fill runs from 1 (full) to 0 (empty). */
    update(time: number, busy: boolean, fill: number) {
      work.visible = busy;
      if (!busy) return;
      coffee.scale.y = 0.01 + fill * 0.22;
      steam.visible = fill > 0.15;
      steam.children.forEach((puff, i) => {
        const t = (time * 0.35 + i / 3) % 1;
        puff.position.set(Math.sin((t + i) * 5) * 0.05, t * 0.55, 0);
        puff.scale.setScalar(Math.sin(t * Math.PI));
      });
    },
  };
}

export function createCafe() {
  const group = new THREE.Group();
  const { x0, x1, z0, z1, floor, wall, door } = CAFE;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;

  const inside = new Boxes();
  for (let i = 0; i < 12; i++) {
    inside.add(cx, 0.04, z0 + 0.25 + i * 0.5, 8, floor - 0.04, 0.48, i % 2 ? 0xd2ac80 : 0xcaa276);
  }
  // Back and left walls always stay up.
  inside.add(cx, 0, z0, 8.3, wall, 0.3, WALL);
  inside.add(x0, 0, cz, 0.3, wall, 6, WALL);
  inside.add(cx, floor, z0 + 0.17, 8, 1, 0.06, TRIM);
  inside.add(x0 + 0.17, floor, cz, 0.06, 1, 5.7, TRIM);

  // Counter, coffee machine, cake stand.
  inside.add(-6.6, floor, -7.3, 4.4, 1, 0.7, 0xfbf7f1);
  inside.add(-6.6, floor + 1, -7.3, 4.6, 0.1, 0.85, WOOD);
  inside.add(-7.9, floor + 1.1, -7.35, 0.9, 0.65, 0.5, 0xe8946b);
  inside.add(-7.9, floor + 1.2, -7.08, 0.6, 0.25, 0.08, 0x3b302a);
  inside.add(-7.9, floor + 1.75, -7.35, 0.7, 0.1, 0.4, 0xe4dfd8);
  inside.add(-5.2, floor + 1.1, -7.3, 0.5, 0.12, 0.4, 0xfffdf9);
  inside.add(-5.2, floor + 1.22, -7.3, 0.36, 0.2, 0.28, 0xf4d0d3);
  inside.add(-5.2, floor + 1.42, -7.3, 0.36, 0.06, 0.28, 0xfffdf9);

  // Shelves with mugs and jars, menu board.
  for (const y of [1.7, 2.3]) {
    inside.add(-7, y, z0 + 0.3, 2.8, 0.08, 0.35, WOOD);
    for (let i = 0; i < 6; i++) {
      const colour = [0xf8d9c6, 0xf6e7b4, 0xd3e3cf, 0xe2d8f0, 0xf4d0d3][(i + (y > 2 ? 2 : 0)) % 5];
      inside.add(-8.15 + i * 0.46, y + 0.08, z0 + 0.3, 0.22, 0.2 + (i % 3) * 0.05, 0.2, colour);
    }
  }
  inside.add(-4.3, 1.5, z0 + 0.2, 1.4, 1, 0.08, 0x47423c);
  for (let i = 0; i < 4; i++) inside.add(-4.4 + (i % 2) * 0.1, 2.25 - i * 0.2, z0 + 0.25, 0.8, 0.05, 0.03, 0xf6efe6);

  // Rug, customers' table and plant.
  inside.add(-4.2, floor, -5, 2.4, 0.03, 1.7, 0xf4d0d3);
  inside.add(-4.2, floor + 0.01, -5, 2, 0.03, 1.3, 0xf8e4e0);
  inside.add(-7.2, floor + 0.72, -4.9, 0.95, 0.1, 0.95, WOOD);
  inside.add(-7.2, floor, -4.9, 0.18, 0.72, 0.18, DARK_WOOD);
  for (const sx of [-8.15, -6.25]) {
    inside.add(sx, floor, -4.9, 0.5, 0.48, 0.5, 0xa9cdb2);
  }
  inside.add(-7.35, floor + 0.82, -4.8, 0.16, 0.16, 0.16, 0xfffdf9);
  inside.add(-7, floor + 0.82, -5.05, 0.16, 0.16, 0.16, 0xf6e7b4);
  inside.add(-1.6, floor, -3.7, 0.5, 0.5, 0.5, 0xe8946b);
  inside.add(-1.6, floor + 0.5, -3.7, 0.8, 0.5, 0.8, 0x7fae7c);
  inside.add(-1.6, floor + 0.95, -3.7, 0.5, 0.45, 0.5, 0x8fbc86);

  const seat = createWorkTable(SEATS.cafe, 0xb49bd0);
  group.add(inside.build(), seat.group);

  // The two walls nearest the camera drop to a low sill when you step in.
  const front = new Boxes();
  const doorLeft = door - 0.75;
  const doorRight = door + 0.75;
  front.add((x0 + doorLeft) / 2, 0, z1, doorLeft - x0, 1, 0.3, WALL);
  front.add((doorRight + x1) / 2 + 0.075, 0, z1, x1 - doorRight + 0.15, wall, 0.3, WALL);
  front.add((x0 + doorRight) / 2, 2.35, z1, doorRight - x0, wall - 2.35, 0.3, WALL);
  front.add(-8.65, 1, z1, 0.7, 1.35, 0.3, WALL);
  front.add(-4.55, 1, z1, 0.6, 1.35, 0.3, WALL);
  front.add(-6.6, 1, z1, 0.1, 1.35, 0.14, TRIM);
  front.add(-6.6, 0.95, z1 + 0.1, 3.7, 0.12, 0.3, TRIM);
  front.add(doorLeft + 0.05, 0, z1 + 0.06, 0.1, 2.35, 0.3, TRIM);
  front.add(doorRight - 0.05, 0, z1 + 0.06, 0.1, 2.35, 0.3, TRIM);
  front.add(door, 2.27, z1 + 0.06, 1.5, 0.1, 0.3, TRIM);
  const side = x1;
  front.add(side, 0, cz, 0.3, 1, 5.7, WALL);
  front.add(side, 2.35, cz, 0.3, wall - 2.35, 5.7, WALL);
  front.add(side, 1, -8.2, 0.3, 1.35, 1.3, WALL);
  front.add(side, 1, -3.8, 0.3, 1.35, 1.3, WALL);
  front.add(side, 1, cz, 0.14, 1.35, 0.1, TRIM);
  front.add(side + 0.1, 0.95, cz, 0.3, 0.12, 3.3, TRIM);
  const glassMaterial = matte({ emissive: 0xffc98a, transparent: true, opacity: 0.55 });
  const glass = new Boxes()
    .add(-6.6, 1, z1, 3.5, 1.35, 0.06, 0xdcecef)
    .add(side, 1, cz, 0.06, 1.35, 3.1, 0xdcecef)
    .build(glassMaterial, false);
  const walls = new THREE.Group();
  walls.add(front.build(), glass);

  // Roof, awning and the big cup on top lift away together.
  const lid = new Boxes();
  for (let i = 0; i < 5; i++) {
    lid.add(cx, wall + i * 0.42, cz, 9, 0.42, 7 - i * 1.4, ROOF[i % 2]);
  }
  for (let i = 0; i < 8; i++) {
    lid.add(-8.35 + i * 0.5, 2.5, z1 + 0.55, 0.5, 0.12, 0.9, i % 2 ? 0xfffdf9 : 0xe8946b);
    lid.add(-8.35 + i * 0.5, 2.32, z1 + 0.98, 0.5, 0.3, 0.08, i % 2 ? 0xfffdf9 : 0xe8946b);
  }
  const mugY = wall + 2.1;
  lid.add(-5, mugY, cz, 1.5, 1.3, 1.5, 0xf4d0d3);
  lid.add(-5, mugY + 1.22, cz, 1.2, 0.1, 1.2, 0x7a4f33);
  lid.add(-3.95, mugY + 0.95, cz, 0.6, 0.2, 0.3, 0xf4d0d3);
  lid.add(-3.95, mugY + 0.25, cz, 0.6, 0.2, 0.3, 0xf4d0d3);
  lid.add(-3.75, mugY + 0.3, cz, 0.2, 0.75, 0.3, 0xf4d0d3);
  const lidMaterial = matte();
  const roof = lid.build(lidMaterial);
  group.add(walls, roof);

  // People who come in when the café sound is on.
  const people: { person: Person; from: number }[] = [];
  const invite = (person: Person, x: number, y: number, z: number, turn: number, from: number) => {
    person.group.position.set(x, y, z);
    person.group.rotation.y = turn;
    group.add(person.group);
    people.push({ person, from });
  };
  const barista = new Person({ skin: 0xc98f6b, hair: 0x3b302a, top: 0xfffdf9, bottom: 0x5f6e62, shoes: 0x3b302a, apron: 0x8fb39a });
  barista.pose = "serve";
  invite(barista, -6.5, floor, -8.1, 0, 0);
  const guest = new Person({ skin: 0xf2c9a8, hair: 0xb05a33, top: 0xb49bd0, bottom: 0x6b5a4e, shoes: 0xfffdf9 });
  guest.pose = "sit";
  invite(guest, -8.1, floor, -4.9, Math.PI / 2, 0.15);
  const friend = new Person({ skin: 0x8d5f43, hair: 0x2a2320, top: 0xf6e7b4, bottom: 0x3d6a86, shoes: 0xfffdf9 });
  friend.pose = "sit";
  invite(friend, -6.3, floor, -4.9, -Math.PI / 2, 0.5);

  const light = new THREE.PointLight(0xffd2a0, 0, 11, 1.2);
  light.position.set(-5, 2.8, -5.6);
  group.add(light);

  let cut = 0;
  let glow = 0;
  return {
    group,
    seat,
    /** Returns true while a wall or the roof is moving, so shadows can keep up. */
    update(dt: number, inside: boolean, buzz: number, night: number) {
      const before = cut;
      cut = ease(cut, inside ? 1 : 0, 6, dt);
      walls.scale.y = 1 - cut * 0.9;
      glass.visible = cut < 0.5;
      roof.position.y = cut * 2.5;
      lidMaterial.transparent = cut > 0;
      lidMaterial.opacity = 1 - cut;
      roof.visible = cut < 0.98;
      roof.castShadow = cut < 0.4;

      glow = ease(glow, buzz > 0 ? 1 : 0, 3, dt);
      glassMaterial.emissiveIntensity = glow * (0.25 + night * 0.6);
      light.intensity = (glow * 0.75 + (inside ? 0.25 : 0)) * (4 + night * 14);
      for (const { person, from } of people) {
        person.group.visible = buzz > from;
        if (person.group.visible) person.update(dt);
      }
      return cut !== before;
    },
  };
}
