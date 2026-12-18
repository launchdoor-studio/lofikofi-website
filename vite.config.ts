import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// The island on the website is the app's own: src/world is a copy of its scene code (see src/world/README.md).
const world = fileURLToPath(new URL("./src/world", import.meta.url));

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: { "@world": world },
    // One copy of three.js, shared by the site and the app's scene code.
    dedupe: ["three"]
  },
  server: {
    port: 5180,
    strictPort: true
  },
  build: { target: "es2022", chunkSizeWarningLimit: 900 },
  clearScreen: false,
  // Keep deploys intentionally small. Marketing-ready media is curated into
  // this app's public directory instead of copying the full product asset bank.
  publicDir: "public"
});
