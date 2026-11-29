import type { CSSProperties, ReactNode } from "react";
import { TechIcon } from "@/components/tech-icon";
import { DEPTH_ZONES } from "@/lib/depth-zones";

export function GameWorld({ phase, depth = 0, children }: { phase: "intro" | "playing" | "reveal" | "finished"; depth?: number; children: ReactNode }) {
  return (
    <div className={`game-stage game-stage--${phase}${depth > 0 ? " game-stage--submerged" : ""}`} style={{ "--dive-depth": Math.min(1, depth / 7000), "--camera-y": `${-depth * 0.9}px` } as CSSProperties}>
      <div className="game-environment" aria-hidden="true">
        <div className="game-light" />
        <div className="game-waterline" />
        <svg className="game-boat" viewBox="0 0 80 48" shapeRendering="crispEdges">
          <path fill="#071326" d="M12 2h56v34H45v6h15v5H20v-5h15v-6H12z" />
          <path fill="#173b50" d="M17 7h46v24H17z" />
          <path fill="#4de3ff" d="M23 12h4v4h4v4h-4v4h-4v-4h4v-4h-4zm14 10h12v3H37z" />
          <path fill="#ff659c" d="M57 32h5v3h-5z" />
        </svg>
        {phase === "intro" ? <div className="game-plankton" /> : <div className="game-depth-world">
          {DEPTH_ZONES.map((zone, index) => (
            <div className="game-depth-zone" key={zone.name} style={{ top: zone.depth * 0.9, height: ((DEPTH_ZONES[index + 1]?.depth ?? 8000) - zone.depth) * 0.9, "--zone-color": zone.color } as CSSProperties}>
              <TechIcon level={index} className="game-zone-creature" />
            </div>
          ))}
          {Array.from({ length: 41 }, (_, index) => <div key={index} className="game-world-tick" style={{ top: index * 180 }}><span>{index * 200}m</span></div>)}
        </div>}
        {phase === "intro" ? <div className="game-diver">&lt;/&gt;</div> : null}
        {phase === "intro" ? <>
        <div className="game-tech-icon game-tech-icon--terminal"><TechIcon level={1} /><span>HELLO, WORLD</span></div>
        <div className="game-tech-icon game-tech-icon--chip"><TechIcon level={4} /><span>0xDEEP</span></div>
        <div className="game-tech-icon game-tech-icon--cursor"><TechIcon level={2} /><span>64 KiB</span></div>
        <div className="game-tech-icon game-tech-icon--brackets"><TechIcon level={3} /><span>sudo dive</span></div>
        </> : null}
        <div className="game-depth-lines" />
        <div className="game-deep-water" />
      </div>
      {children}
    </div>
  );
}
