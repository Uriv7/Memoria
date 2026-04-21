import { useState, useCallback } from "react";
import { useStorage } from "./hooks/useStorage.js";
import { sm2, buildQueue } from "./utils/sm2.js";
import { XP_MAP } from "./utils/xp.js";
import { toDay, sampleDeck } from "./utils/helpers.js";
import { getTotalXP } from "./utils/stats.js";

import Sidebar from "./components/Layout/Sidebar.jsx";
import MobileNav from "./components/Layout/MobileNav.jsx";

import Landing      from "./components/views/Landing.jsx";
import Upload       from "./components/views/Upload.jsx";
import Dashboard    from "./components/views/Dashboard.jsx";
import DeckOverview from "./components/views/DeckOverview.jsx";
import Study        from "./components/views/Study.jsx";
import { Summary }  from "./components/views/Summary.jsx";
import QAAnalysis   from "./components/views/QAAnalysis.jsx";
import Progress     from "./components/views/Progress.jsx";
import WeakAreas    from "./components/views/WeakAreas.jsx";
import Schedule     from "./components/views/Schedule.jsx";
import Settings     from "./components/views/Settings.jsx";

/**
 * Views:
 *   landing  — public home page
 *   upload   — create new deck
 *   app      — main shell (sidebar + content)
 *   study    — focused study session (no sidebar)
 *   summary  — post-session score screen
 *   analysis — Q&A mistake analysis
 *
 * Sub-pages (rendered inside "app" shell):
 *   dashboard | deck | progress | weak | schedule | settings
 */
export default function App() {
  const [view,  setView]  = useState("landing");
  const [sub,   setSub]   = useState("dashboard");

  const [decks, setDecks] = useStorage("decks", []);
  const [cfg,   setCfg]   = useStorage("cfg",   { dailyGoal: 20, mode: "due" });
  const [act,   setAct]   = useStorage("act",   {});

  const [activeDeck,  setActiveDeck]  = useState(null);
  const [queue,       setQueue]       = useState([]);
  const [results,     setResults]     = useState([]);
  const [sessionXP,   setSessionXP]   = useState(0);

  // ── Deck CRUD ──────────────────────────────────────────────────────────────
  function addDeck(d)    { setDecks((prev) => [d, ...prev]); }
  function deleteDeck(id){ setDecks((prev) => prev.filter((d) => d.id !== id)); }
  function updateDeck(d) { setDecks((prev) => prev.map((x) => (x.id === d.id ? d : x))); }

  // ── Study ──────────────────────────────────────────────────────────────────
  function startStudy(deck, mode) {
    const q = buildQueue(deck, mode || cfg.mode);
    if (!q.length) { alert("No cards available to study right now."); return; }
    setActiveDeck(deck);
    setQueue(q);
    setResults([]);
    setSessionXP(0);
    setView("study");
  }

  const finishStudy = useCallback((res) => {
    setResults(res);
    if (!activeDeck) return;

    const xp  = res.reduce((a, r) => a + (r.xp || 0), 0);
    setSessionXP(xp);

    // Record activity for today
    const td = toDay();
    setAct((prev) => {
      const old = prev[td] || { cards: 0, xp: 0 };
      const prevCards = typeof old === "object" ? old.cards || 0 : old;
      const prevXP    = typeof old === "object" ? old.xp    || 0 : 0;
      return { ...prev, [td]: { cards: prevCards + res.length, xp: prevXP + xp } };
    });

    // Apply SM-2 updates to cards
    const updatedDeck = {
      ...activeDeck,
      lastStudied: new Date().toISOString(),
      cards: activeDeck.cards.map((c) => {
        const r = res.find((x) => x.cardId === c.id);
        return r ? sm2(c, r.response) : c;
      }),
    };
    updateDeck(updatedDeck);
    setActiveDeck(updatedDeck);
    setView("summary");
  }, [activeDeck]); // eslint-disable-line

  function goApp(page = "dashboard") { setView("app"); setSub(page); }

  // ── Reset all ──────────────────────────────────────────────────────────────
  function resetAll() { setDecks([]); setAct({}); setSub("dashboard"); }

  // ── Demo deck ─────────────────────────────────────────────────────────────
  function loadDemo() {
    if (!decks.find((d) => d.title === "Intro to Calculus")) addDeck(sampleDeck());
    goApp("dashboard");
  }

  const totalXP = getTotalXP(act);

  // ── Routing ────────────────────────────────────────────────────────────────
  if (view === "landing") return <Landing onStart={() => setView("upload")} onDemo={loadDemo} />;
  if (view === "upload")  return <Upload  onBack={() => setView(decks.length ? "app" : "landing")} onCreated={(d) => { addDeck(d); goApp("dashboard"); }} />;
  if (view === "study" && activeDeck) return <Study deck={activeDeck} cards={queue} onFinish={finishStudy} onExit={() => goApp()} />;

  if (view === "summary" && activeDeck) return (
    <Summary results={results} deck={activeDeck} totalXP={sessionXP}
      onAnalysis={() => setView("analysis")}
      onDashboard={() => goApp()}
      onStudyMore={() => startStudy(activeDeck)} />
  );

  if (view === "analysis" && activeDeck) return (
    <QAAnalysis results={results} cards={activeDeck.cards || []} deck={activeDeck}
      onDone={() => goApp()}
      onStudyMore={() => startStudy(activeDeck)} />
  );

  // ── Main app shell ─────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar active={sub} onNav={setSub} onHome={() => setView("landing")} act={act} />

      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {(sub === "dashboard" || sub === "decks") && (
          <Dashboard
            decks={decks} act={act}
            onNew={() => setView("upload")}
            onStudy={startStudy}
            onDeckDetail={(d) => { setActiveDeck(d); setSub("deck"); }}
            onDelete={deleteDeck}
          />
        )}
        {sub === "deck" && activeDeck && (
          <DeckOverview
            deck={decks.find((d) => d.id === activeDeck.id) || activeDeck}
            onStudy={startStudy}
            onStudyWeak={(d) => startStudy(d, "weak")}
            onBack={() => setSub("dashboard")}
          />
        )}
        {sub === "progress" && <Progress decks={decks} act={act} />}
        {sub === "weak"     && <WeakAreas decks={decks} onStudyWeak={startStudy} />}
        {sub === "schedule" && <Schedule decks={decks} />}
        {sub === "settings" && (
          <Settings cfg={cfg} onUpdate={setCfg} act={act} onResetAll={resetAll} />
        )}
      </div>

      <MobileNav active={sub} onNav={setSub} />
    </div>
  );
}
