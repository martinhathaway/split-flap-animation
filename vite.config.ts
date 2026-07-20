import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// GitHub Pages serves project sites under /<repo>/
const base =
  process.env.GITHUB_ACTIONS === "true" ? "/split-flap-animation/" : "/";

export default defineConfig({
  root: "demo",
  base,
  resolve: {
    alias: {
      "split-flap-animation/styles.css": path.resolve(
        rootDir,
        "src/styles.css",
      ),
      "split-flap-animation": path.resolve(rootDir, "src/index.ts"),
    },
  },
  server: {
    open: true,
  },
  build: {
    outDir: path.resolve(rootDir, "demo-dist"),
    emptyOutDir: true,
  },
});
