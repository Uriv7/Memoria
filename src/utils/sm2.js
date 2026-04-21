/**
 * SM-2 Spaced Repetition Algorithm
 * Based on the original SuperMemo algorithm used by Anki.
 *
 * Quality ratings:
 *   0 = Again  (complete blackout)
 *   1 = Hard   (incorrect but remembered on seeing answer)
 *   2 = Good   (correct with hesitation)
 *   3 = Easy   (perfect response)
 */
export function sm2(card, quality) {
  let { ef = 2.5, interval = 1, reps = 0, history = [] } = card;

  if (quality < 2) {
    // Failed — reset
    ef = Math.max(1.3, ef - 0.2);
    interval = 1;
    reps = 0;
  } else {
    // Passed — advance
    ef = Math.max(
      1.3,
      ef + 0.1 - (3 - quality) * (0.08 + (3 - quality) * 0.02)
    );
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 6;
    else interval = Math.round(interval * ef);
    reps++;
  }

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    ...card,
    ef,
    interval,
    reps,
    nextReview: nextReview.toISOString(),
    history: [...history, { q: quality, t: Date.now() }],
  };
}

export function buildQueue(deck, mode = "due") {
  const cs = deck.cards || [];
  const isDue = (c) => !c.nextReview || new Date(c.nextReview) <= new Date();
  const due = cs.filter(isDue);

  if (mode === "due")
    return due.length ? due : [...cs].sort(() => Math.random() - 0.5).slice(0, 10);
  if (mode === "weak") {
    const weak = cs.filter((c) => cardStatus(c) === "weak");
    return weak.length ? weak : due;
  }
  if (mode === "new") {
    const newC = cs.filter((c) => cardStatus(c) === "new");
    return newC.length ? newC : due;
  }
  return [...cs].sort(() => Math.random() - 0.5);
}

export function cardStatus(c) {
  const h = c.history || [];
  if (!h.length) return "new";
  const sl = h.slice(-5);
  const acc = sl.filter((x) => x.q >= 2).length / sl.length;
  if (acc >= 0.8 && (c.interval || 1) >= 7) return "mastered";
  if (acc >= 0.5) return "learning";
  return "weak";
}
