import { rmSync } from "node:fs";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite-plus";

// Keycloak serves the account console from archscape/account/resources and finds the
// entry through .vite/manifest.json (key "src/main.tsx"), so the build writes there.
const OUT_DIR = join(import.meta.dirname, "../archscape/account/resources");

// Remove the previous build's hashed files, but keep everything else in resources/.
const cleanPreviousBuild = (): Plugin => ({
  name: "archscape:clean-previous-build",
  apply: "build",
  buildStart() {
    for (const dir of ["assets", ".vite"]) {
      rmSync(join(OUT_DIR, dir), { recursive: true, force: true });
    }
  },
});

export default defineConfig({
  root: import.meta.dirname,
  // Chunks load each other relative to their own URL (Keycloak's resourceUrl).
  base: "",
  plugins: [react(), tailwindcss(), cleanPreviousBuild()],
  resolve: { alias: { "@": join(import.meta.dirname, "src") } },
  build: {
    outDir: OUT_DIR,
    emptyOutDir: false,
    manifest: true,
    target: "es2022",
    rolldownOptions: {
      input: "src/main.tsx",
    },
  },
});
