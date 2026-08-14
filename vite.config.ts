import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
export default defineConfig({
  plugins: [svelte()],
  server: {
    port: 5180,
    strictPort: true
  },
  clearScreen: false,
  // Keep deploys intentionally small. Marketing-ready media is curated into
  // this app's public directory instead of copying the full product asset bank.
  publicDir: "public"
});
