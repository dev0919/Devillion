import type { CSSProperties, ReactNode } from "react";
import { TIERS } from "@/lib/game-shared";
import { DEPTH_ZONES } from "@/lib/depth-zones";
import { METERS_PER_POINT } from "./use-dive-motion";
import { TechIcon } from "./tech-icon";

const PX_PER_METER = 1.4;
const meters = (depth: number) => Math.round(depth).toLocaleString("en-US") + "m";

type WorldProps = {
  phase: "intro" | "playing" | "reveal" | "finished";
  depth?: number;
  descent?: { start: number; answer: string };
  children: ReactNode;
};

export function GameWorld({ phase, depth = 0, descent, children }: WorldProps) {
  const showDepth = phase === "playing" || phase === "reveal";
  const distance = descent ? Math.max(0, depth - descent.start) : 0;
  const level = TIERS.findLast((tier) => tier.points * METERS_PER_POINT <= distance) ?? TIERS[0];
  return (
    <div className={`game-stage game-stage--${phase}`} data-moving={Boolean(descent)} style={{
      "--dive-depth": Math.min(1, Math.sqrt(depth / 3000)),
      "--camera-y": `${-depth * PX_PER_METER}px`,
    } as CSSProperties}>
      <div className="game-environment" aria-hidden="true">
        <div className="game-bubbles">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{
              left: `${i % 2 ? 97 - i * 1.7 : 3 + i * 1.7}%`,
              width: 5 + (i * 7) % 13,
              animationDelay: `-${i * 3.4}s`,
              animationDuration: `${12 + i % 7}s`,
            }} />
          ))}
        </div>
        {showDepth && <div className="game-ruler">
          <div className="game-depth-world">
            {Array.from({ length: 71 }, (_, index) =>
              <div key={index} className="game-world-tick" style={{ top: index * 100 * PX_PER_METER }}>
                <span>{meters(index * 100)}</span>
              </div>)}
            {DEPTH_ZONES.map((zone) => <span key={zone.name} className="game-depth-zone"
              style={{ top: zone.depth * PX_PER_METER, color: zone.color }}>{zone.name}</span>)}
          </div>
          <strong className="game-position">{meters(depth)}</strong>
        </div>}
        {descent && <>
          <div className="game-answer-scale">
            <div className="game-answer-scale-track" style={{ transform: `translateY(${-distance * PX_PER_METER}px)` }}>
              {TIERS.map((tier) => <div key={tier.id} className="game-answer-scale-level" style={{
                top: tier.points * METERS_PER_POINT * PX_PER_METER, color: tier.id ? tier.color : "#c2dbff",
              }}>
                <TechIcon level={tier.id} /><span>{tier.name}</span><b>+{tier.points}</b>
              </div>)}
            </div>
          </div>
          <div className="game-descending-answer">
            <div className="game-sub" />
            <p>“{descent.answer}”</p>
            <span style={{ color: level.id ? level.color : "white" }}>↓ {meters(distance)} this round</span>
          </div>
        </>}
      </div>
      {children}
    </div>
  );
}
