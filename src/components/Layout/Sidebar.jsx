import XPBadge from "../UI/XPBadge.jsx";
import { getTotalXP } from "../../utils/stats.js";

const NAV = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "decks",     icon: "📚", label: "Decks" },
  { id: "progress",  icon: "◎",  label: "Progress" },
  { id: "weak",      icon: "△",  label: "Weak Areas" },
  { id: "schedule",  icon: "📅", label: "Schedule" },
  { id: "settings",  icon: "⚙",  label: "Settings" },
];

export default function Sidebar({ active, onNav, onHome, act }) {
  const xp = getTotalXP(act);
  return (
    <div className="sidebar">
      <button
        onClick={onHome}
        style={{
          fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 800,
          color: "var(--gold)", padding: "0 10px 20px",
          background: "none", border: "none", cursor: "pointer", textAlign: "left",
        }}
      >
        📘 Memoria
      </button>

      <div style={{ padding: "0 4px 16px" }}>
        <XPBadge xp={xp} />
      </div>

      {NAV.map(({ id, icon, label }) => (
        <button
          key={id}
          className={`nav-item${active === id ? " active" : ""}`}
          onClick={() => onNav(id)}
        >
          <span style={{ fontSize: 15, width: 20, textAlign: "center" }}>{icon}</span>
          {label}
        </button>
      ))}

      <div style={{ flex: 1 }} />
      <div style={{ height: 1, background: "var(--bdr)", margin: "8px 0" }} />
      <button className="nav-item" onClick={onHome}>
        <span style={{ fontSize: 13 }}>←</span> Home
      </button>
    </div>
  );
}

export { NAV };
