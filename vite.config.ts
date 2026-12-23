import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { metadataTags } from "./src/data/metadata";

export default defineConfig(({ mode }) => ({
  plugins: [react(), { name: "profile-metadata", transformIndexHtml: () => metadataTags() }],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    modulePreload: {
      // No preload hints for code that loads on demand. On a slow connection, browsers can warn that it was not used.
      resolveDependencies: (_file, dependencies, { hostType }) => (hostType === "html" ? dependencies : []),
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;

          // First, because "@tsparticles/react" also contains "react". Only the assistant's lazy chunk uses it.
          if (id.includes("@tsparticles")) {
            return "particles-vendor";
          }

          if (id.includes("react-router-dom") || id.includes("react-router")) {
            return "router-vendor";
          }

          if (id.includes("react-dom")) {
            return "react-dom-vendor";
          }

          if (id.includes("react") || id.includes("scheduler")) {
            return "react-vendor";
          }

          if (id.includes("framer-motion")) {
            return "motion-vendor";
          }

          return "vendor";
        },
      },
    },
  },
  base: mode === "production" ? "/RomiSinizkey-CV-Website-Personal-Portfolio/" : "/",
}));
