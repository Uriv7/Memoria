import { toDay } from "../../utils/helpers.js";
import { GCard, Tag, PH } from "../UI/index.jsx";

export default function Schedule({ decks }) {
  const sched = {};
  decks.forEach((dk) =>
    (dk.cards || []).forEach((c) => {
      const due = c.nextReview ? new Date(c.nextReview) : new Date();
      const k = toDay(due <= new Date() ? new Date() : due);
      if (!sched[k]) sched[k] = [];
      sched[k].push({ ...c, deckTitle: dk.title });
    })
  );
  const td = toDay();
  const overdue = Object.entries(sched).filter(([k]) => k < td).flatMap(([, cs]) => cs);
  const days = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const k = toDay(d);
    days.push({
      k, date: d,
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      cards: sched[k] || [],
      isToday: i === 0,
    });
  }

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 32 }} className="main-area">
      <PH n={1} style={{ marginBottom: 6 }}>Review Schedule</PH>
      <p style={{ color: "var(--sub)", fontSize: 14, marginBottom: 26 }}>Your spaced repetition calendar — next 14 days</p>

      {overdue.length > 0 && (
        <GCard style={{ marginBottom: 16, borderColor: "rgba(248,113,113,.25)" }}>
          <PH n={3} style={{ fontSize: 18, color: "var(--red)", marginBottom: 12 }}>⚠ Overdue ({overdue.length} cards)</PH>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 8 }}>
            {overdue.slice(0, 6).map((c) => (
              <div key={c.id} style={{ padding: "9px 12px", background: "var(--r2)", borderRadius: 8 }}>
                <p style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.question}</p>
                <p style={{ fontSize: 10, color: "var(--dim)", marginTop: 2 }}>{c.deckTitle}</p>
              </div>
            ))}
            {overdue.length > 6 && (
              <div style={{ padding: "9px 12px", background: "var(--r2)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <p style={{ fontSize: 12, color: "var(--red)", fontWeight: 700 }}>+{overdue.length - 6} more</p>
              </div>
            )}
          </div>
        </GCard>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {days.map(({ k, date, label, cards: dc, isToday }) => (
          <GCard key={k} style={isToday ? { borderColor: "var(--gb)", background: "linear-gradient(135deg,rgba(242,192,68,.07),rgba(13,20,34,.97))" } : {}}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: dc.length > 0 ? 12 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 16, fontWeight: 700, color: isToday ? "var(--gold)" : "var(--text)" }}>{label}</span>
                  {!isToday && (
                    <span style={{ fontSize: 11, color: "var(--dim)", marginLeft: 8 }}>
                      {date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    </span>
                  )}
                </div>
                {isToday && <Tag label="Today" color="gold" />}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {dc.length > 0 && <span style={{ fontSize: 11, color: "var(--gold)", fontWeight: 700 }}>earn up to +{dc.length * 20} XP</span>}
                <span style={{ fontSize: 14, fontWeight: 700, color: dc.length > 0 ? (isToday ? "var(--gold)" : "var(--text)") : "var(--dim)" }}>
                  {dc.length} card{dc.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            {dc.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {dc.slice(0, 5).map((c) => (
                  <div key={c.id} style={{ padding: "5px 11px", background: "rgba(255,255,255,.03)", borderRadius: 7 }}>
                    <span style={{ fontSize: 12, color: "var(--sub)" }}>{c.question.slice(0, 44)}{c.question.length > 44 ? "…" : ""}</span>
                  </div>
                ))}
                {dc.length > 5 && (
                  <div style={{ padding: "5px 11px", background: "rgba(255,255,255,.03)", borderRadius: 7 }}>
                    <span style={{ fontSize: 12, color: "var(--dim)" }}>+{dc.length - 5} more</span>
                  </div>
                )}
              </div>
            )}
          </GCard>
        ))}
      </div>
    </div>
  );
}
