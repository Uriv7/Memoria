import { useState, useRef } from "react";
import { generateCards, extractPdfText } from "../../lib/api.js";
import { uid } from "../../utils/helpers.js";
import Button from "../UI/Button.jsx";
import { Spinner } from "../UI/index.jsx";

export default function Upload({ onBack, onCreated }) {
  const [title, setTitle]     = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText]       = useState("");
  const [fileInfo, setFileInfo] = useState(null);
  const [drag, setDrag]       = useState(false);
  const [step, setStep]       = useState("idle"); // idle | extracting | generating | error
  const [err, setErr]         = useState("");
  const fileRef = useRef();

  async function handleFile(f) {
    if (!f || f.type !== "application/pdf") { setErr("Please select a .pdf file."); return; }
    setErr(""); setStep("extracting");
    try {
      const { text: t, pages } = await extractPdfText(f);
      setText(t);
      setFileInfo({ name: f.name, pages, chars: t.length });
      if (!title)
        setTitle(f.name.replace(/\.pdf$/i, "").replace(/[-_]/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()).slice(0, 60));
      setStep("idle");
    } catch (e) {
      setErr(e.message);
      setStep("error");
    }
  }

  async function generate() {
    if (!text.trim()) { setErr("Please add content — upload a PDF or paste text."); return; }
    if (text.trim().length < 80) { setErr("Content too short — paste at least a paragraph."); return; }
    setErr(""); setStep("generating");
    try {
      const cards = await generateCards(text, subject);
      onCreated({
        id: uid(), title: title.trim() || "New Deck",
        subject: subject.trim() || "General", emoji: "📘",
        createdAt: new Date().toISOString(), lastStudied: null, cards,
      });
    } catch (e) {
      setErr(e.message);
      setStep("error");
    }
  }

  const isLoading = step === "extracting" || step === "generating";
  const phaseMsg  = step === "extracting" ? "Extracting PDF text…" : "Generating cards with Claude AI…";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Breadcrumb */}
      <div style={{ padding: "18px 32px", borderBottom: "1px solid var(--bdr)", display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--dim)", cursor: "pointer", fontSize: 22 }}>‹</button>
        <span style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 800, color: "var(--gold)" }}>📘 Memoria</span>
        <span style={{ color: "var(--dim)" }}>/</span>
        <span style={{ color: "var(--sub)", fontSize: 14 }}>New Deck</span>
      </div>

      <div style={{ maxWidth: 680, width: "100%", margin: "0 auto", padding: "42px 24px", flex: 1 }} className="fu">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 36, fontWeight: 800, marginBottom: 6, letterSpacing: "-.02em" }}>
          Create a new deck
        </div>
        <p style={{ color: "var(--sub)", fontSize: 15, marginBottom: 36 }}>
          Upload a PDF or paste your study material — AI generates the cards.
        </p>

        {/* Drop zone */}
        <div
          className={`drop-zone${drag ? " over" : ""}${fileInfo ? " filled" : ""}`}
          style={{ marginBottom: 22 }}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => { if (!fileInfo && !isLoading) fileRef.current?.click(); }}
        >
          <input ref={fileRef} type="file" accept=".pdf,application/pdf" style={{ display: "none" }}
            onChange={(e) => { handleFile(e.target.files[0]); e.target.value = ""; }} />
          {step === "extracting"
            ? <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Spinner sz={32} />
                <p style={{ color: "var(--gold)", fontWeight: 700, fontSize: 15 }}>Extracting PDF text…</p>
              </div>
            : fileInfo
              ? <div>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📄</div>
                  <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{fileInfo.name}</p>
                  <p style={{ color: "var(--sub)", fontSize: 13 }}>
                    {fileInfo.pages} pages · {(fileInfo.chars / 1000).toFixed(1)}k chars extracted
                  </p>
                  <p style={{ color: "var(--green)", fontSize: 13, marginTop: 8, fontWeight: 700 }}>
                    ✓ Text extracted — ready to generate
                  </p>
                  <button
                    onClick={(e) => { e.stopPropagation(); setFileInfo(null); setText(""); setStep("idle"); fileRef.current?.click(); }}
                    style={{ marginTop: 12, background: "none", border: "1px solid var(--bdr2)", borderRadius: 8, color: "var(--sub)", cursor: "pointer", padding: "5px 14px", fontSize: 12, fontFamily: "var(--font-sans)" }}
                  >
                    Change file
                  </button>
                </div>
              : <div>
                  <div style={{ fontSize: 44, marginBottom: 12 }}>☁</div>
                  <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Drag & Drop PDF here</p>
                  <p style={{ color: "var(--sub)", fontSize: 14, marginBottom: 4 }}>or click to browse</p>
                  <p style={{ color: "var(--dim)", fontSize: 12 }}>Up to 20 pages · text extracted automatically</p>
                </div>}
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
          <div style={{ flex: 1, height: 1, background: "var(--bdr)" }} />
          <span style={{ fontSize: 11, color: "var(--dim)", fontWeight: 700, letterSpacing: ".1em" }}>OR PASTE TEXT</span>
          <div style={{ flex: 1, height: 1, background: "var(--bdr)" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[{ l: "Deck Name", v: title, s: setTitle, p: "e.g. Photosynthesis — Ch. 4" },
              { l: "Subject (optional)", v: subject, s: setSubject, p: "e.g. Biology, History…" }].map(({ l, v, s, p }) => (
              <div key={l}>
                <label style={{ display: "block", marginBottom: 7, fontSize: 11, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em" }}>{l}</label>
                <input className="inp" value={v} onChange={(e) => s(e.target.value)} placeholder={p} />
              </div>
            ))}
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 7, fontSize: 11, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em" }}>
              Your Content <span style={{ color: "var(--red)" }}>*</span>
            </label>
            <textarea className="inp" style={{ height: 200, resize: "vertical", lineHeight: 1.72 }}
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder={"Paste lecture notes, a textbook excerpt, or any study material here…\n\nTip: More detailed content = better flashcards."} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 12, color: "var(--dim)" }}>
              <span>Paste at least a paragraph</span>
              {text.length > 0 && (
                <span style={{ color: text.length >= 100 ? "var(--green)" : "var(--amber)" }}>
                  {(text.length / 1000).toFixed(1)}k chars {text.length >= 100 ? "✓" : "(need more)"}
                </span>
              )}
            </div>
          </div>

          {isLoading && (
            <div style={{ background: "var(--g2)", border: "1px solid var(--gb)", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
              <Spinner sz={22} />
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, color: "var(--gold)", marginBottom: 2 }}>{phaseMsg}</p>
                {step === "generating" && <p style={{ fontSize: 12, color: "var(--sub)" }}>Claude AI is building 10 cards — usually 5–15 seconds…</p>}
              </div>
            </div>
          )}

          {err && (
            <div style={{ background: "var(--r2)", border: "1px solid rgba(248,113,113,.25)", borderRadius: 12, padding: "14px 18px" }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: "var(--red)", marginBottom: 4 }}>⚠ Something went wrong</p>
              <p style={{ fontSize: 13, color: "rgba(248,113,113,.85)", lineHeight: 1.6 }}>{err}</p>
              <button onClick={() => { setErr(""); setStep("idle"); }}
                style={{ marginTop: 8, background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: 12, textDecoration: "underline", padding: 0, fontFamily: "var(--font-sans)" }}>
                Dismiss and try again
              </button>
            </div>
          )}

          <Button onClick={generate} disabled={isLoading || !text.trim()} full style={{ padding: "15px", fontSize: 15 }}>
            {isLoading ? <><Spinner />{phaseMsg}</> : "✦ Generate Flashcards with AI"}
          </Button>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--dim2)" }}>
            Powered by Claude AI · SM-2 spaced repetition · XP reward system
          </p>
        </div>
      </div>
    </div>
  );
}
