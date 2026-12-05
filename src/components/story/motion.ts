/* One motion language for the whole story (seconds) */
export const EASE = [0.22, 0.8, 0.24, 1] as const;

export const TIME = {
  ui: 0.42,
  chapter: 0.9,
  reveal: 1.05,
} as const;

export type Pose = "idle" | "wave" | "point" | "cheer";

export const EPISODES = [
  { id: "entry", title: "The Beginning" },
  { id: "person", title: "The Person" },
  { id: "journey", title: "The Journey" },
  { id: "dealzebra", title: "The Builder" },
  { id: "projects", title: "Things I've Built" },
  { id: "value", title: "What I Bring" },
  { id: "contact", title: "The Next Arc" },
] as const;

export const episodeNumber = (index: number) => String(index + 1).padStart(2, "0");
