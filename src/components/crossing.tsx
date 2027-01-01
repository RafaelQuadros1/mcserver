import { noise } from "@/lib/noise";

/** A piece of land in the sea, drawn tile by tile. Its colors follow the sky, like the map. */
function land(width: number, height: number, seed: number) {
  const paths = ["", "", ""];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot((x + 0.5 - width / 2) / (width / 2), (y + 0.5 - height / 2) / (height / 2));
      const depth = 1 - distance + (noise(x / 3, y / 3, seed) - 0.5) * 0.6;
      if (depth > 0.04) paths[depth < 0.22 ? 0 : noise(x / 4, y / 4, seed + 3) > 0.55 ? 2 : 1] += `M${x} ${y}h1v1h-1z`;
    }
  }
  return paths;
}

function Player({ x, y, shirt, className }: { x: number; y: number; shirt: string; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className={className}>
      <path fill="#5a3a24" d="M0 0h3v1h-3z" />
      <path fill="#d9b48b" d="M0 1h3v2h-3z" />
      <path fill="#23282e" d="M0 2h1v-1h-1zM2 1h1v1h-1z" />
      <path fill={shirt} d="M0 3h3v3h-3z" />
      <path fill="#23282e" d="M0 6h1v1h-1zM2 6h1v1h-1z" />
    </g>
  );
}

function Island({ width, seed, children }: { width: number; seed: number; children?: React.ReactNode }) {
  return (
    <svg className="island" viewBox={`0 0 ${width} 22`} style={{ width: `calc(${width} * var(--block))` }} shapeRendering="crispEdges" aria-hidden="true">
      {land(width, 22, seed).map((d, index) => <path key={index} d={d} style={{ fill: `var(--t${index + 3})` }} />)}
      {children}
    </svg>
  );
}

/** The way over the water: only marked while the server is off, laid plank by plank when it is on. */
function Bridge({ planks }: { planks: number }) {
  return (
    <div className="bridge" aria-hidden="true">
      {Array.from({ length: planks }, (_, index) => <span key={index} style={{ transitionDelay: `${index * 70}ms` }} />)}
    </div>
  );
}

/** How a friend far away reaches your land: straight with MC Friend, or through playit.gg. */
export function Crossing({ through }: { through: "invite" | "playit" }) {
  const invite = through === "invite";
  return (
    <div className="crossing">
      <figure data-reveal="left">
        {invite ? (
          <Island width={28} seed={5}>
            {/* The computer where MC Friend is. */}
            <path fill="#23282e" d="M7 8h7v5h-7zM10 13h1v1h-1zM8 14h5v1h-5z" />
            <path fill="#3f86b5" d="M8 9h5v3h-5z" />
            <path fill="#6fa04a" d="M8 11h3v1h-3zM9 10h1v1h-1z" />
            <Player x={16.5} y={8} shirt="#2b4fa8" />
          </Island>
        ) : (
          <Island width={24} seed={5}>
            <Player x={10.5} y={6} shirt="#2b4fa8" />
          </Island>
        )}
        <figcaption>{invite ? "Seu amigo, com o MC Friend" : "Seu amigo"}</figcaption>
      </figure>
      {!invite && (
        <>
          <Bridge planks={9} />
          <figure data-reveal="left">
            <Island width={18} seed={8}>
              <path fill="#eef2f4" d="M8 7h2v7h-2z" />
              <path fill="#a3211a" d="M8 7h2v2h-2zM8 11h2v1h-2z" />
            </Island>
            <figcaption>playit.gg</figcaption>
          </figure>
        </>
      )}
      <Bridge planks={invite ? 18 : 9} />
      <figure data-reveal="right">
        <Island width={36} seed={14}>
          {/* The house where your computer is. */}
          <path fill="#a3211a" d="M10 5h8v1h1v1h1v1h-12v-1h1v-1h1z" />
          <path fill="#d9c58b" d="M9 8h10v7h-10z" />
          <path fill="#8a5a34" d="M13 11h2v4h-2z" />
          <path fill="#2c5f8a" d="M10 10h2v2h-2zM16 10h2v2h-2z" />
          <Player x={22} y={8} shirt="#1f6f5f" />
          <Player x={26.5} y={9} shirt="#2b4fa8" className="arrives" />
        </Island>
        <figcaption>Seu servidor</figcaption>
      </figure>
    </div>
  );
}
