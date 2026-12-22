import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: resolve(projectRoot, "desktop", "offline"),
  base: "./",
  publicDir: false,
  resolve: {
    alias: { "@": resolve(projectRoot, "src") },
  },
  plugins: [react()],
  build: {
    outDir: resolve(projectRoot, "desktop", "build", "offline"),
    emptyOutDir: true,
  },
});
