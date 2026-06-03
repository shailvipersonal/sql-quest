# 🐉 SQL Quest — Learn SQL as a Game

A free, **100% browser-based** SQL learning game. Real SQLite runs *inside the
browser* (via WebAssembly), so there is **no backend, no database server, and no
hosting cost**. Just static files.

## ✨ Features

- **3 levels** — Beginner 🌱 · Intermediate ⚔️ · Advanced 🐉
- **Live SQL editor** (syntax highlighting, autocomplete, `Ctrl+Enter` to run)
- **Real datasets** you can switch between:
  - Small (fast, ~900 rows)
  - Big (~45K rows)
  - Large (**~200K+ rows**)
- **Instant rating** — your answer is run against the data and compared to the
  model solution, then scored with ⭐ stars + ⚡ XP.
- **Tips & tricks** and **real-world corporate use cases** on every question.
- **🎬 Step-by-step "cartoon"** — watch the query execute one logical stage at a
  time (FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT).
  For subqueries/CTEs it shows the **inner query first, then the outer query**,
  rendering the *real intermediate tables* at each step.
- **Gamification** — XP, streaks, and unlockable badges (saved in your browser).

## 🗂 Project structure

```
sql-quest/
├── index.html          # app shell (loads CDN libs + app scripts)
├── css/styles.css      # game UI styling
├── js/
│   ├── data.js         # dataset schema + deterministic generator (sizes)
│   ├── db.js           # sql.js (SQLite/WASM) init + load + run
│   ├── questions.js    # the question bank (+ keyword glossary)  ← add questions here
│   ├── rating.js       # solution grading (correctness + style → stars/XP)
│   ├── visualizer.js   # the step-by-step execution engine
│   ├── editor.js       # CodeMirror SQL editor
│   └── app.js          # boot, navigation, game state, wiring
├── _test.js            # dev: pure-logic sanity test (node)
└── _sqltest.js         # dev: runs every solution against node:sqlite
```

## ▶️ Run it locally

It's just static files. Easiest options:

**A. Open directly** — double-click `index.html`. (Works because scripts are
loaded as classic `<script>` tags, not ES modules.)

**B. Serve it (recommended)** — any static server, e.g. with VS Code's
"Live Server" extension, or if you ever install Python:

```bash
python -m http.server 8080
# then open http://localhost:8080/sql-quest/
```

> The SQL engine + editor are downloaded once from a public CDN (cdnjs), so the
> first load needs internet. After that everything runs locally in your browser.

## 🚀 Make it live — for FREE

Because it's a static site, every major free host works. Pick one:

### Option 1 — GitHub Pages (free, custom-ish URL)
1. Create a GitHub repo and push the contents of `sql-quest/` to it.
2. Repo → **Settings → Pages** → Source: `Deploy from a branch` → `main` / `root`.
3. Your site goes live at `https://<your-username>.github.io/<repo>/`.

```bash
git init
git add .
git commit -m "SQL Quest"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### Option 2 — Netlify (drag & drop, ~30 seconds)
1. Go to https://app.netlify.com/drop
2. Drag the `sql-quest` folder onto the page. Done — you get a live URL.
   (Connect a repo for auto-deploys on every push.)

### Option 3 — Cloudflare Pages / Vercel
- **Cloudflare Pages**: https://pages.cloudflare.com → connect repo → framework
  preset "None", build command empty, output dir = project root.
- **Vercel**: `vercel` CLI or import the repo; it auto-detects a static site.

All of these have generous **free tiers** and serve `.wasm` with the correct
MIME type automatically.

## ➕ Adding more questions (scaling to 100+ per level)

Open `js/questions.js` and append an object to the relevant level array:

```js
{
  id: "B11",
  level: "beginner",
  title: "Short human title",
  tags: ["WHERE", "LIKE"],
  prompt: "What the learner must do.",
  starter: "SELECT ... ;",          // pre-filled editor text
  tip: "A tip/trick.",
  useCase: "Where this is used at work.",
  solution: "SELECT ... ;",          // canonical answer (used for grading + the cartoon)
  orderMatters: false,               // true if ORDER BY matters for grading
  // OPTIONAL: hand-authored steps (best for subqueries/CTEs).
  // If omitted, the visualizer auto-generates stages from `solution`.
  steps: [ { clause: "WHERE", title: "...", narration: "...", sql: "SELECT ..." } ]
}
```

Run the dev tests after adding questions (needs Node 18+/22):

```bash
node _test.js       # structure + step generation
node _sqltest.js    # actually executes every solution + step on SQLite
```

## 🔒 Privacy
Everything runs on the learner's device. No accounts, no servers, no tracking —
progress is stored in `localStorage` only.
