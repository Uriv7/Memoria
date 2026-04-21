import { deckStats, isDue } from "../../utils/stats.js";
import { cardStatus } from "../../utils/sm2.js";
import { fmtDate } from "../../utils/helpers.js";
import { GCard, Bar, Tag, PH } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export default function DeckOverview({ deck, onStudy, onStudyWeak, onBack }) {
  const s  = deckStats(deck);
  const cs = deck.cards || [];

  const topics = {};
  cs.forEach((c) => {
    const t = c.topic || "General";
    if (!topics[t]) topics[t] = { total: 0, mastered: 0, learning: 0, weak: 0, due: 0 };
    topics[t].total++;
    const st = cardStatus(c);
    if (st !== "new") topics[t][st] = (topics[t][st] || 0) + 1;
    if (isDue(c)) topics[t].due++;
  });
  const tList = Object.entries(topics).sort((a, b) =>
    (a[1].mastered / Math.max(1, a[1].total)) - (b[1].mastered / Math.max(1, b[1].total))
  );
  const upcoming = cs.filter((c) => !isDue(c) && c.nextReview)
    .sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview))
    .slice(0, 6);

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 32 }} className="main-area">
      <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--dim)", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6, marginBottom: 22, fontWeight: 600, fontFamily: "var(--font-sans)" }}>← All Decks</button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22, flexWrap: "wrap", gap: 14 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 26 }}>{deck.emoji || "📘"}</span>
            <PH n={1} style={{ fontSize: 28 }}>{deck.title}</PH>
          </div>
          <Tag label={deck.subject || "General"} color="violet" />
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button variant="teal" onClick={() => onStudyWeak(deck)} disabled={s.weak === 0} sm>
            ⚠ Review Weak ({s.weak})
          </Button>
          <Button onClick={() => onStudy(deck)}>
            {s.due > 0 ? `▶ Start Study (${s.due} due)` : "▶ Study All"}
          </Button>
        </div>
      </div>

      {/* Overall progress bar */}
      <GCard style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 }}>
          <span style={{ color: "var(--sub)" }}>Overall mastery</span>
          <span style={{ fontWeight: 700, color: s.pct >= 80 ? "var(--green)" : s.pct >= 50 ? "var(--gold)" : "var(--red)" }}>{s.pct}%</span>
        </div>
        <Bar pct={s.pct} color={s.pct >= 80 ? "var(--green)" : s.pct >= 50 ? "var(--gold)" : "var(--red)"} h={8} />
      </GCard>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
        {[["📦","Total",s.total,"var(--text)"],["✅","Mastered",s.mastered,"var(--green)"],["📖","Learning",s.learning,"var(--gold)"],["△","Weak",s.weak,"var(--red)"]].map(([ic,l,v,c]) => (
          <GCard key={l} style={{ textAlign: "center", padding: "18px 12px" }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{ic}</div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 700, color: c, marginBottom: 2 }}>{v}</div>
            <div style={{ fontSize: 12, color: "var(--sub)", fontWeight: 600 }}>{l}</div>
          </GCard>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Topic Breakdown */}
        <GCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <PH n={3} style={{ fontSize: 18 }}>Topic Breakdown</PH>
            <span style={{ fontSize: 11, color: "var(--dim)" }}>weakest first</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {tList.map(([t, d]) => {
              const p = d.total ? Math.round(d.mastered / d.total * 100) : 0;
              const c = p >= 80 ? "var(--green)" : p >= 50 ? "var(--gold)" : "var(--red)";
              return (
                <div key={t}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{t}</span>
                    <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                      {d.due > 0 && <span style={{ fontSize: 10, color: "var(--gold)", fontWeight: 700 }}>{d.due} due</span>}
                      <Tag label={p >= 80 ? "Strong" : p >= 50 ? "Medium" : "Weak"} color={p >= 80 ? "green" : p >= 50 ? "amber" : "red"} />
                    </div>
                  </div>
                  <Bar pct={p} color={c} h={5} />
                </div>
              );
            })}
          </div>
        </GCard>

        {/* Upcoming Reviews */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 16 }}>Upcoming Reviews</PH>
          {upcoming.length === 0
            ? <p style={{ color: "var(--dim)", fontSize: 13 }}>No upcoming reviews yet. Study more cards to build your schedule.</p>
            : <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {upcoming.map((c) => (
                  <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: "rgba(255,255,255,.03)", borderRadius: 9 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.question}</p>
                      <p style={{ fontSize: 10, color: "var(--dim)", marginTop: 2 }}>{c.topic}</p>
                    </div>
                    <span style={{ fontSize: 11, color: "var(--gold)", fontWeight: 700, marginLeft: 10, flexShrink: 0 }}>in {c.interval}d</span>
                  </div>
                ))}
              </div>}
        </GCard>
      </div>

      {/* All Cards */}
      <GCard>
        <PH n={3} style={{ fontSize: 18, marginBottom: 16 }}>All Cards ({cs.length})</PH>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {cs.map((c) => {
            const st = cardStatus(c);
            const cm = { mastered: "green", learning: "gold", weak: "red", new: "teal" };
            return (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 13px", background: "rgba(255,255,255,.02)", borderRadius: 9, border: "1px solid rgba(255,255,255,.03)" }}>
                <Tag label={st} color={cm[st] || "dim"} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.question}</p>
                  <p style={{ fontSize: 11, color: "var(--dim)", marginTop: 2 }}>{c.topic} · {c.type} · interval: {c.interval}d · ef: {(c.ef || 2.5).toFixed(1)}</p>
                </div>
                {isDue(c) && <Tag label="DUE" color="gold" />}
              </div>
            );
          })}
        </div>
      </GCard>
    </div>
  );
}
