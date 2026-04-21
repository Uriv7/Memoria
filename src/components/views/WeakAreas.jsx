import { cardStatus } from "../../utils/sm2.js";
import { isDue, whyWeak } from "../../utils/stats.js";
import { GCard, Tag, PH } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export default function WeakAreas({ decks, onStudyWeak }) {
  const weakCards = [];
  decks.forEach((dk) =>
    (dk.cards || []).forEach((c) => {
      if (cardStatus(c) === "weak")
        weakCards.push({ ...c, deckTitle: dk.title, deckId: dk.id });
    })
  );
  const byTopic = {};
  weakCards.forEach((c) => {
    if (!byTopic[c.topic]) byTopic[c.topic] = { cards: [], deckId: c.deckId };
    byTopic[c.topic].cards.push(c);
  });

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 32 }} className="main-area">
      <PH n={1} style={{ marginBottom: 6 }}>Weak Areas</PH>
      <p style={{ color: "var(--sub)", fontSize: 14, marginBottom: 26 }}>
        {weakCards.length} card{weakCards.length !== 1 ? "s" : ""} need focused review
      </p>

      {weakCards.length === 0 ? (
        <GCard style={{ textAlign: "center", padding: "60px 24px" }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🎉</div>
          <PH n={3} style={{ fontSize: 22, marginBottom: 8 }}>No weak cards!</PH>
          <p style={{ color: "var(--sub)", fontSize: 14 }}>
            You're performing well on all reviewed cards. Keep studying regularly.
          </p>
        </GCard>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {Object.entries(byTopic).map(([topic, { cards, deckId }]) => {
            const avgAcc = cards.reduce((a, c) => {
              const h = c.history || [];
              return a + (h.length ? h.filter((x) => x.q >= 2).length / h.length : 0);
            }, 0) / cards.length;

            return (
              <GCard key={topic}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <PH n={3} style={{ fontSize: 18, marginBottom: 4 }}>{topic}</PH>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <Tag label={`${cards.length} weak card${cards.length !== 1 ? "s" : ""}`} color="red" />
                      <span style={{ fontSize: 12, color: "var(--red)", fontWeight: 700 }}>
                        {Math.round(avgAcc * 100)}% avg accuracy
                      </span>
                    </div>
                  </div>
                  <Button variant="teal" sm onClick={() => {
                    const dk = decks.find((d) => d.id === deckId);
                    if (dk) onStudyWeak(dk);
                  }}>
                    ▶ Review Now
                  </Button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {cards.map((c) => {
                    const h = c.history || [];
                    const att = h.length;
                    const suc = h.filter((x) => x.q >= 2).length;
                    return (
                      <div key={c.id} style={{ border: "1px solid rgba(248,113,113,.15)", borderRadius: 12, overflow: "hidden" }}>
                        {/* Q&A */}
                        <div style={{ padding: "12px 16px", background: "var(--r2)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                            <p style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.4, flex: 1 }}>{c.question}</p>
                            {isDue(c) && <Tag label="DUE" color="gold" />}
                          </div>
                          <p style={{ fontSize: 12, color: "var(--sub)", lineHeight: 1.6 }}>{c.answer}</p>
                        </div>
                        {/* Why weak */}
                        <div style={{ padding: "10px 16px", background: "rgba(248,113,113,.04)", display: "flex", gap: 8, alignItems: "flex-start" }}>
                          <span style={{ fontSize: 14, color: "var(--red)", flexShrink: 0 }}>⚠</span>
                          <div>
                            <span style={{ fontSize: 10, color: "var(--red)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>Why it's weak: </span>
                            <span style={{ fontSize: 12, color: "var(--sub)" }}>{whyWeak(c)}</span>
                            <span style={{ fontSize: 11, color: "var(--dim)", marginLeft: 8 }}>({suc}/{att} correct)</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
