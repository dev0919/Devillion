"use client";

import { useEffect, useRef, useState } from "react";

export const METERS_PER_POINT = 40;

/** Keep the camera and depth readout on the same clock. Never rewind between rounds. */
export function useDiveMotion(target: number, animate: boolean) {
  const current = useRef(target);
  const [depth, setDepth] = useState(target);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const from = current.current;
    // Keep the reveal snappy like Krillion: the answer should land as a
    // satisfying beat, not hold the player for several seconds. The previous
    // calculation used metres directly and made a 25-point answer take 3.6s.
    const duration = Math.min(1250, 500 + (target - from) * 0.75);
    const start = performance.now();
    const finish = () => {
      cancelAnimationFrame(frame);
      current.current = target;
      setDepth(target);
    };
    const tick = (now: number) => {
      if (!animate || media.matches || target <= from) { finish(); return; }
      const progress = Math.min(1, (now - start) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      current.current = from + (target - from) * eased;
      setDepth(progress === 1 ? target : current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onPreference = () => { if (media.matches) finish(); };
    media.addEventListener("change", onPreference);
    return () => { cancelAnimationFrame(frame); media.removeEventListener("change", onPreference); };
  }, [target, animate]);
  return { depth: animate ? depth : target, descending: animate && depth < target };
}
