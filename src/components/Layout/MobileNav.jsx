import { NAV } from "./Sidebar.jsx";

export default function MobileNav({ active, onNav }) {
  return (
    <div className="mob-nav">
      {NAV.slice(0, 5).map(({ id, icon, label }) => (
        <button
          key={id}
          className={`mob-btn${active === id ? " active" : ""}`}
          onClick={() => onNav(id)}
        >
          <span style={{ fontSize: 18 }}>{icon}</span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
