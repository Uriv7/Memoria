import { deckStats, calcStreak, getTotalXP, getTotalCards, getDayCards, getDayXP, buildTopicMap } from "../../utils/stats.js";
import { getLvl, getNextLvl, lvlProgress } from "../../utils/xp.js";
import { toDay } from "../../utils/helpers.js";
import { cardStatus } from "../../utils/sm2.js";
import XPBadge from "../UI/XPBadge.jsx";
import { GCard, Bar, Tag, StatCard, PH } from "../UI/index.jsx";

function Heatmap({ act }) {
  const days = [];
  for (let i = 69; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = toDay(d);
    days.push({ d: new Date(d), key, cards: getDayCards(act, key), xp: getDayXP(act, key) });
  }
  const COLS = 10;
  const monthLabels = [];
  days.forEach((day, i) => {
    const col = Math.floor(i / 7);
    if (i === 0 || day.d.getDate() === 1) {
      if (!monthLabels.find((m) => m.col === col))
        monthLabels.push({ col, label: day.d.toLocaleDateString("en-US", { month: "short" }) });
    }
  });
  const cc = (n) => n === 0 ? "rgba(255,255,255,.05)" : n < 5 ? "rgba(242,192,68,.3)" : n < 15 ? "rgba(242,192,68,.65)" : "rgba(242,192,68,.95)";
  const DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

  return (
    <div>
      {/* Month labels */}
      <div style={{ display: "flex", marginLeft: 36, marginBottom: 4, position: "relative", height: 16 }}>
        {monthLabels.map(({ col, label }, i) => (
          <div key={i} style={{ position: "absolute", left: col * (14 + 3), fontSize: 10, color: "var(--sub)", fontWeight: 600, whiteSpace: "nowrap" }}>{label}</div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 3 }}>
        {/* Day labels */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3, marginRight: 4 }}>
          {DAY_LABELS.map((l, i) => <div key={i} style={{ height: 14, lineHeight: "14px", fontSize: 9, color: "var(--dim)", width: 28, textAlign: "right" }}>{l}</div>)}
        </div>
        {/* Columns */}
        {Array.from({ length: COLS }, (_, col) => (
          <div key={col} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {Array.from({ length: 7 }, (_, row) => {
              const idx = col * 7 + row;
              const day = days[idx];
              if (!day) return <div key={row} style={{ width: 14, height: 14 }} />;
              const label = `${day.d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}: ${day.cards} cards · ${day.xp} XP`;
              return (
                <div key={row} title={label} style={{ width: 14, height: 14, borderRadius: 3, background: cc(day.cards), cursor: "pointer", transition: "transform .1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.4)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")} />
              );
            })}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        {[["None","rgba(255,255,255,.05)"],["1-4","rgba(242,192,68,.3)"],["5-14","rgba(242,192,68,.65)"],["15+","rgba(242,192,68,.95)"]].map(([l, bg]) => (
          <div key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--dim)" }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: bg }} />{l}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Progress({ decks, act }) {
  const total    = decks.reduce((a, d) => a + (d.cards || []).length, 0);
  const mastered = decks.reduce((a, d) => a + deckStats(d).mastered, 0);
  const learning = decks.reduce((a, d) => a + deckStats(d).learning, 0);
  const weak     = decks.reduce((a, d) => a + deckStats(d).weak, 0);
  const newC     = decks.reduce((a, d) => a + deckStats(d).newC, 0);
  const due      = decks.reduce((a, d) => a + deckStats(d).due, 0);
  const streak   = calcStreak(act);
  const pct      = total ? Math.round(mastered / total * 100) : 0;
  const totalXP  = getTotalXP(act);
  const totalReviewed = getTotalCards(act);
  const lvl      = getLvl(totalXP);
  const next     = getNextLvl(totalXP);
  const lPct     = lvlProgress(totalXP);

  const tmap  = buildTopicMap(decks);
  const tList = Object.entries(tmap).sort((a, b) => (b[1].mastered / Math.max(1, b[1].total)) - (a[1].mastered / Math.max(1, a[1].total)));

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 32 }} className="main-area">
      <PH n={1} style={{ marginBottom: 28 }}>Your Progress</PH>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
        <StatCard icon="🎯" label="Overall Mastery" value={`${pct}%`}     color="var(--gold)"   bg="var(--g2)" />
        <StatCard icon="✓"  label="Cards Mastered"  value={mastered}       color="var(--green)"  bg="var(--gn2)" />
        <StatCard icon="🔥" label="Study Streak"    value={`${streak}d`}  color="var(--amber)"  bg="var(--am2)" />
        <StatCard icon="⚡" label="Total XP"        value={totalXP}        color="var(--violet)" bg="var(--v2)" />
      </div>

      {/* Level progress */}
      <GCard style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <PH n={3} style={{ fontSize: 18 }}>Level & XP Progress</PH>
          <Tag label={lvl.title} color="gold" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--g2)", border: "3px solid var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-serif)", fontSize: 24, fontWeight: 800, color: "var(--gold)", flexShrink: 0 }}>{lvl.lvl}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
              <span style={{ color: lvl.color, fontWeight: 700 }}>Level {lvl.lvl}: {lvl.title}</span>
              <span style={{ color: "var(--dim)" }}>{totalXP} / {next.xp} XP</span>
            </div>
            <Bar pct={lPct} color={lvl.color} h={8} />
            {lvl.lvl < 7 && <p style={{ fontSize: 12, color: "var(--dim)", marginTop: 6 }}>{next.xp - totalXP} XP until Level {next.lvl}: {next.title}</p>}
          </div>
        </div>
        {/* XP guide */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
          {[["✗","Again","0 XP","var(--red)","var(--r2)"],["△","Hard","+5 XP","var(--amber)","var(--am2)"],["✓","Good","+10 XP","var(--green)","var(--gn2)"],["★","Easy","+20 XP","var(--gold)","var(--g2)"]].map(([ic,l,xp,c,bg]) => (
            <div key={l} style={{ background: bg, borderRadius: 9, padding: "9px 8px", textAlign: "center" }}>
              <span style={{ fontSize: 16, color: c }}>{ic}</span>
              <p style={{ fontSize: 11, color: c, fontWeight: 700, marginTop: 3 }}>{l}</p>
              <p style={{ fontSize: 11, color: c, fontWeight: 700 }}>{xp}</p>
            </div>
          ))}
        </div>
      </GCard>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 22 }}>
        {/* Heatmap */}
        <GCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <PH n={3} style={{ fontSize: 18 }}>Activity — Last 70 Days</PH>
            <span style={{ fontSize: 11, color: "var(--dim)" }}>hover for date + cards</span>
          </div>
          <Heatmap act={act} />
          <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(255,255,255,.03)", borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: 16, fontWeight: 700, color: streak > 0 ? "var(--amber)" : "var(--dim)" }}>
              {streak > 0 ? `🔥 ${streak}-day streak!` : "Start your streak today!"}
            </span>
            <span style={{ fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>{totalReviewed} total reviews</span>
          </div>
        </GCard>

        {/* Learning stats */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 16 }}>Learning Stats</PH>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[["Mastered ✓", mastered, "var(--green)"], ["Learning →", learning, "var(--gold)"], ["Weak △", weak, "var(--red)"], ["New ○", newC, "var(--teal)"]].map(([l, v, c]) => (
              <div key={l}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                  <span style={{ color: "var(--sub)" }}>{l}</span>
                  <span style={{ color: c, fontWeight: 700 }}>{v}</span>
                </div>
                <Bar pct={total ? Math.round(v / total * 100) : 0} color={c} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: "12px", background: "rgba(255,255,255,.03)", borderRadius: 9 }}>
            <p style={{ fontSize: 12, color: "var(--dim)", marginBottom: 4 }}>Due Today</p>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 700, color: "var(--gold)" }}>{due}</p>
            <p style={{ fontSize: 11, color: "var(--dim)", marginTop: 2 }}>cards ready to review</p>
          </div>
        </GCard>
      </div>

      {/* Topic Strength */}
      <GCard>
        <PH n={3} style={{ fontSize: 18, marginBottom: 16 }}>Topic Strength</PH>
        {tList.length === 0
          ? <p style={{ color: "var(--dim)", fontSize: 13 }}>No topics yet — start studying to see your breakdown.</p>
          : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {tList.map(([t, d]) => {
                const p = Math.round(d.mastered / Math.max(1, d.total) * 100);
                const c = p >= 80 ? "var(--green)" : p >= 50 ? "var(--gold)" : "var(--red)";
                const strength = p >= 80 ? "Strong" : p >= 50 ? "Medium" : "Weak";
                const strengthColor = p >= 80 ? "green" : p >= 50 ? "amber" : "red";
                return (
                  <div key={t} style={{ padding: "12px 16px", background: "rgba(255,255,255,.02)", borderRadius: 12, border: "1px solid rgba(255,255,255,.04)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{t}</span>
                        <Tag label={strength} color={strengthColor} />
                      </div>
                      <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 12 }}>
                        <span style={{ color: "var(--green)" }}>{d.mastered} mastered</span>
                        {d.weak > 0 && <span style={{ color: "var(--red)" }}>{d.weak} weak</span>}
                        <span style={{ color: c, fontWeight: 700, fontSize: 14 }}>{p}%</span>
                      </div>
                    </div>
                    <Bar pct={p} color={c} h={6} />
                    {p < 50 && d.weak > 0 && (
                      <div style={{ marginTop: 8, padding: "8px 10px", background: "var(--r2)", borderRadius: 8 }}>
                        <span style={{ fontSize: 10, color: "var(--red)", fontWeight: 700 }}>Why struggling: </span>
                        <span style={{ fontSize: 11, color: "var(--sub)" }}>{d.weak} card{d.weak !== 1 ? "s" : ""} repeatedly missed — focus extra review sessions on this topic.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>}
      </GCard>
    </div>
  );
}
