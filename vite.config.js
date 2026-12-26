import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import glsl from "vite-plugin-glsl";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), glsl()],
  server: { host: true, port: 5173 },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Split vendor code so it caches independently of your own code
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@dimforge") || id.includes("rapier")) return "rapier";
          if (id.includes("/three/")) return "three";
          if (id.includes("@react-three") || id.includes("three-stdlib") || id.includes("troika")) return "r3f";
          if (id.includes("gsap")) return "gsap";
        },
      },
    },
  },
});
