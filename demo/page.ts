import type { Backend } from "./backend";

/** The switch at the top of the page turns on the same server that is in this panel. */
export function connectPage(backend: Backend): void {
  if (parent === window) return;
  const tell = () => parent.postMessage({ from: "demo", status: backend.status() }, location.origin);
  addEventListener("message", ({ origin, source, data }) => {
    if (origin !== location.origin || source !== parent) return;
    if (data?.to === "demo" && data.power === "on") backend.start();
    if (data?.to === "demo" && data.power === "off") backend.stop();
  });
  backend.onChange(tell);
  tell();
}
