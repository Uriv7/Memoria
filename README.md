# 📘 Memoria — AI Flashcard Engine

Transform any PDF or study notes into intelligent flashcards using **Groq AI** (llama-3.3-70b-versatile) and SM-2 spaced repetition.

## ⚡ Quick Start (3 steps)

```bash
# 1. Install dependencies
npm install

# 2. Add your Groq API key
cp .env.example .env
# Open .env and set your key:
#   VITE_GROQ_API_KEY=gsk_your_key_here

# 3. Run
npm run dev
```

Open **http://localhost:3000** → Settings → "Test Groq Connection" to verify.

---

## 🔑 Getting a Free Groq API Key

1. Go to **https://console.groq.com/keys**
2. Sign up (free, no credit card)
3. Click **"Create API Key"**
4. Copy the key (starts with `gsk_`)
5. Paste into your `.env` file as `VITE_GROQ_API_KEY=gsk_...`
6. Restart the dev server (`npm run dev`)

---

## ✨ Features

| Feature | Details |
|---|---|
| PDF Upload | Drag & drop, extracts up to 25 pages |
| AI Card Generation | 10 cards: definitions, rules, examples, comparisons, misconceptions |
| SM-2 Algorithm | Schedules reviews like Anki for max retention |
| XP System | Again=0 · Hard=+5 · Good=+10 · Easy=+20 |
| Q&A Analysis | AI explains exactly why you got cards wrong + memory tips |
| Progress | 70-day activity heatmap, topic strength, learning stats |
| Weak Areas | Shows each card's failure reason with attempt history |
| Schedule | 14-day review calendar with XP potential per day |

---

## 📁 Project Structure

```
memoria/
├── .env                          ← YOUR GROQ KEY GOES HERE
├── .env.example                  ← template
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                  entry point
    ├── App.jsx                   root state + routing
    ├── styles/
    │   └── globals.css           CSS variables, animations, responsive layout
    ├── lib/
    │   └── api.js                ★ ALL API calls (Groq + PDF.js)
    ├── utils/
    │   ├── sm2.js                SM-2 algorithm + buildQueue
    │   ├── xp.js                 XP levels + progress calculation
    │   ├── stats.js              deckStats, streak, heatmap, whyWeak
    │   └── helpers.js            uid, toDay, mkCard, sampleDeck
    ├── hooks/
    │   └── useStorage.js         localStorage persistence hook
    └── components/
        ├── Layout/
        │   ├── Sidebar.jsx       desktop left sidebar
        │   └── MobileNav.jsx     mobile bottom navigation
        ├── UI/
        │   ├── index.jsx         GCard, Bar, Tag, Ring, Spinner, StatCard, Modal, PH
        │   ├── Button.jsx        reusable button with variants
        │   └── XPBadge.jsx       level + XP progress bar
        └── views/                11 screens, one file each
            ├── Landing.jsx
            ├── Upload.jsx
            ├── Dashboard.jsx
            ├── DeckOverview.jsx
            ├── Study.jsx
            ├── Summary.jsx
            ├── QAAnalysis.jsx
            ├── Progress.jsx
            ├── WeakAreas.jsx
            ├── Schedule.jsx
            └── Settings.jsx
```

---

## 🛠️ Tech Stack

- **React 18** + **Vite 5**
- **Groq API** — llama-3.3-70b-versatile (free, fast)
- **PDF.js** — Mozilla's PDF renderer (loaded from CDN)
- **SM-2** — spaced repetition algorithm (same as Anki)
- **localStorage** — all data stored in browser (no backend needed)

## 📦 Build for Production

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build
```
