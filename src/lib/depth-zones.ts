export const DEPTH_ZONES = [
  { depth: 0, name: "Ping", note: "HELLO, WORLD · connection established", color: "#75b7cf" },
  { depth: 200, name: "Script Kiddie", note: "the tutorials end here", color: "#55c8e8" },
  { depth: 600, name: "Stack Trace", note: "follow the calls into the dark", color: "#5df2b3" },
  { depth: 1200, name: "Root Access", note: "you are now the superuser", color: "#f5c451" },
  { depth: 2400, name: "Kernel Panic", note: "no recovery beyond this point", color: "#ff7a6b" },
  { depth: 4800, name: "Techillion", note: "one signal in the void", color: "#c49bff" },
] as const;

export function depthZone(depth: number) {
  return DEPTH_ZONES.findLast((zone) => depth >= zone.depth) ?? DEPTH_ZONES[0];
}
