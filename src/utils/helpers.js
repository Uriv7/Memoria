export const uid = () =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export const toDay = (d = new Date()) => d.toISOString().slice(0, 10);

export const isDue = (c) =>
  !c.nextReview || new Date(c.nextReview) <= new Date();

export const fmtDate = (s) => {
  if (!s) return "Never";
  return new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export function mkCard(q, a, type = "concept", topic = "General") {
  return {
    id: uid(),
    question: q,
    answer: a,
    type,
    topic,
    ef: 2.5,
    interval: 1,
    reps: 0,
    nextReview: new Date().toISOString(),
    history: [],
    createdAt: new Date().toISOString(),
  };
}

export function sampleDeck() {
  return {
    id: uid(),
    title: "Intro to Calculus",
    subject: "Mathematics",
    emoji: "∫",
    createdAt: new Date().toISOString(),
    lastStudied: null,
    cards: [
      mkCard("What is a derivative?", "The derivative measures the instantaneous rate of change of a function at any point. Geometrically it equals the slope of the tangent line to the curve at that point.", "definition", "Derivatives"),
      mkCard("State the Power Rule.", "If f(x)=xⁿ then f′(x)=n·xⁿ⁻¹. Multiply by the original exponent and reduce it by 1. Example: d/dx(x⁴)=4x³.", "rule", "Derivatives"),
      mkCard("What is an indefinite integral?", "∫f(x)dx=F(x)+C where F is any antiderivative and C is the constant. It represents the entire family of antiderivatives.", "definition", "Integration"),
      mkCard("State the Fundamental Theorem of Calculus.", "If F is an antiderivative of f on [a,b], then ∫ₐᵇf(x)dx=F(b)−F(a). It unites differentiation and integration as inverse processes.", "theorem", "Core Theorems"),
      mkCard("Explain the Chain Rule.", "For h(x)=f(g(x)): h′(x)=f′(g(x))·g′(x). Differentiate the outer function at the inner, then multiply by the inner derivative.", "rule", "Derivatives"),
      mkCard("What does a limit represent?", "lim(x→a)f(x)=L means f(x) approaches L as x→a without f necessarily equaling f(a). It describes local behaviour near a point.", "concept", "Limits"),
      mkCard("Definite vs indefinite integrals?", "Indefinite: ∫f(x)dx=F(x)+C — a family of functions. Definite: ∫ₐᵇf(x)dx — a number equal to the signed area under the curve from a to b.", "comparison", "Integration"),
      mkCard("Misconception: does lim(x→a)f(x) always equal f(a)?", "False. A limit can exist even where f is undefined or discontinuous. Continuity requires lim(x→a)f(x)=f(a) — these are distinct conditions.", "misconception", "Limits"),
    ],
  };
}
