import { defineConfig } from "vite";

export default defineConfig({
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) return "vendor";
          if (id.includes("/src/languages/en/") || id.includes("\\src\\languages\\en\\")) {
            if (id.includes("adapter.js")) return undefined;
            return "course-en";
          }
          if (id.includes("/src/languages/ja/") || id.includes("\\src\\languages\\ja\\")) {
            if (id.includes("adapter.js")) return undefined;
            return "course-ja";
          }
          if (id.includes("lofi-focus-mode") || id.includes("lofi-audio-engine")) {
            return "studio-lofi";
          }
          if (id.includes("data-month1") || id.includes("data-months23") || id.includes("beijing-data")) {
            return "curriculum-zh-data";
          }
        }
      }
    }
  }
});
