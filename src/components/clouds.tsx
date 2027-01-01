import { useEffect, useRef, useState } from "react";
import { noise } from "@/lib/noise";

const TILE = 12;
const WAIT = 250;
const DURATION = 2000;
const SHADES = [
  [255, 255, 255],
  [241, 246, 250],
  [226, 235, 242],
  [207, 220, 231],
];

/** Draws the clouds with a hole that grows from the middle. Progress goes from 0, all covered, to 1, all clear. */
function draw(context: CanvasRenderingContext2D, progress: number) {
  const { width, height } = context.canvas;
  const image = context.createImageData(width, height);
  const spread = 1 + progress * 0.6;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - width / 2;
      const dy = y - height / 2;
      // The clouds move out with the hole instead of only fading where they are.
      const u = dx / spread + 500;
      const v = dy / spread + 500;
      const puff = noise(u / 15, v / 9, 5) * 0.65 + noise(u / 5, v / 4, 9) * 0.35;
      const distance = Math.hypot(dx / width, dy / height) / Math.SQRT1_2;
      const depth = distance + puff * 0.55 - progress * 1.6;
      if (depth <= 0) continue;
      const shade = SHADES[Math.min(3, Math.floor((1 - puff) * 5))] ?? SHADES[3];
      image.data.set([...shade, depth < 0.07 ? 150 : 255], (y * width + x) * 4);
    }
  }
  context.putImageData(image, 0, 0);
}

/** The opening: the page starts behind the clouds and they part from the middle to the edges. */
export function Clouds() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context || matchMedia("(prefers-reduced-motion: reduce)").matches) return setGone(true);
    element.width = Math.ceil(innerWidth / TILE);
    element.height = Math.ceil(innerHeight / TILE);
    draw(context, 0);
    element.classList.add("open");

    let frame = 0;
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now + WAIT;
      const time = Math.min(1, Math.max(0, (now - began) / DURATION));
      if (time === 1) return setGone(true);
      draw(context, time * time * (3 - 2 * time));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return gone ? null : <canvas ref={canvas} className="clouds" aria-hidden="true" />;
}
