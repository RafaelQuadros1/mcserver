import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The link previews in index.html need the full address. Vercel gives the domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
process.env.VITE_SITE_URL ??= domain ? `https://${domain}` : "http://localhost:4173";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The panel in demo/ has its own build.
  optimizeDeps: { entries: "index.html" },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
