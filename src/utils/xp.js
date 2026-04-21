/** XP earned per rating */
export const XP_MAP = { 0: 0, 1: 5, 2: 10, 3: 20 };

/** Level definitions */
export const LEVELS = [
  { lvl: 1, xp: 0,     title: "Novice",      color: "#7e96b4" },
  { lvl: 2, xp: 200,   title: "Learner",     color: "#30ddc8" },
  { lvl: 3, xp: 600,   title: "Scholar",     color: "#60a5fa" },
  { lvl: 4, xp: 1200,  title: "Expert",      color: "#a78bfa" },
  { lvl: 5, xp: 2500,  title: "Master",      color: "#f2c044" },
  { lvl: 6, xp: 5000,  title: "Grandmaster", color: "#fb923c" },
  { lvl: 7, xp: 10000, title: "Legend",      color: "#4ade82" },
];

export function getLvl(xp = 0) {
  for (let i = LEVELS.length - 1; i >= 0; i--)
    if (xp >= LEVELS[i].xp) return LEVELS[i];
  return LEVELS[0];
}

export function getNextLvl(xp = 0) {
  return LEVELS.find((l) => l.xp > xp) || LEVELS[LEVELS.length - 1];
}

export function lvlProgress(xp = 0) {
  const cur = getLvl(xp);
  const nxt = getNextLvl(xp);
  if (cur.xp === nxt.xp) return 100;
  return Math.round(((xp - cur.xp) / (nxt.xp - cur.xp)) * 100);
}
