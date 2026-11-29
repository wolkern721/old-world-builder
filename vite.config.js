import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/old-world-builder/",
  plugins: [react()],
  build: {
    outDir: "build",
    sourcemap: true,
  },
});
