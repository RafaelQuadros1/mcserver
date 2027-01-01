import { useEffect, useState } from "react";
import { noise } from "@/lib/noise";

const LIMITS = [0.3, 0.42, 0.47, 0.6, 0.72, 0.82, 2];
const RINGS = 16;

/** The tiles of each ring around the origin, one path for each color. */
function draw(width: number, height: number, seed: number, origin?: [number, number]) {
  const rings = Array.from({ length: origin ? RINGS : 1 }, () => LIMITS.map(() => ""));
  const [cx, cy] = origin ? [origin[0] * width, origin[1] * height] : [0, 0];
  const reach = origin ? Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy)) : 1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = noise(x / 13, y / 10, seed) * 0.68 + noise(x / 4, y / 4, seed + 7) * 0.32;
      const ring = origin ? Math.min(RINGS - 1, Math.floor((Math.hypot(x - cx, y - cy) / reach) * RINGS)) : 0;
      rings[ring]![LIMITS.findIndex((limit) => value < limit)] += `M${x} ${y}h1v1h-1z`;
    }
  }
  return rings;
}

type Props = {
  width: number;
  height: number;
  seed: number;
  /** Where a change of sky starts from, as fractions of the map. Without it the whole map changes at once. */
  origin?: [number, number];
  className?: string;
};

/** The same map the app draws for each server, seen from above. The colors follow data-sky. */
export function LandMap({ width, height, seed, origin, className = "" }: Props) {
  const [rings, setRings] = useState<string[][]>([]);
  const [ox, oy] = origin ?? [];
  // Drawn in the browser: written into the page, the tiles would be most of its weight.
  useEffect(() => setRings(draw(width, height, seed, ox === undefined ? undefined : [ox, oy!])), [width, height, seed, ox, oy]);
  return (
    <svg className={`map ${className}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      {rings.map((paths, ring) =>
        paths.map((d, index) => d && <path key={`${ring}-${index}`} d={d} style={{ fill: `var(--t${index + 1})`, transitionDelay: `${ring * 70}ms` }} />),
      )}
    </svg>
  );
}
