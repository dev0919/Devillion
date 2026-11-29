/** Original pixel glyphs: signal, terminal, stack, key, chip, singularity. */
export function TechIcon({ level, className = "" }: { level: number; className?: string }) {
  const paths = [
    "M2 10h3V7h3v9h3V4h3v8h3v-2h5v3h-7V7h-1v12H9v-9H8v3H2z",
    "M2 3h20v18H2zm3 3v12h14V6zm2 2h2v2h2v2H9v2H7v-2h2v-2H7zm6 6h4v2h-4z",
    "M3 3h18v4H3zm2 6h16v4H5zm2 6h14v4H7zm-4 0h2v4H3z",
    "M3 3h9v9H9v3h5v3h4v3h4v-6h-3v-3h-4V9h-3V3zm3 3v3h3V6z",
    "M6 4h3V1h2v3h2V1h2v3h3v3h4v2h-4v2h4v2h-4v2h4v2h-4v3h-3v3h-2v-3h-2v3H9v-3H6v-3H2v-2h4v-2H2v-2h4V9H2V7h4zm3 3v10h6V7zm2 2h2v6h-2z",
    "M10 1h4v5h3v3h5v6h-5v3h-3v5h-4v-5H7v-3H2V9h5V6h3zm0 8v6h4V9z",
  ];
  return <svg className={`tech-icon ${className}`} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true"><path d={paths[Math.max(0, Math.min(5, level))]} /></svg>;
}
