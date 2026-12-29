// The same map the app draws for each server, seen from above.
const LIMITS = [0.3, 0.42, 0.47, 0.6, 0.72, 0.82, 2];
const WIDTH = 150;
const HEIGHT = 44;
const SEED = 29;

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

const paths = LIMITS.map(() => "");
for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {
    const value = noise(x / 13, y / 10, SEED) * 0.68 + noise(x / 4, y / 4, SEED + 7) * 0.32;
    paths[LIMITS.findIndex((limit) => value < limit)] += `M${x} ${y}h1v1h-1z`;
  }
}
const map = document.querySelector(".map");
map.setAttribute("viewBox", `0 0 ${WIDTH} ${HEIGHT}`);
map.setAttribute("preserveAspectRatio", "xMidYMid slice");
map.setAttribute("shape-rendering", "crispEdges");
map.innerHTML = paths.map((d, i) => `<path d="${d}" style="fill:var(--t${i + 1})"/>`).join("");

const power = document.querySelector(".power");
const label = document.querySelector(".server span");

function show(sky, status, action) {
  document.body.dataset.sky = sky;
  label.textContent = status;
  power.textContent = action;
  power.disabled = sky === "busy";
}

power.addEventListener("click", () => {
  const on = document.body.dataset.sky === "on";
  show("busy", on ? "Salvando o mundo…" : "Ligando…", on ? "Desligar" : "Ligar");
  setTimeout(() => {
    if (on) show("off", "Desligado", "Ligar");
    else show("on", "Ligado", "Desligar");
    power.focus();
  }, 1600);
});
