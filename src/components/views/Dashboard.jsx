import { useState } from "react";
import { deckStats, calcStreak, getTotalXP } from "../../utils/stats.js";
import { fmtDate } from "../../utils/helpers.js";
import Button from "../UI/Button.jsx";
import { GCard, Bar, Tag, Ring, StatCard, Modal, PH } from "../UI/index.jsx";

export default function Dashboard({ decks, act, onNew, onStudy, onDeckDetail, onDelete }) {
  const [confirm, setConfirm] = useState(null);
  const streak       = calcStreak(act);
  const totalDue     = decks.reduce((a, d) => a + deckStats(d).due, 0);
  const totalMastered= decks.reduce((a, d) => a + deckStats(d).mastered, 0);
  const totalXP      = getTotalXP(act);

  return (
    <div style={{ flex: 1, overflow: "auto" }} className="main-area">
      <div style={{ padding: "32px 32px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 26 }}>
          <div>
            <PH n={1} style={{ marginBottom: 4 }}>Hi, there! 👋</PH>
            <p style={{ color: "var(--sub)", fontSize: 14 }}>
              {decks.length} deck{decks.length !== 1 ? "s" : ""} · {totalMastered} mastered · {totalXP} XP
            </p>
          </div>
          <Button onClick={onNew}>+ New Deck</Button>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
          <StatCard icon="🔥" label="Streak"       value={`${streak}d`}   color="var(--amber)"  bg="var(--am2)" />
          <StatCard icon="📅" label="Due Today"    value={totalDue}       color={totalDue > 0 ? "var(--gold)" : "var(--green)"} bg={totalDue > 0 ? "var(--g2)" : "var(--gn2)"} />
          <StatCard icon="📘" label="Total Decks"  value={decks.length}   color="var(--blue)"   bg="var(--b2)" />
          <StatCard icon="⚡" label="Total XP"     value={totalXP}        color="var(--violet)" bg="var(--v2)" />
        </div>

        {/* Continue Studying */}
        {totalDue > 0 && (
          <div style={{ background: "linear-gradient(135deg,rgba(242,192,68,.1),rgba(167,139,250,.06))", border: "1px solid var(--gb)", borderRadius: 14, padding: "18px 22px", marginBottom: 26, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 3 }}>▶ Continue Studying</p>
              <p style={{ color: "var(--sub)", fontSize: 13 }}>
                {totalDue} card{totalDue !== 1 ? "s" : ""} due — earn up to <span style={{ color: "var(--gold)", fontWeight: 700 }}>{totalDue * 20} XP</span>
              </p>
            </div>
            <Button onClick={() => { const d = decks.find((dk) => deckStats(dk).due > 0); if (d) onStudy(d); }}>
              Study Now →
            </Button>
          </div>
        )}
      </div>

      {/* Deck Grid */}
      <div style={{ padding: "0 32px 32px" }}>
        <PH n={2} style={{ marginBottom: 18 }}>Your Decks</PH>
        {decks.length === 0 ? (
          <GCard style={{ textAlign: "center", padding: "70px 24px" }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>📚</div>
            <PH n={3} style={{ fontSize: 22, marginBottom: 10 }}>No decks yet</PH>
            <p style={{ color: "var(--sub)", marginBottom: 22, fontSize: 14 }}>Upload a PDF or paste notes to create your first deck.</p>
            <Button onClick={onNew}>Create a deck</Button>
          </GCard>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(288px,1fr))", gap: 18 }}>
            {decks.map((dk) => {
              const s = deckStats(dk);
              const pc = s.pct >= 80 ? "var(--green)" : s.pct >= 50 ? "var(--gold)" : "var(--red)";
              return (
                <div key={dk.id} style={{ background: "linear-gradient(135deg,rgba(13,20,34,.97),rgba(9,14,24,.97))", border: "1px solid var(--bdr)", borderRadius: 18, padding: 22, position: "relative", overflow: "hidden", transition: "transform .2s,box-shadow .2s,border-color .2s", cursor: "default" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 20px 56px rgba(0,0,0,.55)"; e.currentTarget.style.borderColor = "var(--bdr2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = "var(--bdr)"; }}>
                  {/* glow */}
                  <div style={{ position: "absolute", top: 0, right: 0, width: 110, height: 110, background: `radial-gradient(circle at top right,${s.pct >= 80 ? "rgba(74,222,130,.05)" : "rgba(242,192,68,.05)"} 0%,transparent 70%)`, borderRadius: "0 18px 0 0", pointerEvents: "none" }} />
                  {/* header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
                        <span style={{ fontSize: 20 }}>{dk.emoji || "📘"}</span>
                        <div style={{ fontFamily: "var(--font-serif)", fontSize: 16, fontWeight: 700, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{dk.title}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                        <Tag label={dk.subject || "General"} color="violet" />
                        <span style={{ fontSize: 12, color: "var(--dim)" }}>{s.total} cards</span>
                      </div>
                    </div>
                    <div style={{ position: "relative", flexShrink: 0, marginLeft: 8 }}>
                      <Ring pct={s.pct} sz={56} stroke={4} color={pc} />
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: pc }}>{s.pct}%</div>
                    </div>
                  </div>
                  {/* progress bar */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 12 }}>
                      <span style={{ color: "var(--dim)" }}>Mastery</span>
                      <span style={{ color: pc, fontWeight: 700 }}>{s.pct}%</span>
                    </div>
                    <Bar pct={s.pct} color={pc} h={5} />
                  </div>
                  {/* mini stats */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 7, marginBottom: 14 }}>
                    {[["Due", s.due, s.due > 0 ? "var(--gold)" : "var(--dim)"], ["Weak", s.weak, s.weak > 0 ? "var(--red)" : "var(--dim)"], ["Done", s.mastered, "var(--green)"]].map(([l, val, c]) => (
                      <div key={l} style={{ background: "rgba(255,255,255,.03)", borderRadius: 8, padding: "8px 4px", textAlign: "center" }}>
                        <div style={{ fontSize: 17, fontWeight: 700, color: c }}>{val}</div>
                        <div style={{ fontSize: 9, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em", marginTop: 2 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                  {dk.lastStudied && <p style={{ fontSize: 11, color: "var(--dim)", marginBottom: 12 }}>🔥 Last studied {fmtDate(dk.lastStudied)}</p>}
                  {/* actions */}
                  <div style={{ display: "flex", gap: 8 }}>
                    <Button onClick={() => onStudy(dk)} full sm style={{ padding: "9px 12px" }}>
                      {s.due > 0 ? `▶ Study (${s.due} due)` : "▶ Study All"}
                    </Button>
                    <Button variant="outline" onClick={() => onDeckDetail(dk)} sm style={{ padding: "9px 12px", flexShrink: 0 }}>Detail</Button>
                    <button className="del-btn" onClick={() => setConfirm(dk.id)}>×</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <PH n={3} style={{ fontSize: 22, marginBottom: 8 }}>Delete this deck?</PH>
          <p style={{ color: "var(--sub)", fontSize: 14, marginBottom: 22 }}>All cards and progress will be permanently deleted.</p>
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="danger" full onClick={() => { onDelete(confirm); setConfirm(null); }}>Delete permanently</Button>
            <Button variant="outline" full onClick={() => setConfirm(null)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
