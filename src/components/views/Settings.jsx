import { useState } from "react";
import { calcStreak, getTotalXP, getTotalCards } from "../../utils/stats.js";
import { checkApiConnection } from "../../lib/api.js";
import XPBadge from "../UI/XPBadge.jsx";
import { GCard, PH, Spinner } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export default function Settings({ cfg, onUpdate, onResetAll, act }) {
  const streak     = calcStreak(act);
  const totalXP    = getTotalXP(act);
  const totalCards = getTotalCards(act);

  const [apiStatus, setApiStatus] = useState(null); // null | "checking" | "ok" | "error"
  const [apiMsg,    setApiMsg]    = useState("");

  async function testApi() {
    setApiStatus("checking");
    setApiMsg("");
    try {
      await checkApiConnection();
      setApiStatus("ok");
      setApiMsg("Groq API is working! You can generate flashcards.");
    } catch (e) {
      setApiStatus("error");
      setApiMsg(e.message);
    }
  }

  const sel = {
    width: "100%",
    background: "var(--s2)",
    border: "1px solid var(--bdr2)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "var(--text)",
    fontSize: 14,
    fontFamily: "var(--font-sans)",
    outline: "none",
  };

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 32 }} className="main-area">
      <PH n={1} style={{ marginBottom: 28 }}>Settings</PH>

      <div style={{ maxWidth: 580, display: "flex", flexDirection: "column", gap: 20 }}>

        {/* ── API Connection ─────────────────────────────────────────── */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 12 }}>Groq API Connection</PH>

          {/* Key info */}
          <div style={{ background: "var(--s2)", border: "1px solid var(--bdr)", borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>API Key</span>
              <span style={{ fontSize: 11, color: "var(--sub)" }}>from .env → VITE_GROQ_API_KEY</span>
            </div>
            <code style={{ fontSize: 13, color: "var(--teal)", letterSpacing: ".02em" }}>
              {import.meta.env.VITE_GROQ_API_KEY
                ? `${import.meta.env.VITE_GROQ_API_KEY.slice(0, 8)}${"•".repeat(20)}${import.meta.env.VITE_GROQ_API_KEY.slice(-6)}`
                : "⚠ Not set — add VITE_GROQ_API_KEY to your .env file"}
            </code>
          </div>

          <p style={{ fontSize: 13, color: "var(--sub)", marginBottom: 16, lineHeight: 1.65 }}>
            Memoria uses <strong style={{ color: "var(--text)" }}>Groq</strong> with model{" "}
            <code style={{ background: "var(--s3)", padding: "1px 6px", borderRadius: 4, fontSize: 12, color: "var(--teal)" }}>
              llama-3.3-70b-versatile
            </code>{" "}
            for flashcard generation and Q&A analysis.
            <br />
            Free tier: ~14,400 requests/day · No credit card required.
          </p>

          {/* Test button */}
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <Button variant="outline" onClick={testApi} disabled={apiStatus === "checking"}>
              {apiStatus === "checking" ? <><Spinner /> Testing…</> : "🔌 Test Groq Connection"}
            </Button>
            {apiStatus === "ok" && (
              <span style={{ color: "var(--green)", fontSize: 13, fontWeight: 600 }}>✓ {apiMsg}</span>
            )}
            {apiStatus === "error" && (
              <span style={{ color: "var(--red)", fontSize: 13 }}>✗ {apiMsg}</span>
            )}
          </div>

          {apiStatus === "error" && (
            <div style={{ marginTop: 14, background: "var(--r2)", border: "1px solid rgba(248,113,113,.2)", borderRadius: 10, padding: "12px 16px" }}>
              <p style={{ fontSize: 12, color: "var(--red)", fontWeight: 700, marginBottom: 6 }}>How to fix:</p>
              <ol style={{ fontSize: 12, color: "var(--sub)", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                <li>Go to <strong style={{ color: "var(--text)" }}>console.groq.com → API Keys</strong></li>
                <li>Create a new key (free)</li>
                <li>Open your <code style={{ background: "var(--s3)", padding: "1px 4px", borderRadius: 3 }}>.env</code> file</li>
                <li>Set <code style={{ background: "var(--s3)", padding: "1px 4px", borderRadius: 3 }}>VITE_GROQ_API_KEY=gsk_your_key_here</code></li>
                <li>Restart the dev server: <code style={{ background: "var(--s3)", padding: "1px 4px", borderRadius: 3 }}>npm run dev</code></li>
              </ol>
            </div>
          )}
        </GCard>

        {/* ── Study Preferences ──────────────────────────────────────── */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 18 }}>Study Preferences</PH>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8, fontSize: 11, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em" }}>
                Daily Goal
              </label>
              <select
                style={sel}
                value={cfg.dailyGoal || 20}
                onChange={(e) => onUpdate({ ...cfg, dailyGoal: Number(e.target.value) })}
              >
                {[5, 10, 15, 20, 30, 50, 100].map((v) => (
                  <option key={v} value={v}>{v} cards/day</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8, fontSize: 11, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em" }}>
                Study Mode
              </label>
              <select
                style={sel}
                value={cfg.mode || "due"}
                onChange={(e) => onUpdate({ ...cfg, mode: e.target.value })}
              >
                <option value="due">Due cards first (recommended)</option>
                <option value="weak">Weak cards first</option>
                <option value="new">New cards first</option>
                <option value="random">Random order</option>
              </select>
            </div>
          </div>
        </GCard>

        {/* ── Your Stats ─────────────────────────────────────────────── */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 16 }}>Your Stats</PH>
          <XPBadge xp={totalXP} style={{ marginBottom: 16 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {[
              ["🔥", `${streak}d`,   "Streak",  "var(--amber)"],
              ["⚡", totalXP,        "Total XP", "var(--gold)"],
              ["📚", totalCards,     "Reviews",  "var(--teal)"],
            ].map(([ic, v, l, c]) => (
              <div key={l} style={{ padding: 14, background: "rgba(255,255,255,.03)", borderRadius: 12, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 5 }}>{ic}</div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 700, color: c, marginBottom: 2 }}>{v}</div>
                <div style={{ fontSize: 10, color: "var(--dim)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>{l}</div>
              </div>
            ))}
          </div>
        </GCard>

        {/* ── Danger Zone ────────────────────────────────────────────── */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 6 }}>Danger Zone</PH>
          <p style={{ color: "var(--sub)", fontSize: 13, marginBottom: 16 }}>
            Permanently deletes all decks, XP, and progress.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              if (window.confirm("Delete ALL decks, XP, and progress permanently? This cannot be undone."))
                onResetAll();
            }}
          >
            Reset All Progress & Decks
          </Button>
        </GCard>

        {/* ── About ──────────────────────────────────────────────────── */}
        <GCard>
          <PH n={3} style={{ fontSize: 18, marginBottom: 8 }}>About Memoria</PH>
          <p style={{ color: "var(--sub)", fontSize: 13, lineHeight: 1.85 }}>
            AI generation: <strong style={{ color: "var(--text)" }}>Groq · llama-3.3-70b-versatile</strong><br />
            PDF extraction: <strong style={{ color: "var(--text)" }}>PDF.js (Mozilla)</strong><br />
            Memory scheduling: <strong style={{ color: "var(--text)" }}>SM-2 algorithm</strong> (same as Anki)<br />
            XP rewards: Again = 0 · Hard = +5 · Good = +10 · Easy = +20<br />
            All data stored in browser <code style={{ fontSize: 11 }}>localStorage</code>.
          </p>
        </GCard>

      </div>
    </div>
  );
}
