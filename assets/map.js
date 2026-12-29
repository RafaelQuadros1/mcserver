// The same map the app draws for each server, seen from above.
const LIMITS = [0.3, 0.42, 0.47, 0.6, 0.72, 0.82, 2];

function hash(x, y, seed) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise(x, y, seed) {
  const smooth = (t) => t * t * (3 - 2 * t);
  const left = Math.floor(x);
  const top = Math.floor(y);
  const u = smooth(x - left);
  const v = smooth(y - top);
  const a = hash(left, top, seed);
  const b = hash(left + 1, top, seed);
  const c = hash(left, top + 1, seed);
  const d = hash(left + 1, top + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** The colors come from the CSS and follow data-sky on the body. */
function drawMap(svg, width, height, seed) {
  const paths = LIMITS.map(() => "");
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = noise(x / 13, y / 10, seed) * 0.68 + noise(x / 4, y / 4, seed + 7) * 0.32;
      paths[LIMITS.findIndex((limit) => value < limit)] += `M${x} ${y}h1v1h-1z`;
    }
  }
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.innerHTML = paths.map((d, i) => `<path d="${d}" style="fill:var(--t${i + 1})"/>`).join("");
}

const [heroMap, endMap] = document.querySelectorAll(".map");
drawMap(heroMap, 150, 84, 29);
drawMap(endMap, 150, 44, 12);

/** One pretend server for the whole page: the switch at the top and the panel share it. */
const server = {
  status: "stopped",
  labels: { stopped: "Desligado", starting: "Ligando…", running: "Ligado", stopping: "Salvando o mundo…" },
  set(status) {
    server.status = status;
    document.body.dataset.sky = { stopped: "off", running: "on" }[status] ?? "busy";
    document.dispatchEvent(new CustomEvent("server"));
  },
  start() {
    if (server.status !== "stopped") return;
    server.set("starting");
    setTimeout(() => server.set("running"), 2600);
  },
  stop() {
    if (server.status !== "running") return;
    server.set("stopping");
    setTimeout(() => server.set("stopped"), 1600);
  },
  toggle: () => (server.status === "running" ? server.stop() : server.start()),
};

/** A switch stays focusable while it waits, so the keyboard does not lose its place. */
function bindPower(button) {
  const show = () => {
    const waiting = server.status === "starting" || server.status === "stopping";
    button.textContent = waiting ? "Aguarde" : server.status === "running" ? "Desligar" : "Ligar";
    button.setAttribute("aria-disabled", waiting);
  };
  button.addEventListener("click", server.toggle);
  document.addEventListener("server", show);
  show();
}

bindPower(document.querySelector(".power"));
const label = document.querySelector(".switch [role=status]");
document.addEventListener("server", () => (label.textContent = server.labels[server.status]));
