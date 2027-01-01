// Writes the page's text into dist/index.html, so search engines and people
// without JavaScript get the content and not an empty page.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const FILE = "dist/index.html";
const EMPTY = '<div id="root"></div>';

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
try {
  const { render } = await vite.ssrLoadModule("/src/prerender.tsx");
  const html = await readFile(FILE, "utf8");
  if (!html.includes(EMPTY)) throw new Error(`${FILE} has no empty root to fill`);
  await writeFile(FILE, html.replace(EMPTY, () => `<div id="root">${render()}</div>`));
} finally {
  await vite.close();
}
