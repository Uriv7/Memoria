import { useState, useEffect, useCallback } from "react";
import { XP_MAP } from "../../utils/xp.js";
import { Bar, Tag } from "../UI/index.jsx";

const RATINGS = [
  { q: 0, cls: "rb-again", label: "Again", icon: "✗", desc: "Forgot",  color: "var(--red)",   xpLabel: "0 XP" },
  { q: 1, cls: "rb-hard",  label: "Hard",  icon: "△", desc: "Almost",  color: "var(--amber)", xpLabel: "+5 XP" },
  { q: 2, cls: "rb-good",  label: "Good",  icon: "✓", desc: "Correct", color: "var(--green)", xpLabel: "+10 XP" },
  { q: 3, cls: "rb-easy",  label: "Easy",  icon: "★", desc: "Instant", color: "var(--gold)",  xpLabel: "+20 XP" },
];

export default function Study({ deck, cards, onFinish, onExit }) {
  const [idx,      setIdx]      = useState(0);
  const [flipped,  setFlipped]  = useState(false);
  const [results,  setResults]  = useState([]);
  const [busy,     setBusy]     = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [showXP,   setShowXP]   = useState(null);

  const card = cards[idx];
  const pct  = Math.round((idx / cards.length) * 100);

  const respond = useCallback((q) => {
    if (busy || !flipped) return;
    const xp = XP_MAP[q] || 0;
    setShowXP(xp);
    setXpEarned((prev) => prev + xp);
    const nr = [...results, { cardId: card.id, response: q, xp }];
    setResults(nr);
    setBusy(true);
    setFlipped(false);
    setTimeout(() => {
      setBusy(false);
      setShowXP(null);
      if (idx + 1 >= cards.length) onFinish(nr);
      else setIdx((i) => i + 1);
    }, 420);
  }, [busy, flipped, results, card, idx, cards.length, onFinish]);

  useEffect(() => {
    const h = (e) => {
      if ((e.key === " " || e.key === "Enter") && !flipped && !busy) { e.preventDefault(); setFlipped(true); }
      if (flipped && !busy) {
        if (e.key === "1") respond(0);
        else if (e.key === "2") respond(1);
        else if (e.key === "3") respond(2);
        else if (e.key === "4") respond(3);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [flipped, busy, respond]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 28px", borderBottom: "1px solid var(--bdr)" }}>
        <button onClick={onExit} style={{ background: "none", border: "none", color: "var(--dim)", cursor: "pointer", fontSize: 22, lineHeight: 1, flexShrink: 0 }}>‹</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, fontSize: 13 }}>
            <span style={{ color: "var(--sub)", fontWeight: 600 }}>{deck.title}</span>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: 12 }}>⚡ {xpEarned} XP</span>
              <span style={{ fontWeight: 700, color: "var(--sub)" }}>
                {idx + 1}<span style={{ color: "var(--dim)" }}> / {cards.length}</span>
              </span>
            </div>
          </div>
          <Bar pct={pct} />
        </div>
      </div>

      {/* Card area — FOCUS MODE (no sidebar) */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "28px 20px", gap: 26, position: "relative" }}>
        {/* XP pop */}
        {showXP !== null && showXP > 0 && (
          <div className="si" style={{ position: "absolute", top: 16, right: 36, background: "var(--g2)", border: "1px solid var(--gb)", borderRadius: 20, padding: "6px 16px", color: "var(--gold)", fontWeight: 700, fontSize: 16, pointerEvents: "none" }}>
            +{showXP} XP ⚡
          </div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <Tag label={card.topic} color="violet" />
          <Tag label={card.type}  color="dim" />
        </div>

        {/* 3-D flip card */}
        <div className="persp" style={{ width: "100%", maxWidth: 640, height: 300 }} onClick={() => !busy && setFlipped((f) => !f)}>
          <div className={`card3d${flipped ? " flipped" : ""}`}>
            <div className="face" style={{ background: "linear-gradient(145deg,var(--s2),var(--s1))", border: "1px solid var(--bdr2)", boxShadow: "0 28px 80px rgba(0,0,0,.6)" }}>
              <p style={{ fontSize: 10, color: "var(--dim)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: 18, fontWeight: 700 }}>Question</p>
              <p style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1.55, fontWeight: 600, maxWidth: 500 }}>{card.question}</p>
              <p style={{ fontSize: 12, color: "var(--dim2)", marginTop: 24 }}>Tap card or press Space to reveal</p>
            </div>
            <div className="face back" style={{ background: "linear-gradient(145deg,var(--s3),var(--s2))", border: "1px solid var(--gb)", boxShadow: "0 28px 80px rgba(0,0,0,.6)" }}>
              <p style={{ fontSize: 10, color: "var(--gold)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: 18, fontWeight: 700 }}>Answer</p>
              <p style={{ fontSize: 17, lineHeight: 1.82, color: "var(--text)", maxWidth: 520 }}>{card.answer}</p>
            </div>
          </div>
        </div>

        {/* Rating buttons */}
        <div style={{ width: "100%", maxWidth: 560 }}>
          {flipped ? (
            <div className="fi" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
              {RATINGS.map(({ q, cls, label, icon, desc, color, xpLabel }) => (
                <button key={label} className={`rate-btn ${cls}`} onClick={() => respond(q)} style={{ color }}>
                  <span style={{ fontSize: 26 }}>{icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{label}</span>
                  <span style={{ fontSize: 10, color: "var(--dim)" }}>{desc}</span>
                  <span style={{ fontSize: 11, color, fontWeight: 700 }}>{xpLabel}</span>
                  <span style={{ fontSize: 9, color: "var(--dim2)", fontWeight: 700 }}>[{q + 1}]</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <p style={{ fontSize: 13, color: "var(--dim)" }}>Think of your answer, then tap the card to reveal it</p>
              <p style={{ fontSize: 11, color: "var(--dim2)", marginTop: 5 }}>Space to flip · 1–4 to rate · Easy = +20 XP</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
