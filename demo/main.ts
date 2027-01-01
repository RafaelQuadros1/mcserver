// The interface here is the one of the app itself. Only what is behind it,
// which in the app is written in Rust, is made up in this folder.
import "@app/styles.css";
import "./page.css";
import { connectPage } from "./page";
import { startBackend } from "./backend";

// The page around is always light. Whoever changes the theme in the app's settings keeps the choice.
if (localStorage.getItem("theme") === null) localStorage.setItem("theme", "light");
if (innerWidth < 760) localStorage.setItem("rail-folded", "true");

// The app focuses its title when it opens, which would scroll the page down to here.
let used = false;
for (const event of ["pointerdown", "keydown"]) addEventListener(event, () => (used = true), { capture: true, once: true });
const focus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (options) {
  if (used) focus.call(this, { ...options, preventScroll: true });
};

const backend = startBackend();
const { mountApp } = await import("@app/views/app-view");
const { startTheme } = await import("@app/views/theme");
startTheme();
mountApp(document.querySelector<HTMLElement>("#app")!);
connectPage(backend);
