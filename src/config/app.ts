export const appConfig = {
  name: "快乐学习岛",
  englishName: "Happy Learning Island",
  tagline: "每天一点点，快乐大进步！",
  storageKey: "happy-learning-island-v1",
  version: "1.0.0",
} as const;

export const avatarOptions = [
  { id: "boy", emoji: "👦", label: "小勇士", color: "#57a8ff" },
  { id: "girl", emoji: "👧", label: "小公主", color: "#ff86b7" },
  { id: "bear", emoji: "🐻", label: "小熊", color: "#d9945c" },
  { id: "rabbit", emoji: "🐰", label: "小兔", color: "#c995ff" },
  { id: "dino", emoji: "🦕", label: "小恐龙", color: "#54c996" },
] as const;

export type AvatarId = (typeof avatarOptions)[number]["id"];
