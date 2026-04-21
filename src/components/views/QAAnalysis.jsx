import { useState, useEffect } from "react";
import { analyzeWrong } from "../../lib/api.js";
import { GCard, PH, Spinner, Tag } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export default function QAAnalysis({ results, cards, deck, onDone, onStudyMore }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const wrongR   = results.filter((r) => r.response < 2);
  const hardR    = results.filter((r) => r.response === 1);
  const goodR    = results.filter((r) => r.response >= 2);
  const wrongCards = wrongR.map((r) => cards.find((c) => c.id === r.cardId)).filter(Boolean);
  const hardCards  = hardR.map((r) => cards.find((c) => c.id === r.cardId)).filter(Boolean);
  const goodCards  = goodR.map((r) => cards.find((c) => c.id === r.cardId)).filter(Boolean);
  const struggled  = [...wrongCards, ...hardCards].slice(0, 6);
  const totalXP    = results.reduce((a, r) => a + (r.xp || 0), 0);
  const score      = Math.round(goodR.length / Math.max(1, results.length) * 100);

  useEffect(() => {
    (async () => {
      if (!struggled.length) { setLoading(false); return; }
      try { const a = await analyzeWrong(struggled); setAnalyses(a); }
      catch (_) {}
      setLoading(false);
    })();
  }, []); // eslint-disable-line

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", overflow: "auto" }}>
      <div style={{ padding: "18px 32px", borderBottom: "1px solid var(--bdr)", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 800, color: "var(--gold)" }}>📘 Memoria</div>
        <span style={{ color: "var(--dim)", fontSize: 14 }}>/</span>
        <span style={{ color: "var(--sub)", fontSize: 14 }}>Session Analysis</span>
      </div>
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "40px 24px" }} className="fu">
        {/* Score row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {[["🎯","Score",`${score}%`,score>=80?"var(--green)":score>=60?"var(--gold)":"var(--red)","var(--gn2)"],
            ["⚡","XP Earned",`+${totalXP}`,"var(--gold)","var(--g2)"],
            ["✓","Correct",goodCards.length,"var(--green)","var(--gn2)"],
            ["✗","Needs Work",struggled.length,"var(--red)","var(--r2)"]].map(([ic,l,v,c,bg]) => (
            <div key={l} style={{ background: bg, border: "1px solid var(--bdr)", borderRadius: 14, padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{ic}</div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 700, color: c }}>{v}</div>
              <div style={{ fontSize: 11, color: "var(--sub)", fontWeight: 600, marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Correct answers */}
        {goodCards.length > 0 && (
          <GCard style={{ marginBottom: 20 }}>
            <PH n={3} style={{ fontSize: 18, marginBottom: 4, color: "var(--green)" }}>✓ What you got right ({goodCards.length})</PH>
            <p style={{ color: "var(--sub)", fontSize: 13, marginBottom: 14 }}>These cards are reinforced in your SM-2 schedule.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {goodCards.map((c) => {
                const r = results.find((x) => x.cardId === c.id);
                const easy = r?.response === 3;
                return (
                  <div key={c.id} style={{ display: "flex", gap: 10, padding: "10px 14px", background: "var(--gn2)", borderRadius: 9, border: "1px solid rgba(74,222,130,.15)" }}>
                    <span style={{ color: "var(--green)", fontSize: 16, flexShrink: 0 }}>{easy ? "★" : "✓"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.question}</p>
                      <p style={{ fontSize: 12, color: "var(--sub)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.answer}</p>
                    </div>
                    <Tag label={easy ? "Easy +20" : "Good +10"} color="green" />
                  </div>
                );
              })}
            </div>
          </GCard>
        )}

        {/* Wrong answers with AI analysis */}
        {struggled.length > 0 && (
          <GCard style={{ marginBottom: 20 }}>
            <PH n={3} style={{ fontSize: 18, marginBottom: 4, color: "var(--red)" }}>✗ What went wrong — and why ({struggled.length})</PH>
            <p style={{ color: "var(--sub)", fontSize: 13, marginBottom: 14 }}>Review the correct answer, understand the mistake, use the tip to lock it in.</p>
            {loading && (
              <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px", background: "var(--g2)", borderRadius: 10, marginBottom: 14 }}>
                <Spinner />
                <p style={{ fontSize: 13, color: "var(--gold)" }}>Claude AI is analysing your mistakes…</p>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {struggled.map((c, i) => {
                const r      = results.find((x) => x.cardId === c.id);
                const isAgain = r?.response === 0;
                const analysis = analyses.find((a) => a.idx === i + 1) || null;
                return (
                  <div key={c.id} style={{ background: isAgain ? "rgba(248,113,113,.06)" : "rgba(251,146,60,.06)", border: `1px solid ${isAgain ? "rgba(248,113,113,.18)" : "rgba(251,146,60,.18)"}`, borderRadius: 12, overflow: "hidden" }}>
                    {/* header */}
                    <div style={{ padding: "12px 16px", borderBottom: `1px solid ${isAgain ? "rgba(248,113,113,.1)" : "rgba(251,146,60,.1)"}`, display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 18, color: isAgain ? "var(--red)" : "var(--amber)" }}>{isAgain ? "✗" : "△"}</span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 14, fontWeight: 700 }}>{c.question}</p>
                        <p style={{ fontSize: 11, color: "var(--dim)", marginTop: 2 }}>{c.topic} · rated: {isAgain ? "Again (0 XP)" : "Hard (+5 XP)"}</p>
                      </div>
                    </div>
                    {/* answer */}
                    <div style={{ padding: "12px 16px", borderBottom: `1px solid ${isAgain ? "rgba(248,113,113,.1)" : "rgba(251,146,60,.1)"}` }}>
                      <p style={{ fontSize: 10, color: "var(--dim)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 6, fontWeight: 700 }}>✓ Correct Answer</p>
                      <p style={{ fontSize: 13, lineHeight: 1.65, color: "var(--text)" }}>{c.answer}</p>
                    </div>
                    {/* AI analysis */}
                    {analysis && (
                      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
                        {[["⚠", "Why you got it wrong", analysis.why, "var(--red)", "var(--r2)"],
                          ["💡", "Memory tip", analysis.tip, "var(--gold)", "var(--g2)"]].map(([ic, lbl, txt, c, bg]) => (
                          <div key={lbl} style={{ display: "flex", gap: 8, padding: "8px 10px", background: bg, borderRadius: 8, alignItems: "flex-start" }}>
                            <span style={{ fontSize: 14, flexShrink: 0 }}>{ic}</span>
                            <div>
                              <span style={{ fontSize: 10, color: c, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>{lbl}: </span>
                              <span style={{ fontSize: 12, color: "var(--text)", lineHeight: 1.6 }}>{txt}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {!analysis && !loading && (
                      <div style={{ padding: "12px 16px" }}>
                        <p style={{ fontSize: 12, color: "var(--dim)" }}>Review the correct answer above carefully before your next attempt.</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </GCard>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="outline" onClick={onDone} full style={{ padding: 13 }}>← Dashboard</Button>
          <Button onClick={onStudyMore} full style={{ padding: 13 }}>🔄 Study Again</Button>
        </div>
      </div>
    </div>
  );
}
