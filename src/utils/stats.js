import { cardStatus } from "./sm2.js";
import { toDay } from "./helpers.js";

export function isDue(c) {
  return !c.nextReview || new Date(c.nextReview) <= new Date();
}

export function deckStats(dk) {
  const cs = dk.cards || [];
  const ss = cs.map(cardStatus);
  const m = ss.filter((s) => s === "mastered").length;
  return {
    total: cs.length,
    mastered: m,
    learning: ss.filter((s) => s === "learning").length,
    weak: ss.filter((s) => s === "weak").length,
    newC: ss.filter((s) => s === "new").length,
    due: cs.filter(isDue).length,
    pct: cs.length ? Math.round((m / cs.length) * 100) : 0,
  };
}

export function calcStreak(act = {}) {
  let s = 0;
  const d = new Date();
  for (let i = 0; i < 400; i++) {
    const k = toDay(d);
    const v = act[k];
    const cards = v ? (typeof v === "object" ? v.cards || 0 : v) : 0;
    if (cards > 0) s++;
    else if (i > 0) break;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export const getDayCards = (act, k) => {
  const v = act[k];
  if (!v) return 0;
  return typeof v === "object" ? v.cards || 0 : v;
};

export const getDayXP = (act, k) => {
  const v = act[k];
  if (!v) return 0;
  return typeof v === "object" ? v.xp || 0 : 0;
};

export const getTotalXP = (act = {}) =>
  Object.values(act).reduce(
    (a, v) => a + (typeof v === "object" ? v.xp || 0 : 0),
    0
  );

export const getTotalCards = (act = {}) =>
  Object.values(act).reduce(
    (a, v) => a + (typeof v === "object" ? v.cards || 0 : v || 0),
    0
  );

/** Build topic breakdown for a list of decks */
export function buildTopicMap(decks) {
  const tmap = {};
  decks.forEach((dk) =>
    (dk.cards || []).forEach((c) => {
      const t = c.topic || "General";
      if (!tmap[t]) tmap[t] = { total: 0, mastered: 0, learning: 0, weak: 0, newC: 0 };
      tmap[t].total++;
      const st = cardStatus(c);
      if (st !== "new") tmap[t][st] = (tmap[t][st] || 0) + 1;
      else tmap[t].newC++;
    })
  );
  return tmap;
}

/** Why is a card weak? Returns a human-readable reason. */
export function whyWeak(c) {
  const h = c.history || [];
  const att = h.length;
  if (!att) return "Not studied yet";
  const fails = h.filter((x) => x.q === 0).length;
  const hards = h.filter((x) => x.q === 1).length;
  const recent = h.slice(-3);
  const recentFails = recent.filter((x) => x.q === 0).length;
  if (recentFails >= 2) return `Failing repeatedly — ${fails} of ${att} attempts incorrect`;
  if (fails > att * 0.5) return `Below 50% accuracy — ${fails} fails in ${att} tries`;
  if (hards > att * 0.5) return `Consistently rating Hard — needs deeper understanding`;
  const acc = Math.round((h.filter((x) => x.q >= 2).length / att) * 100);
  return `Accuracy below threshold — ${acc}% correct over ${att} attempt${att !== 1 ? "s" : ""}`;
}
