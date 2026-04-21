/**
 * Memoria — API Layer (Groq)
 * Model  : llama-3.3-70b-versatile
 * Endpoint: https://api.groq.com/openai/v1/chat/completions
 *
 * NOTE: Groq supports CORS from localhost (dev) and any deployed origin.
 *       The API key is read from VITE_GROQ_API_KEY in your .env file.
 */

const GROQ_URL   = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

// ─── Core Groq caller ─────────────────────────────────────────────────────────

/**
 * Send a prompt to Groq and return the text response.
 * Automatically retries up to 3 times on 429 rate-limit errors.
 */
async function callGroq(prompt, maxTokens = 1000, retries = 3) {
  // Read key from Vite environment (set in .env as VITE_GROQ_API_KEY)
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey || apiKey.trim() === "" || apiKey === "your_groq_api_key_here") {
    throw new Error(
      "Groq API key is missing.\n" +
      "Open your .env file and set: VITE_GROQ_API_KEY=gsk_..."
    );
  }

  for (let attempt = 0; attempt < retries; attempt++) {
    let res;
    try {
      res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type":  "application/json",
        },
        body: JSON.stringify({
          model:       GROQ_MODEL,
          messages:    [{ role: "user", content: prompt }],
          max_tokens:  maxTokens,
          temperature: 0.3,
        }),
      });
    } catch (networkErr) {
      // Fetch itself failed (network down, CORS block, etc.)
      if (attempt === retries - 1) {
        throw new Error(
          "Network error — could not reach Groq.\n" +
          "Check your internet connection. If running inside Claude.ai, " +
          "run the app locally with `npm run dev` instead."
        );
      }
      await wait(2000 * (attempt + 1));
      continue;
    }

    if (res.status === 429) {
      const delay = (attempt + 1) * 8000;
      console.warn(`Groq rate limited — waiting ${delay / 1000}s before retry ${attempt + 1}/${retries}`);
      await wait(delay);
      continue;
    }

    if (res.status === 401) {
      const body = await res.text();
      throw new Error(
        "Invalid Groq API key (401 Unauthorized).\n" +
        "Get a free key at console.groq.com → API Keys.\n" +
        "Set it in .env as VITE_GROQ_API_KEY=gsk_...\n\n" +
        `Server said: ${body.slice(0, 200)}`
      );
    }

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Groq API error (${res.status}): ${body.slice(0, 300)}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Groq returned an empty response. Try again.");
    return content;
  }

  throw new Error("Groq failed after 3 retries. Please try again in a moment.");
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Robust JSON array parser ─────────────────────────────────────────────────

/**
 * Extracts a JSON array from raw LLM output.
 * Tries 4 strategies to handle any response format.
 */
function parseJsonArray(raw) {
  if (!raw || typeof raw !== "string") throw new Error("Empty AI response.");

  const strategies = [
    // 1. Direct parse — model returned pure JSON
    () => {
      const a = JSON.parse(raw.trim());
      if (Array.isArray(a) && a.length > 0) return a;
    },
    // 2. Extract first [...] block
    () => {
      const m = raw.match(/\[[\s\S]*\]/);
      if (m) {
        const a = JSON.parse(m[0]);
        if (Array.isArray(a) && a.length > 0) return a;
      }
    },
    // 3. Strip markdown fences first, then extract
    () => {
      const clean = raw
        .replace(/```(?:json)?/gi, "")
        .replace(/```/g, "")
        .trim();
      const m = clean.match(/\[[\s\S]*\]/);
      if (m) {
        const a = JSON.parse(m[0]);
        if (Array.isArray(a) && a.length > 0) return a;
      }
    },
    // 4. Find individual JSON objects containing "question" + "answer"
    () => {
      const objs = [];
      const re = /\{[^{}]*"question"[^{}]*"answer"[^{}]*\}/g;
      let m;
      while ((m = re.exec(raw)) !== null) {
        try { objs.push(JSON.parse(m[0])); } catch (_) {}
      }
      if (objs.length > 0) return objs;
    },
  ];

  for (const fn of strategies) {
    try {
      const result = fn();
      if (result && result.length > 0) return result;
    } catch (_) {}
  }

  throw new Error(
    "Could not parse cards from AI response.\n" +
    "Try again, or shorten your content.\n" +
    `Raw response started with: "${raw.slice(0, 150)}"`
  );
}

// ─── Card Generation ──────────────────────────────────────────────────────────

export async function generateCards(text, subject) {
  const { mkCard } = await import("../utils/helpers.js");

  const prompt =
`You are an expert educator. Generate exactly 10 study flashcards from the content below.

IMPORTANT: Your ENTIRE response must be ONLY a valid JSON array.
Start with [ and end with ]. No other text before or after. No markdown. No explanation.

Each element format:
{"question":"...","answer":"...","type":"definition|concept|rule|example|comparison|misconception","topic":"short topic name"}

Requirements:
- Include all 6 types (mix them)
- Answers: 2-3 clear, educational sentences
- Questions test understanding, not trivial recall
- Group cards into 3-5 coherent topic names
- No duplicate questions

Subject: ${subject || "General"}
Content:
${text.slice(0, 4000)}`;

  const raw  = await callGroq(prompt, 2000);
  const arr  = parseJsonArray(raw);

  return arr.map((c) =>
    mkCard(
      c.question || "?",
      c.answer   || "?",
      c.type     || "concept",
      c.topic    || "General"
    )
  );
}

// ─── Q&A Analysis ─────────────────────────────────────────────────────────────

export async function analyzeWrong(cards) {
  if (!cards.length) return [];

  const prompt =
`You are a tutor helping a student understand their mistakes on flashcards.

For each card below, analyse why students commonly get it wrong.
Return ONLY a JSON array. No markdown. No explanation before or after.

Format: [{"idx":1,"why":"why students get this wrong — 1 clear sentence","tip":"memory trick or mnemonic — 1 sentence"}]

Cards the student got wrong:
${cards.slice(0, 6).map((c, i) => `${i + 1}. Q: "${c.question}"  A: "${c.answer}"`).join("\n")}`;

  try {
    const raw = await callGroq(prompt, 800);
    return parseJsonArray(raw);
  } catch (_) {
    return []; // Analysis is optional — don't crash if it fails
  }
}

// ─── API Health Check ─────────────────────────────────────────────────────────

/**
 * Send a minimal request to Groq to verify the key and connection work.
 * Returns true on success, throws a descriptive Error on failure.
 */
export async function checkApiConnection() {
  const result = await callGroq(
    'Reply with exactly the JSON: {"status":"ok"}',
    20
  );
  // Accept any response that came back without throwing
  return true;
}

// ─── PDF Text Extraction ──────────────────────────────────────────────────────

async function loadPdfJs() {
  if (window.pdfjsLib) return window.pdfjsLib;

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve(window.pdfjsLib);
    };
    script.onerror = () => reject(new Error("Failed to load PDF.js from CDN"));
    document.head.appendChild(script);
  });
}

export async function extractPdfText(file) {
  const lib = await loadPdfJs();
  const buf = await file.arrayBuffer();
  const pdf = await lib.getDocument({ data: buf }).promise;

  let text = "";
  const maxPages = Math.min(pdf.numPages, 25);

  for (let i = 1; i <= maxPages; i++) {
    const page    = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((x) => x.str).join(" ") + "\n";
  }

  if (!text.trim()) {
    throw new Error(
      "No readable text found in this PDF. " +
      "The file may be scanned/image-based. Try pasting the text directly."
    );
  }

  return { text: text.trim(), pages: pdf.numPages };
}
