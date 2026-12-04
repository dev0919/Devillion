export const ROUNDS_PER_DIVE = 7;
export const ROUND_MS = 25_000;
export const ROUND_ENTRANCE_MS = 1200;
export const GRACE_MS = 2_500;
export const MAX_SCORE = ROUNDS_PER_DIVE * 25;

export type Mode = "daily";

export const CATEGORY_LABELS: Record<string, string> = {
  programming: "Programming",
  internet: "Internet & Apps",
  hardware: "Hardware",
  ai: "Artificial Intelligence",
  startups: "Products & Companies",
  security: "Security",
};

export const TIERS = [
  {
    id: 0,
    name: "Ping",
    points: 0,
    color: "#6b8085",
    square: "⬜",
    blurb: "A familiar answer. Still at the surface.",
  },
  {
    id: 1,
    name: "Script Kiddie",
    points: 1,
    color: "#55c8e8",
    square: "🟦",
    blurb: "Your first line of code. Keep digging.",
  },
  {
    id: 2,
    name: "Stack Trace",
    points: 3,
    color: "#5df2b3",
    square: "🟩",
    blurb: "You know your way around the stack.",
  },
  {
    id: 3,
    name: "Root Access",
    points: 7,
    color: "#f5c451",
    square: "🟨",
    blurb: "Privileges escalated. Nice pull.",
  },
  {
    id: 4,
    name: "Kernel Panic",
    points: 15,
    color: "#ff7a6b",
    square: "🟧",
    blurb: "Deep enough to break the machine.",
  },
  {
    id: 5,
    name: "Techillion",
    points: 25,
    color: "#c49bff",
    square: "🟪",
    blurb: "One in a techillion.",
  },
] as const;

export type Tier = (typeof TIERS)[number];

export function tierInfo(id: number): Tier {
  return TIERS[Math.max(0, Math.min(TIERS.length - 1, Math.trunc(id)))] as Tier;
}

export type PromptView = {
  index: number;
  total: number;
  category: string;
  text: string;
  boundary?: string;
  secondsLeft: number;
  remainingMs: number;
  startsInMs: number;
};

export type RoundResult = {
  index: number;
  prompt: string;
  category: string;
  answer: string;
  reference: string;
  tier: number;
  points: number;
  timedOut: boolean;
  matched: boolean;
};

export type DiveSummary = {
  runId: string;
  mode: Mode;
  day: string | null;
  score: number;
  maxScore: number;
  rounds: RoundResult[];
  rank: number | null;
  totalPlayers: number | null;
  streak: number | null;
  bestScore: number | null;
  avgScore: number | null;
  comparison?: {
    lowerScores: number;
    otherDives: number;
    scoreBands: number[];
  };
};

export type PlayState =
  | {
      status: "intro";
      mode: Mode;
      day: string | null;
      diveNumber: number | null;
      bestScore: number | null;
    }
  | {
      status: "playing";
      mode: Mode;
      day: string | null;
      diveNumber: number | null;
      runId: string;
      prompt: PromptView;
      score: number;
      results: RoundResult[];
    }
  | {
      status: "finished";
      mode: Mode;
      day: string | null;
      diveNumber: number | null;
      summary: DiveSummary;
    };

export type AnswerResponse = {
  result: RoundResult;
  score: number;
  finished: boolean;
  summary?: DiveSummary;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  totalMs: number;
  grid: number[];
  isMe: boolean;
};

export type FriendRow = {
  id: string;
  username: string;
  streak: number;
  bestScore: number | null;
  following: boolean;
  followsMe: boolean;
};

export type RoomPlayerView = {
  username: string;
  score: number;
  answered: boolean;
  isHost: boolean;
  isMe: boolean;
};

export type RoomAnswerView = {
  round: number;
  prompt: string;
  answer: string;
  tier: number;
  points: number;
  reference: string;
};

export type RoomResultView = {
  username: string;
  score: number;
  rounds: RoomAnswerView[];
};

export type RoomState = {
  code: string;
  status: "lobby" | "playing" | "finished";
  host: string;
  isHost: boolean;
  isMember: boolean;
  round: number;
  totalRounds: number;
  secondsLeft: number;
  prompt: { index: number; text: string; category: string } | null;
  players: RoomPlayerView[];
  answeredCount: number;
  myAnswer: { answer: string; tier: number; points: number } | null;
  results: RoomResultView[] | null;
};

export function formatMs(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 60_000) return `${(safe / 1000).toFixed(1)}s`;
  const total = Math.round(safe / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function shareText(summary: DiveSummary, diveNumber: number | null): string {
  const grid = summary.rounds.map((r) => tierInfo(r.tier).square).join("");
  const label =
    summary.mode === "daily" && diveNumber
      ? `Techillion #${diveNumber}`
      : "Techillion — Daily";
  const rank =
    summary.rank && summary.totalPlayers
      ? ` · #${summary.rank} of ${summary.totalPlayers}`
      : "";
  return `${label} — ${summary.score}/${summary.maxScore}${rank}\n${grid}\nOne in a techillion.`;
}
