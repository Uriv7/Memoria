// ─── Summary.jsx ──────────────────────────────────────────────────────────────
import { GCard, PH } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export function Summary({ results, deck, totalXP, onAnalysis, onDashboard, onStudyMore }) {
  const counts = [0, 1, 2, 3].map((r) => results.filter((x) => x.response === r).length);
  const score  = Math.round((counts[2] + counts[3]) / Math.max(1, results.length) * 100);
  const c      = score >= 80 ? "var(--green)" : score >= 60 ? "var(--gold)" : "var(--red)";
  const msg    = score >= 80 ? "Excellent! 🎉" : score >= 60 ? "Good progress — keep going!" : "Repetition builds memory. Keep at it.";

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ maxWidth: 520, width: "100%", textAlign: "center" }} className="si">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 88, fontWeight: 800, color: c, lineHeight: 1, marginBottom: 8 }}>{score}%</div>
        <PH n={2} style={{ fontSize: 28, marginBottom: 6 }}>Session complete</PH>
        <p style={{ color: "var(--sub)", fontSize: 14, marginBottom: 4 }}>{results.length} cards · {deck.title}</p>
        <p style={{ color: c, fontSize: 14, fontWeight: 600, marginBottom: 16 }}>{msg}</p>
        <div style={{ background: "var(--g2)", border: "1px solid var(--gb)", borderRadius: 12, padding: "14px 20px", marginBottom: 24, display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24 }}>⚡</span>
          <div style={{ textAlign: "left" }}>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 700, color: "var(--gold)" }}>+{totalXP} XP earned</p>
            <p style={{ fontSize: 12, color: "var(--sub)" }}>Again=0 · Hard=+5 · Good=+10 · Easy=+20</p>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 24 }}>
          {[["✗","Again",counts[0],"var(--red)"],["△","Hard",counts[1],"var(--amber)"],["✓","Good",counts[2],"var(--green)"],["★","Easy",counts[3],"var(--gold)"]].map(([ic,l,v,col]) => (
            <GCard key={l} style={{ textAlign: "center", padding: "14px 8px" }}>
              <div style={{ fontSize: 22, color: col, marginBottom: 4 }}>{ic}</div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 700, color: col }}>{v}</div>
              <div style={{ fontSize: 10, color: "var(--dim)", marginTop: 3, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
            </GCard>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(counts[0] > 0 || counts[1] > 0) && (
            <Button variant="teal" onClick={onAnalysis} full style={{ padding: 13 }}>
              🧠 View Q&A Analysis ({counts[0] + counts[1]} mistakes)
            </Button>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="outline" onClick={onDashboard} full style={{ padding: 13 }}>← Dashboard</Button>
            <Button onClick={onStudyMore} full style={{ padding: 13 }}>Study More</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
