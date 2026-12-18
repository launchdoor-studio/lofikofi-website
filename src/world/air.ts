import * as THREE from "three";

/** Shared by everything the wind moves. `wind` runs from 0 (still) to 1 (gusty). */
export const air = { time: { value: 0 }, wind: { value: 0 } };
/** Which way the wind blows across the island, in x and z. */
export const WIND_WAY = new THREE.Vector2(0.87, 0.5);

/**
 * Bends a material's boxes with the wind, more the higher they reach, so a tree's top
 * sways and its roots stay put. Shadows keep the still shape, which is cheaper and
 * hard to notice.
 */
export function sways<T extends THREE.Material>(material: T) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.airTime = air.time;
    shader.uniforms.airWind = air.wind;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float airTime, airWind;")
      .replace(
        "#include <project_vertex>",
        /* glsl */ `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        float lift = max(mvPosition.y, 0.0);
        float gust = sin(airTime * (1.2 + airWind * 1.6) + mvPosition.x * 0.35 + mvPosition.z * 0.25);
        float bend = lift * lift * (0.003 + airWind * 0.022) * (0.55 + 0.45 * gust);
        mvPosition.xz += vec2(${WIND_WAY.x.toFixed(2)}, ${WIND_WAY.y.toFixed(2)}) * bend;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        `,
      );
  };
  return material;
}
