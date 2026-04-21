export default function Button({
  children, onClick, variant = "primary",
  disabled, full, sm, lg, style = {},
}) {
  const sizeClass = lg ? "btn-lg" : sm ? "btn-sm" : "btn-md";
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    gap: 7, borderRadius: 10, border: "none", cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "var(--font-sans)", fontWeight: 600, transition: "all .18s",
    whiteSpace: "nowrap", letterSpacing: ".01em",
    width: full ? "100%" : undefined, opacity: disabled ? 0.45 : 1,
  };
  const sizes = {
    "btn-sm": { fontSize: 13, padding: "8px 16px" },
    "btn-md": { fontSize: 14, padding: "11px 22px" },
    "btn-lg": { fontSize: 15, padding: "13px 28px" },
  };
  const variants = {
    primary: { background: "var(--gold)", color: "#06090d" },
    outline: { background: "transparent", color: "var(--text)", border: "1px solid var(--bdr2)" },
    ghost:   { background: "transparent", color: "var(--sub)" },
    danger:  { background: "var(--r2)", color: "var(--red)", border: "1px solid rgba(248,113,113,.22)" },
    teal:    { background: "var(--t2)", color: "var(--teal)", border: "1px solid rgba(48,221,200,.22)" },
    violet:  { background: "var(--v2)", color: "var(--violet)", border: "1px solid rgba(167,139,250,.22)" },
  };
  return (
    <button
      style={{ ...base, ...sizes[sizeClass], ...variants[variant], ...style }}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
