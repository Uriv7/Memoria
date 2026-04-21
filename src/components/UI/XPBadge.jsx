import { getLvl, getNextLvl, lvlProgress } from "../../utils/xp.js";
import { Bar } from "./index.jsx";

export default function XPBadge({ xp, style = {} }) {
  const lvl = getLvl(xp);
  const next = getNextLvl(xp);
  const pct = lvlProgress(xp);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, ...style }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: "var(--g2)", border: "2px solid var(--gold)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16, flexShrink: 0, fontWeight: 800, color: "var(--gold)",
      }}>
        {lvl.lvl}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: lvl.color, fontWeight: 700 }}>{lvl.title}</span>
          <span style={{ color: "var(--dim)" }}>{xp} XP</span>
        </div>
        <Bar pct={pct} color={lvl.color} h={4} />
        {lvl.lvl < 7 && (
          <div style={{ fontSize: 10, color: "var(--dim2)", marginTop: 3 }}>
            {next.xp - xp} XP until {next.title}
          </div>
        )}
      </div>
    </div>
  );
}
