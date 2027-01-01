import { useEffect, useRef, useState } from "react";
import { noise } from "@/lib/noise";

/** The edge repeats every so many tiles, which is how far each layer drifts before it starts over. */
const PERIOD = 48;
/** Enough tiles for a wide screen plus one repeat. */
const COLUMNS = PERIOD * 9;
/** From the back to the front: the farther, the taller and the paler. */
const LAYERS = [
  { rise: 2, opacity: 0.3 },
  { rise: 1, opacity: 0.55 },
  { rise: 0, opacity: 1 },
];

function edge(seed: number, rise: number, grain: number) {
  let d = "M0 6";
  for (let x = 0; x < COLUMNS; x++) {
    const at = x % PERIOD;
    // Two readings blended, so the end of a repeat meets the start of the next.
    const value = (noise(at / grain, 0, seed) * (PERIOD - at) + noise((at - PERIOD) / grain, 0, seed) * at) / PERIOD;
    d += `V${5 - rise - Math.min(2, Math.floor(value * 3.6))}h1`;
  }
  return `${d}V6z`;
}

/** The cloudy edge of the land: steps of whole tiles, in the color of the ground they belong to. */
type Props = {
  seed: number;
  /** How many tiles a step tends to last: small is choppy, large is calm. */
  grain?: number;
  /** Drifts the other way. */
  reverse?: boolean;
  className?: string;
};

export function Coast({ seed, grain = 5, reverse = false, className = "" }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  // It only drifts while it can be seen.
  useEffect(() => {
    if (!element.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => setSeen(entries.at(-1)!.isIntersecting));
    observer.observe(element.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={element} className={`coast ${className}`} data-drift={seen || undefined} data-reverse={reverse || undefined} aria-hidden="true">
      {LAYERS.map(({ rise, opacity }) => (
        <svg key={rise} viewBox={`0 0 ${COLUMNS} 6`} shapeRendering="crispEdges" opacity={opacity}>
          <path fill="currentColor" d={edge(seed + rise * 13, rise, grain)} />
        </svg>
      ))}
    </div>
  );
}
