import { useEffect, useState } from "react";
import { noise } from "@/lib/noise";

const LIMITS = [0.3, 0.42, 0.47, 0.6, 0.72, 0.82, 2];

function draw(width: number, height: number, seed: number) {
  const paths = LIMITS.map(() => "");
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = noise(x / 13, y / 10, seed) * 0.68 + noise(x / 4, y / 4, seed + 7) * 0.32;
      paths[LIMITS.findIndex((limit) => value < limit)] += `M${x} ${y}h1v1h-1z`;
    }
  }
  return paths;
}

/** The same map the app draws for each server, seen from above. The colors follow data-sky. */
export function LandMap({ width, height, seed, className = "" }: { width: number; height: number; seed: number; className?: string }) {
  const [paths, setPaths] = useState<string[]>([]);
  // Drawn in the browser: written into the page, the tiles would be most of its weight.
  useEffect(() => setPaths(draw(width, height, seed)), [width, height, seed]);
  return (
    <svg className={`map ${className}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      {paths.map((d, index) => (
        <path key={index} d={d} style={{ fill: `var(--t${index + 1})` }} />
      ))}
    </svg>
  );
}
