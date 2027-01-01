import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const { version } = JSON.parse(readFileSync(here("../node_modules/.app/package.json"), "utf8"));

/** Builds the real interface of the app, over a pretend server. See scripts/build-demo.mjs. */
export default defineConfig({
  root: here("."),
  base: "/demo/",
  publicDir: false,
  define: { APP_VERSION: JSON.stringify(version) },
  resolve: { alias: { "@app": here("../node_modules/.app/src") } },
  build: { outDir: here("../public/demo"), emptyOutDir: true },
});
