// GCard — glass card wrapper
export function GCard({ children, style = {}, lift = false }) {
  return (
    <div
      className={lift ? "gl-h" : ""}
      style={{
        background: "linear-gradient(135deg,rgba(13,20,34,.97),rgba(9,14,24,.97))",
        border: "1px solid var(--bdr)", borderRadius: 18,
        padding: 22, ...style,
      }}
    >
      {children}
    </div>
  );
}

// Bar — horizontal progress bar
export function Bar({ pct = 0, color = "var(--gold)", h = 5 }) {
  return (
    <div style={{ width: "100%", height: h, background: "rgba(255,255,255,.06)", borderRadius: h }}>
      <div
        style={{
          width: `${Math.min(100, Math.max(0, pct))}%`,
          height: "100%", background: color, borderRadius: h,
          transition: "width .85s ease",
        }}
      />
    </div>
  );
}

// Tag — status badge
const TAG_COLORS = {
  gold:   ["var(--g2)",  "var(--gold)"],
  violet: ["var(--v2)",  "var(--violet)"],
  green:  ["var(--gn2)", "var(--green)"],
  red:    ["var(--r2)",  "var(--red)"],
  amber:  ["var(--am2)", "var(--amber)"],
  blue:   ["var(--b2)",  "var(--blue)"],
  teal:   ["var(--t2)",  "var(--teal)"],
  dim:    ["rgba(255,255,255,.04)", "var(--sub)"],
};
export function Tag({ label, color = "gold" }) {
  const [bg, c] = TAG_COLORS[color] || TAG_COLORS.gold;
  return (
    <span style={{
      display: "inline-block", padding: "2px 10px", borderRadius: 20,
      fontSize: 10, fontWeight: 700, letterSpacing: ".06em",
      textTransform: "uppercase", whiteSpace: "nowrap",
      background: bg, color: c,
    }}>
      {label}
    </span>
  );
}

// Ring — circular progress ring
export function Ring({ pct = 0, sz = 64, stroke = 4, color = "var(--gold)" }) {
  const r = (sz - stroke * 2) / 2;
  const cir = 2 * Math.PI * r;
  const off = cir * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return (
    <svg width={sz} height={sz} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={stroke} />
      <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={color}
        strokeWidth={stroke} strokeDasharray={cir} strokeDashoffset={off}
        strokeLinecap="round" style={{ transition: "stroke-dashoffset .9s ease" }} />
    </svg>
  );
}

// Spinner
export function Spinner({ sz = 16 }) {
  return (
    <div style={{
      width: sz, height: sz, flexShrink: 0,
      border: "2px solid rgba(255,255,255,.1)",
      borderTopColor: "var(--gold)", borderRadius: "50%",
      animation: "spin .7s linear infinite",
    }} />
  );
}

// StatCard — metric summary
export function StatCard({ icon, label, value, color = "var(--gold)", bg = "var(--g2)" }) {
  return (
    <div style={{ background: bg, border: "1px solid var(--bdr)", borderRadius: 14, padding: "18px 20px" }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: "var(--font-serif)", fontSize: 30, fontWeight: 700, color, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--sub)", marginTop: 4, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

// Modal
export function Modal({ children, onClose }) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.82)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 400, padding: 20 }}
      onClick={onClose}
    >
      <GCard style={{ maxWidth: 400, width: "100%" }} onClick={(e) => e.stopPropagation()}>
        {children}
      </GCard>
    </div>
  );
}

// PH — Playfair Display heading
export function PH({ n = 1, children, style = {} }) {
  return (
    <div style={{
      fontFamily: "var(--font-serif)", fontWeight: 700,
      fontSize: { 1: 30, 2: 20, 3: 18 }[n] || 18,
      letterSpacing: "-.02em", ...style,
    }}>
      {children}
    </div>
  );
}
