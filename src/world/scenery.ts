import * as THREE from "three";
import { Boxes, UNIT, ease, matte, seeded } from "./boxes";
import { FOREST, PINES, RECORD, STREAM } from "./layout";

/** Water on the stream bed, and the waterfall off the island's edge. It flows while the stream plays. */
function createStream() {
  const uniforms = {
    flow: { value: 0 },
    night: { value: 0 },
    fall: { value: 0 },
  };
  // Each cell gets its position and the way the water leaves it.
  const cells = new Float32Array(STREAM.length * 4);
  STREAM.forEach(([x, z], i) => {
    const [nx, nz] = STREAM[Math.min(i + 1, STREAM.length - 1)];
    const way = i === STREAM.length - 1 ? [0, 1] : [Math.sign(nx - x), Math.sign(nz - z)];
    cells.set([x, z, way[0], way[1]], i * 4);
  });
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = UNIT.index;
  geometry.setAttribute("position", UNIT.attributes.position);
  geometry.setAttribute("cell", new THREE.InstancedBufferAttribute(cells, 4));
  geometry.instanceCount = STREAM.length;
  const water = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: /* glsl */ `
        attribute vec4 cell;
        varying vec2 at;
        varying vec2 way;
        void main() {
          vec3 p = position * vec3(1.0, 0.04, 1.0) + vec3(cell.x, -0.12, cell.y);
          at = p.xz;
          way = cell.zw;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float flow, night;
        varying vec2 at;
        varying vec2 way;
        void main() {
          float along = dot(at, way);
          float across = dot(at, vec2(-way.y, way.x));
          // Light ripples that slide downstream, broken up so they don't look like stripes.
          float ripple = sin(along * 5.0 - flow * 4.0 + sin(across * 3.0 + along) * 1.5);
          float shine = smoothstep(0.75, 0.98, ripple);
          vec3 day = vec3(0.50, 0.73, 0.80);
          vec3 dark = vec3(0.20, 0.30, 0.44);
          vec3 colour = mix(day, dark, night) + shine * mix(0.35, 0.2, night);
          gl_FragColor = vec4(colour, 0.9);
        }
      `,
    }),
  );
  water.frustumCulled = false;

  const [ex, ez] = STREAM[STREAM.length - 1];
  const fall = new THREE.Mesh(
    UNIT,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 at;
        void main() {
          at = position.xy + 0.5;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float flow, night, fall;
        varying vec2 at;
        void main() {
          float streak = sin(at.x * 23.0 + sin(at.x * 7.0) * 2.0) * 0.5 + 0.5;
          float rush = fract(at.y * 2.5 + flow * 1.3 + streak * 0.4);
          vec3 colour = mix(vec3(0.62, 0.82, 0.88), vec3(0.32, 0.42, 0.56), night) + smoothstep(0.6, 1.0, rush) * 0.25;
          // Thins out as it falls, and fades in and out with the sound.
          gl_FragColor = vec4(colour, fall * pow(at.y, 0.7) * (0.55 + streak * 0.35));
        }
      `,
    }),
  );
  fall.scale.set(0.8, 4.5, 0.05);
  fall.position.set(ex, -0.15 - 4.5 / 2, ez + 0.53);
  fall.frustumCulled = false;

  // Pebbles along the banks.
  const random = seeded(41);
  const stones = new Boxes();
  for (const [x, z] of STREAM) {
    if (random() < 0.6) stones.add(x + (random() - 0.5) * 0.7, -0.27, z + (random() - 0.5) * 0.7, 0.22, 0.12, 0.18, 0x9c948c);
  }
  const group = new THREE.Group();
  group.add(water, fall, stones.build(matte(), false));

  let running = 0;
  return {
    group,
    update(dt: number, on: number, night: number) {
      running = ease(running, on > 0 ? 1 : 0, 1.5, dt);
      uniforms.flow.value += dt * running;
      uniforms.night.value = night;
      uniforms.fall.value = running;
      fall.visible = running > 0.01;
    },
  };
}

/** Birds circling over the pines and leaves drifting down, while the forest plays. */
function createForestLife() {
  const group = new THREE.Group();
  const birds = [0, 1, 2].map((i) => {
    const bird = new THREE.Group();
    const wings = [-1, 1].map((side) => {
      const wing = new THREE.Group();
      wing.add(new Boxes().add(side * 0.22, 0, 0, 0.36, 0.03, 0.16, 0x47423c).build(matte(), false));
      bird.add(wing);
      return wing;
    });
    bird.add(new Boxes().add(0, -0.05, 0, 0.12, 0.1, 0.3, 0x5f5a52).build(matte(), false));
    group.add(bird);
    return { bird, wings, radius: 2.2 + i * 0.9, height: 5.6 + i * 0.7, speed: 0.55 - i * 0.08, phase: i * 2.1 };
  });

  const LEAVES = 24;
  const random = seeded(17);
  const leafData = new Float32Array(LEAVES * 4);
  for (let i = 0; i < LEAVES; i++) {
    const [x, z, size] = PINES[i % PINES.length];
    leafData.set([x + (random() - 0.5) * 2 * size, z + (random() - 0.5) * 2 * size, random(), 1.6 + random() * 1.8], i * 4);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = UNIT.index;
  geometry.setAttribute("position", UNIT.attributes.position);
  geometry.setAttribute("leaf", new THREE.InstancedBufferAttribute(leafData, 4));
  geometry.instanceCount = LEAVES;
  const uniforms = { time: { value: 0 }, amount: { value: 0 } };
  const leaves = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float time, amount;
        attribute vec4 leaf;
        varying float alpha;
        void main() {
          float t = fract(time * 0.12 + leaf.z);
          float y = leaf.w * (1.0 - t);
          vec3 p = position * vec3(0.12, 0.02, 0.09) * step(leaf.z, amount);
          float spin = time * 2.0 + leaf.z * 9.0;
          p.xz = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p.xz;
          p += vec3(leaf.x + sin(t * 9.0 + leaf.z * 6.0) * 0.35, y, leaf.y + cos(t * 7.0) * 0.2);
          alpha = smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.85, t);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float alpha;
        void main() {
          gl_FragColor = vec4(0.83, 0.62, 0.32, alpha);
        }
      `,
    }),
  );
  leaves.frustumCulled = false;
  group.add(leaves);

  return {
    group,
    update(time: number, on: number) {
      group.visible = on > 0;
      if (!group.visible) return;
      uniforms.time.value = time;
      uniforms.amount.value = 0.4 + on * 0.6;
      for (const { bird, wings, radius, height, speed, phase } of birds) {
        const a = time * speed + phase;
        bird.position.set(FOREST.x + Math.cos(a) * radius, height + Math.sin(a * 2) * 0.3, FOREST.z + Math.sin(a) * radius);
        bird.rotation.y = -a;
        const flap = Math.sin(time * 9 + phase) * 0.6;
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      }
    },
  };
}

/** A turntable on a little cabinet. The record spins and notes rise while music plays. */
function createRecordPlayer() {
  const group = new THREE.Group();
  group.position.set(RECORD.x, 0.08, RECORD.z);
  group.rotation.y = -Math.PI / 4;
  group.add(
    new Boxes()
      .add(0, 0, 0, 0.9, 0.62, 0.62, 0xc49a6c)
      .add(0, 0.05, 0.315, 0.78, 0.5, 0.02, 0x94704f)
      .add(0, 0.62, 0, 0.84, 0.1, 0.58, 0xfbf7f1)
      .add(0.3, 0.72, -0.18, 0.05, 0.12, 0.05, 0x8f8880)
      .build(),
  );
  const disc = new THREE.Group();
  disc.position.set(-0.08, 0.73, 0);
  disc.add(
    new Boxes()
      .add(0, 0, 0, 0.5, 0.025, 0.5, 0x2f2a25)
      .add(0, 0.005, 0, 0.18, 0.025, 0.18, 0xe8946b)
      .add(0.12, 0.008, 0.02, 0.06, 0.025, 0.04, 0xfbf7f1)
      .build(matte(), false),
  );
  const arm = new THREE.Group();
  arm.position.set(0.3, 0.83, -0.18);
  arm.add(new Boxes().add(-0.14, 0, 0.12, 0.04, 0.03, 0.36, 0xdfe5e6).build(matte(), false));
  group.add(disc, arm);

  // Notes: a head and a stem, drifting up and fading.
  const noteMaterial = new THREE.MeshBasicMaterial({ color: 0x3b302a, transparent: true });
  const notes = [0, 1, 2].map((i) => {
    const note = new Boxes()
      .add(0, 0, 0, 0.14, 0.1, 0.04, 0xffffff)
      .add(0.06, 0.05, 0, 0.03, 0.26, 0.03, 0xffffff)
      .add(0.1, 0.27, 0, 0.1, 0.04, 0.03, 0xffffff)
      .build(noteMaterial, false);
    group.add(note);
    return { note, phase: i / 3 };
  });

  let speed = 0;
  return {
    group,
    update(dt: number, time: number, playing: boolean, night: number) {
      speed = ease(speed, playing ? 1 : 0, 3, dt);
      disc.rotation.y -= dt * speed * 3.5;
      arm.rotation.y = ease(arm.rotation.y, playing ? -0.45 : 0, 4, dt);
      noteMaterial.color.setHex(night > 0.5 ? 0xf6e7b4 : 0x3b302a);
      for (const { note, phase } of notes) {
        const t = (time * 0.4 + phase) % 1;
        note.visible = speed > 0.3;
        note.position.set(-0.1 + Math.sin(t * 6 + phase * 9) * 0.15, 1 + t * 1.3, 0);
        note.scale.setScalar(0.8 + t * 0.5);
      }
      noteMaterial.opacity = speed * 0.85;
    },
    /** True while the record is still turning, so frames keep coming. */
    get turning() {
      return speed > 0.01;
    },
  };
}

// These shaders give colours as they should look on screen, so they skip three's
// conversion from linear light, which would wash them out.

export function createScenery() {
  const stream = createStream();
  const forest = createForestLife();
  const record = createRecordPlayer();
  const group = new THREE.Group();
  group.add(stream.group, forest.group, record.group);
  return {
    group,
    get turning() {
      return record.turning;
    },
    update(dt: number, time: number, levels: { stream: number; forest: number; music: boolean }, night: number) {
      stream.update(dt, levels.stream, night);
      forest.update(time, levels.forest);
      record.update(dt, time, levels.music, night);
    },
  };
}
