import { GCard, Bar, Tag, PH } from "../UI/index.jsx";
import Button from "../UI/Button.jsx";

export default function Landing({ onStart, onDemo }) {
  return (
    <div style={{ minHeight: "100vh", overflow: "hidden" }}>
      {/* Background */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(242,192,68,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(242,192,68,.025) 1px,transparent 1px)", backgroundSize: "64px 64px", pointerEvents: "none" }} />
      <div style={{ position: "fixed", top: "12%", right: "8%", width: 520, height: 520, background: "radial-gradient(circle,rgba(242,192,68,.07),transparent 65%)", borderRadius: "50%", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "10%", left: "4%", width: 320, height: 320, background: "radial-gradient(circle,rgba(167,139,250,.06),transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 52px", position: "relative", zIndex: 10 }}>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 800, color: "var(--gold)" }}>📘 Memoria</div>
        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="ghost" onClick={onDemo} sm>View Demo</Button>
          <Button onClick={onStart} sm>Get Started →</Button>
        </div>
      </nav>

      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "56px 40px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 72, alignItems: "center", position: "relative", zIndex: 2 }}>
        <div className="fu">
          <Tag label="Claude AI · SM-2 · XP System · PDF Support" color="violet" />
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(42px,5.5vw,76px)", lineHeight: 1.04, marginTop: 18, fontWeight: 800, letterSpacing: "-.03em" }}>
            Turn any PDF<br />into <em style={{ color: "var(--gold)", fontStyle: "italic" }}>mastery</em>
          </div>
          <p style={{ marginTop: 20, fontSize: 16, color: "var(--sub)", lineHeight: 1.82, maxWidth: 430 }}>
            Upload a PDF or paste notes. Claude AI generates intelligent flashcards. Earn XP, track streaks, and let SM-2 spaced repetition make sure you remember forever.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 36, flexWrap: "wrap" }}>
            <Button onClick={onStart} lg>📄 Upload PDF</Button>
            <Button variant="outline" onClick={onDemo} lg>Try Demo Deck</Button>
          </div>
          <div style={{ marginTop: 28, display: "flex", gap: 22, flexWrap: "wrap" }}>
            {[["🔥", "SM-2 Algorithm"], ["⚡", "XP & Levels"], ["🧠", "Q&A Analysis"], ["📄", "PDF Support"]].map(([ic, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--dim)", fontWeight: 600 }}>
                <span>{ic}</span>{l}
              </div>
            ))}
          </div>
        </div>

        {/* Floating preview cards */}
        <div style={{ position: "relative", height: 440 }}>
          <div style={{ animation: "float 5s ease-in-out infinite", position: "absolute", top: 10, right: 0, width: 300, background: "linear-gradient(145deg,var(--s2),var(--s1))", border: "1px solid var(--bdr2)", borderRadius: 20, padding: 26, boxShadow: "0 28px 80px rgba(0,0,0,.7)" }}>
            <div style={{ fontSize: 10, color: "var(--dim)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Definition · Derivatives</div>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 18, lineHeight: 1.5, fontWeight: 700, marginBottom: 14 }}>What is the Chain Rule?</p>
            <div style={{ height: 1, background: "var(--bdr)", margin: "12px 0" }} />
            <p style={{ fontSize: 13, color: "var(--sub)", lineHeight: 1.68 }}>For h(x)=f(g(x)), h′(x)=f′(g(x))·g′(x). Differentiate the outer function at the inner, then multiply by the inner derivative.</p>
          </div>
          <div style={{ animation: "float 4.2s ease-in-out infinite .7s", position: "absolute", bottom: 44, left: 0, width: 268, background: "linear-gradient(145deg,var(--s3),var(--s2))", border: "1px solid var(--gb)", borderRadius: 18, padding: 20, boxShadow: "0 24px 60px rgba(0,0,0,.7)" }}>
            <div style={{ fontSize: 11, color: "var(--gold)", fontWeight: 700, marginBottom: 10 }}>⚡ XP Earned</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[["✗","Again","var(--red)","var(--r2)","0 XP"],["△","Hard","var(--amber)","var(--am2)","+5 XP"],["✓","Good","var(--green)","var(--gn2)","+10 XP"],["★","Easy","var(--gold)","var(--g2)","+20 XP"]].map(([ic,l,c,bg,xp]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 10px", background: bg, borderRadius: 8 }}>
                  <span style={{ fontSize: 14, color: c }}>{ic}</span>
                  <div>
                    <div style={{ fontSize: 11, color: c, fontWeight: 700 }}>{l}</div>
                    <div style={{ fontSize: 10, color: c }}>{xp}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ animation: "float 5.8s ease-in-out infinite .35s", position: "absolute", top: "44%", left: "28%", width: 155, background: "var(--s2)", border: "1px solid var(--bdr)", borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 11, color: "var(--sub)", marginBottom: 6 }}>Calculus</div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 700, color: "var(--green)" }}>72%</div>
            <Bar pct={72} color="var(--green)" h={4} />
            <div style={{ fontSize: 11, color: "var(--dim)", marginTop: 6 }}>🔥 8-day streak</div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={{ maxWidth: 1140, margin: "80px auto 60px", padding: "0 40px", position: "relative", zIndex: 2 }}>
        <div style={{ height: 1, background: "linear-gradient(90deg,transparent,var(--bdr2),transparent)", marginBottom: 56 }} />
        <PH n={2} style={{ fontSize: 36, textAlign: "center", marginBottom: 44 }}>How it works</PH>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22 }}>
          {[{ n: "01", t: "Upload PDF or paste text", d: "Drop any PDF — extracts text from up to 20 pages automatically. Or paste your lecture notes or textbook content directly.", icon: "📄" },
            { n: "02", t: "Claude AI generates cards", d: "Creates definition, rule, example, comparison and misconception cards in seconds — varied and exam-ready.", icon: "🧠" },
            { n: "03", t: "Study, earn XP & master", d: "Rate each card to earn XP and level up. SM-2 schedules reviews. Get AI analysis of every mistake.", icon: "🎯" }].map(({ n, t, d, icon }) => (
            <GCard key={n} style={{ position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -8, right: 14, fontFamily: "var(--font-serif)", fontSize: 80, color: "rgba(242,192,68,.05)", fontWeight: 800, lineHeight: 1 }}>{n}</div>
              <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>{t}</div>
              <p style={{ fontSize: 13, color: "var(--sub)", lineHeight: 1.78 }}>{d}</p>
            </GCard>
          ))}
        </div>
      </div>
    </div>
  );
}
