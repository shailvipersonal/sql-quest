/* SQL Quest — main app: boot, navigation, game state, rating & visualizer wiring. */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const view = document.getElementById("view");
  const loader = document.getElementById("loader");
  const loaderMsg = document.getElementById("loaderMsg");

  // ---------- persistent game state ----------
  const STATE_KEY = "sqlquest_state_v1";
  const state = loadState();
  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(STATE_KEY));
      if (s && typeof s === "object") return Object.assign(defaults(), s);
    } catch (_) {}
    return defaults();
  }
  function defaults() { return { xp: 0, streak: 0, solved: {}, badges: [], datasetSize: "small" }; }
  function saveState() { localStorage.setItem(STATE_KEY, JSON.stringify(state)); refreshTopbar(); }

  function refreshTopbar() {
    $("#xpValue").textContent = state.xp;
    $("#streakValue").textContent = state.streak;
    $("#badgeCount").textContent = state.badges.length;
  }

  // ---------- boot ----------
  async function boot() {
    refreshTopbar();
    $("#datasetSize").value = state.datasetSize;
    try {
      await SQLQuest.db.loadDataset(state.datasetSize, (m) => (loaderMsg.textContent = m));
      booted = true;
      loader.classList.add("hidden");
      // if the user navigated to a theory tab while loading, keep them there
      if (current.view !== "interview" && current.view !== "concepts") renderHome();
    } catch (e) {
      loaderMsg.textContent = "Failed to load: " + (e.message || e) +
        " — check your internet connection (the SQL engine downloads once from a CDN).";
    }
  }

  $("#datasetSize").addEventListener("change", async (e) => {
    state.datasetSize = e.target.value; saveState();
    loader.classList.remove("hidden");
    loaderMsg.textContent = "Rebuilding dataset…";
    await SQLQuest.db.loadDataset(state.datasetSize, (m) => (loaderMsg.textContent = m));
    loader.classList.add("hidden");
    if (current.view === "question") openQuestion(current.qid);
    else if (current.view === "level") openLevel(current.level);
    else renderHome();
    toast("Dataset switched to " + state.datasetSize);
  });

  $("#brandHome").addEventListener("click", () => goTab("practice"));

  // ---------- router-ish ----------
  const current = { view: "home", level: null, qid: null };
  let booted = false;

  // ---------- top tabs ----------
  function setActiveTab(tab) {
    document.querySelectorAll("#tabs .tab-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tab));
  }

  function goTab(tab) {
    if (tab === "practice") {
      setActiveTab("practice");
      if (booted) renderHome();
      else { current.view = "home"; loader.classList.remove("hidden"); }
    } else {
      loader.classList.add("hidden");
      const cfg = SQLQuest.theory.tabConfig(tab);
      renderQA(cfg);
    }
  }

  document.querySelectorAll("#tabs .tab-btn").forEach((b) =>
    b.addEventListener("click", () => goTab(b.dataset.tab)));

  // ---------- HOME ----------
  function renderHome() {
    current.view = "home";
    setActiveTab("practice");
    const levels = SQLQuest.questions.levels;
    const counts = SQLQuest.db.rowCounts();
    const totalRows = Object.values(counts).reduce((a, b) => a + b, 0);

    const cards = Object.values(levels).map((lv) => {
      const total = lv.questions.length;
      const done = lv.questions.filter((q) => state.solved[q.id]).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      return `
        <div class="level-card" data-level="${lv.key}">
          <div class="emoji">${lv.emoji}</div>
          <h3>${lv.name}</h3>
          <p>${lv.blurb}</p>
          <div class="meta"><span>${done}/${total} solved</span><span>${pct}%</span></div>
          <div class="progress"><span style="width:${pct}%"></span></div>
        </div>`;
    }).join("");

    view.innerHTML = `
      <section class="hero">
        <h1>Learn SQL by <span class="grad">playing</span>.</h1>
        <p>Real SQLite running in your browser, a live query editor, and an animated step-by-step engine that shows exactly what your query does — table by table.</p>
        <p style="font-size:13px">Loaded <b>${totalRows.toLocaleString()}</b> rows across ${Object.keys(counts).length} tables (${state.datasetSize}).</p>
      </section>
      <section class="levels">${cards}</section>
      <section class="home-features">
        <div class="feature"><div class="fi">🎮</div><h4>Gamified</h4><p>Earn XP &amp; stars, build streaks, unlock badges.</p></div>
        <div class="feature"><div class="fi">🎬</div><h4>See it run</h4><p>Watch inner queries, joins &amp; filters animate step by step.</p></div>
        <div class="feature"><div class="fi">💡</div><h4>Tips + real use cases</h4><p>Each task explains the keywords and where it's used at work.</p></div>
        <div class="feature"><div class="fi">⭐</div><h4>Instant rating</h4><p>Your answer is checked against the dataset and scored.</p></div>
      </section>`;

    view.querySelectorAll(".level-card").forEach((el) =>
      el.addEventListener("click", () => openLevel(el.dataset.level)));
  }

  // ---------- LEVEL (question list) ----------
  function openLevel(levelKey) {
    current.view = "level"; current.level = levelKey;
    const lv = SQLQuest.questions.levels[levelKey];
    const cards = lv.questions.map((q) => {
      const rec = state.solved[q.id];
      const tags = q.tags.map((t) => `<span class="tag">${t}</span>`).join("");
      return `
        <div class="q-card" data-qid="${q.id}">
          <div class="qid">${q.id} ${rec ? `· <span class="done">solved</span> <span class="stars">${"★".repeat(rec.stars)}</span>` : ""}</div>
          <h4>${q.title}</h4>
          <div class="tags">${tags}</div>
        </div>`;
    }).join("");

    view.innerHTML = `
      <div class="crumbs"><a id="bcHome">Home</a> / ${lv.emoji} ${lv.name}</div>
      <h2 style="margin:0 0 4px">${lv.emoji} ${lv.name} — ${lv.questions.length} challenges</h2>
      <p style="color:var(--muted);margin:0 0 18px">${lv.blurb}</p>
      <div class="q-grid">${cards}</div>`;

    $("#bcHome").addEventListener("click", renderHome);
    view.querySelectorAll(".q-card").forEach((el) =>
      el.addEventListener("click", () => openQuestion(el.dataset.qid)));
  }

  // ---------- QUESTION workspace ----------
  let cm = null;        // current editor
  let vizState = null;  // { steps, idx, playing }

  function openQuestion(qid) {
    current.view = "question"; current.qid = qid;
    const q = SQLQuest.questions.byId(qid);
    const lv = SQLQuest.questions.levels[q.level];

    const keywords = explainKeywords(q.solution);
    view.innerHTML = `
      <div class="crumbs"><a id="bcHome">Home</a> / <a id="bcLevel">${lv.emoji} ${lv.name}</a> / ${q.id}</div>
      <div class="workspace">
        <div>
          <div class="panel prompt-box">
            <div class="qid" style="color:var(--muted);font-size:12px">${q.id} · ${lv.name}</div>
            <div class="q-title">${q.title}</div>
            <div class="desc">${q.prompt}</div>
            <div class="section-label">💡 Tip &amp; trick</div>
            <div class="callout tip">${q.tip}</div>
            <div class="section-label">🏢 Real-world use case</div>
            <div class="callout usecase">${q.useCase}</div>
            <div class="section-label">🔑 Keywords in this solution</div>
            <div>${keywords}</div>
          </div>
          <div class="panel" style="margin-top:16px">
            <h3>📚 Schema</h3>
            <div class="schema-list">${schemaHtml()}</div>
          </div>
        </div>

        <div>
          <div class="panel editor-area">
            <h3>Your SQL <span style="float:right;font-weight:400;color:var(--muted);font-size:12px">Ctrl+Enter to run</span></h3>
            <div id="cmHost"></div>
            <div class="toolbar">
              <button class="btn" id="runBtn">▶ Run</button>
              <button class="btn accent" id="checkBtn">✓ Check &amp; Rate</button>
              <button class="btn ghost" id="resetBtn">↺ Reset</button>
              <button class="btn gold" id="revealBtn">👁 Reveal solution</button>
            </div>
            <div id="results"></div>
          </div>

          <div class="panel viz">
            <h3>🎬 Step-by-step — watch the query execute</h3>
            <div class="viz-controls">
              <button class="btn ghost" id="vizPrev">◀ Prev</button>
              <button class="btn" id="vizPlay">▶ Play all</button>
              <button class="btn ghost" id="vizNext">Next ▶</button>
              <div class="step-dots" id="vizDots"></div>
            </div>
            <div class="viz-stage">
              <div class="viz-narration" id="vizNarration">Press <b>Play all</b> to watch this query build its result one stage at a time.</div>
              <div class="viz-tables" id="vizTables"></div>
            </div>
            <p style="color:var(--muted);font-size:12px;margin:8px 0 0">By default this animates the model solution. Click <b>Visualize my query</b> after running to step through your own.</p>
            <button class="btn ghost" id="vizMine" style="margin-top:8px">Visualize my query</button>
          </div>
        </div>
      </div>`;

    $("#bcHome").addEventListener("click", renderHome);
    $("#bcLevel").addEventListener("click", () => openLevel(q.level));

    cm = SQLQuest.editor.create($("#cmHost"), q.starter || "");
    cm._onRun = () => doRun(q);

    $("#runBtn").addEventListener("click", () => doRun(q));
    $("#checkBtn").addEventListener("click", () => doCheck(q));
    $("#resetBtn").addEventListener("click", () => { cm.setValue(q.starter || ""); $("#results").innerHTML = ""; });
    $("#revealBtn").addEventListener("click", () => { cm.setValue(q.solution); toast("Solution revealed — try to understand each clause!"); });

    // visualizer
    setupViz(SQLQuest.visualizer.buildSteps(q), "Model solution");
    $("#vizPrev").addEventListener("click", () => stepViz(-1));
    $("#vizNext").addEventListener("click", () => stepViz(1));
    $("#vizPlay").addEventListener("click", playViz);
    $("#vizMine").addEventListener("click", () => {
      const mine = cm.getValue().trim();
      if (!mine) { toast("Write a query first."); return; }
      const fake = Object.assign({}, q, { solution: mine, steps: null });
      setupViz(SQLQuest.visualizer.buildSteps(fake), "Your query");
      toast("Now visualizing YOUR query");
    });
  }

  // ---------- SCRATCH PLAYGROUND (Try in editor) ----------
  function openScratch(sql, title, fromTab) {
    if (!booted) { toast("SQL engine is still loading — try again in a second."); return; }
    current.view = "scratch";
    const tab = fromTab || "interview";
    setActiveTab(tab);
    const tabName = tab === "concepts" ? "Concepts" : "Interview Q&A";

    view.innerHTML = `
      <div class="crumbs"><a id="bcBack">← Back to ${tabName}</a> / 🧪 Playground</div>
      <div class="workspace">
        <div>
          <div class="panel prompt-box">
            <div class="q-title">🧪 Try it yourself</div>
            <div class="desc">${escapeHtml(title)}</div>
            <p style="color:var(--muted);font-size:13px;margin:10px 0 0">Edit and run this query against the live <b>${state.datasetSize}</b> dataset. Nothing is graded here — experiment freely, then use the step-by-step viewer to see how it executes.</p>
          </div>
          <div class="panel" style="margin-top:16px">
            <h3>📚 Schema</h3>
            <div class="schema-list">${schemaHtml()}</div>
          </div>
        </div>

        <div>
          <div class="panel editor-area">
            <h3>Your SQL <span style="float:right;font-weight:400;color:var(--muted);font-size:12px">Ctrl+Enter to run</span></h3>
            <div id="cmHost"></div>
            <div class="toolbar">
              <button class="btn" id="runBtn">▶ Run</button>
              <button class="btn ghost" id="resetBtn">↺ Reset</button>
              <button class="btn gold" id="vizMine2">🎬 Visualize this query</button>
            </div>
            <div id="results"></div>
          </div>

          <div class="panel viz">
            <h3>🎬 Step-by-step — watch the query execute</h3>
            <div class="viz-controls">
              <button class="btn ghost" id="vizPrev">◀ Prev</button>
              <button class="btn" id="vizPlay">▶ Play all</button>
              <button class="btn ghost" id="vizNext">Next ▶</button>
              <div class="step-dots" id="vizDots"></div>
            </div>
            <div class="viz-stage">
              <div class="viz-narration" id="vizNarration">Press <b>Play all</b> to watch this query build its result one stage at a time.</div>
              <div class="viz-tables" id="vizTables"></div>
            </div>
          </div>
        </div>
      </div>`;

    $("#bcBack").addEventListener("click", () => goTab(tab));

    cm = SQLQuest.editor.create($("#cmHost"), sql || "");
    cm._onRun = () => doRun();

    const buildAndShow = () => {
      const mine = cm.getValue().trim();
      const fake = Object.assign({}, { solution: mine, steps: null });
      setupViz(SQLQuest.visualizer.buildSteps(fake), "This query");
    };

    $("#runBtn").addEventListener("click", () => doRun());
    $("#resetBtn").addEventListener("click", () => { cm.setValue(sql || ""); $("#results").innerHTML = ""; });
    $("#vizMine2").addEventListener("click", () => { buildAndShow(); toast("Visualizing this query"); });

    buildAndShow();
    $("#vizPrev").addEventListener("click", () => stepViz(-1));
    $("#vizNext").addEventListener("click", () => stepViz(1));
    $("#vizPlay").addEventListener("click", playViz);

    doRun();
  }

  function doRun(q) {
    const sql = cm.getValue().trim();
    if (!sql) return;
    const res = SQLQuest.db.run(sql);
    const r = $("#results");
    if (res.error) { r.innerHTML = `<div class="msg err">❌ ${escapeHtml(res.error)}</div>`; return; }
    r.innerHTML = `<div class="msg info">Ran in ${res.durationMs} ms · ${res.rows.length} row(s)</div>${resultTable(res)}`;
  }

  function doCheck(q) {
    const sql = cm.getValue().trim();
    if (!sql) { toast("Write a query first."); return; }
    const already = !!state.solved[q.id];
    const g = SQLQuest.rating.grade(q, sql, already);
    const r = $("#results");

    if (!g.correct) {
      state.streak = 0; saveState();
      r.innerHTML = `<div class="msg err">❌ Not quite: ${escapeHtml(g.reason)}</div>` +
        (g.userRes && !g.userRes.error ? resultTable(g.userRes) : "");
      return;
    }

    // success!
    const prevStars = already ? state.solved[q.id].stars : 0;
    state.solved[q.id] = { stars: Math.max(prevStars, g.stars) };
    state.xp += g.xp;
    state.streak += 1;
    awardBadges();
    saveState();

    const notes = g.notes.map((n) => `<li>${n.ok ? "✅" : "🔸"} ${n.text}</li>`).join("");
    r.innerHTML = `
      <div class="msg ok">✅ ${g.reason} ${g.fast ? "⚡ Lightning fast!" : ""}</div>
      <div class="score-card panel" style="margin-top:10px">
        <div class="score-stars">${"★".repeat(g.stars)}${"☆".repeat(5 - g.stars)}</div>
        <div class="score-xp">+${g.xp} XP &nbsp;·&nbsp; ran in ${g.durationMs} ms</div>
        <ul class="score-breakdown">${notes}</ul>
      </div>
      ${resultTable(g.userRes)}`;
    toast(`+${g.xp} XP · ${g.stars}★`);
  }

  // ---------- visualizer control ----------
  function setupViz(steps, label) {
    vizState = { steps, idx: -1, playing: false, label };
    const dots = steps.map((_, i) => `<div class="step-dot" data-i="${i}"></div>`).join("");
    $("#vizDots").innerHTML = dots;
    $("#vizNarration").innerHTML = `<span class="chip">${label}</span> Press <b>Next</b> or <b>Play all</b> to begin. This query has <b>${steps.length}</b> stage(s).`;
    $("#vizTables").innerHTML = "";
  }

  function renderViz() {
    const { steps, idx } = vizState;
    if (idx < 0 || idx >= steps.length) return;
    const step = steps[idx];
    const res = SQLQuest.db.run(step.sql);
    $("#vizNarration").innerHTML =
      `<span class="chip">Step ${idx + 1}/${steps.length} · ${step.clause}</span> <b>${step.title}.</b> ${step.narration}`;
    $("#vizTables").innerHTML = SQLQuest.visualizer.miniTable(res, step.title);
    $("#vizDots").querySelectorAll(".step-dot").forEach((d, i) => {
      d.classList.toggle("active", i === idx);
      d.classList.toggle("done", i < idx);
    });
  }

  function stepViz(dir) {
    if (!vizState) return;
    vizState.idx = Math.max(0, Math.min(vizState.steps.length - 1, vizState.idx + dir));
    renderViz();
  }

  function playViz() {
    if (!vizState) return;
    vizState.idx = -1;
    const tick = () => {
      vizState.idx++;
      if (vizState.idx >= vizState.steps.length) { vizState.idx = vizState.steps.length - 1; return; }
      renderViz();
      if (vizState.idx < vizState.steps.length - 1) setTimeout(tick, 1700);
    };
    tick();
  }

  // ---------- helpers ----------
  function resultTable(res) {
    if (!res.columns.length) return `<div class="msg info">Query ran but returned no columns.</div>`;
    const th = res.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const rows = res.rows.slice(0, 200);
    const trs = rows.map((r) => `<tr>${r.map((v) => `<td>${escapeHtml(v)}</td>`).join("")}</tr>`).join("");
    const more = res.rows.length > 200 ? `<div style="padding:6px;color:var(--muted);font-size:12px">Showing first 200 of ${res.rows.length} rows.</div>` : "";
    return `<div class="result-table-wrap"><table class="rt"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>${more}`;
  }

  function schemaHtml() {
    return SQLQuest.data.SCHEMA.map((t) => {
      const cols = t.columns.map((c) => c.split(/\s+/)[0]).join(", ");
      return `<div class="schema-tbl"><div class="tn" data-tbl="${t.name}">${t.name}</div>
        <div class="cols">${SQLQuest.data.SCHEMA_DOC[t.name] || ""}<br><code>${cols}</code></div></div>`;
    }).join("");
  }

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function explainKeywords(sql) {
    const G = SQLQuest.questions.GLOSSARY;
    const u = sql.toUpperCase();
    const found = [];
    for (const k of Object.keys(G)) {
      const ku = k.toUpperCase();
      let pat = escapeRe(ku);
      // leading word boundary only when the key starts with a letter
      if (/^[A-Z]/.test(ku)) pat = "\\b" + pat;
      // trailing word boundary only when the key ends with a letter (not ")")
      if (/[A-Z]$/.test(ku)) pat = pat + "\\b";
      if (new RegExp(pat).test(u)) found.push(k);
    }
    if (!found.length) return `<div class="callout">Run the step-by-step viewer to see what each part does.</div>`;
    return `<ul class="score-breakdown" style="margin-top:6px">` +
      found.map((k) => `<li><b>${escapeHtml(k)}</b> — ${escapeHtml(G[k])}</li>`).join("") + `</ul>`;
  }

  function escapeHtml(v) {
    if (v === null || v === undefined) return '<span style="color:var(--muted)">NULL</span>';
    return String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // ---------- INTERVIEW Q&A / CONCEPTS tabs ----------
  function renderQA(cfg) {
    current.view = cfg.key;
    setActiveTab(cfg.key);
    const cats = [];
    cfg.items.forEach((i) => { if (!cats.includes(i.category)) cats.push(i.category); });

    const chips = [`<button class="chip-btn active" data-cat="__all">All (${cfg.items.length})</button>`]
      .concat(cats.map((c) => {
        const n = cfg.items.filter((i) => i.category === c).length;
        return `<button class="chip-btn" data-cat="${escapeHtml(c)}">${escapeHtml(c)} (${n})</button>`;
      })).join("");

    view.innerHTML = `
      <section class="hero qa-hero">
        <h1>${cfg.icon} ${escapeHtml(cfg.name)}</h1>
        <p>${cfg.blurb}</p>
      </section>
      <div class="qa-controls">
        <input id="qaSearch" class="qa-search" type="search" placeholder="🔍 Search questions, topics, tags…" />
        <div class="qa-chips" id="qaChips">${chips}</div>
      </div>
      <div id="qaCount" class="qa-count"></div>
      <div id="qaList" class="qa-list"></div>`;

    const listEl = $("#qaList");
    const countEl = $("#qaCount");
    const searchEl = $("#qaSearch");
    let activeCat = "__all";

    const diffClass = (d) => "diff-" + d.toLowerCase().slice(0, 5);
    const typeClass = (t) => "type-" + t.toLowerCase();

    function matches(it) {
      if (activeCat !== "__all" && it.category !== activeCat) return false;
      const q = searchEl.value.trim().toLowerCase();
      if (!q) return true;
      const hay = (it.q + " " + it.category + " " + (it.tags || []).join(" ") +
        " " + it.difficulty + " " + it.type).toLowerCase();
      return hay.includes(q);
    }

    function paint() {
      const items = cfg.items.filter(matches);
      countEl.textContent = `${items.length} question${items.length === 1 ? "" : "s"}`;
      if (!items.length) { listEl.innerHTML = `<div class="callout">No questions match your search.</div>`; return; }
      listEl.innerHTML = items.map((it) => {
        const tags = (it.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
        return `
          <div class="qa-item" data-id="${it.id}">
            <button class="qa-q" type="button">
              <span class="qa-badges">
                <span class="qa-badge ${diffClass(it.difficulty)}">${it.difficulty}</span>
                <span class="qa-badge ${typeClass(it.type)}">${it.type}</span>
              </span>
              <span class="qa-text">${escapeHtml(it.q)}</span>
              <span class="qa-toggle">+</span>
            </button>
            <div class="qa-a" hidden>
              ${it.a}
              ${it.sql ? `<div class="qa-try-wrap"><button class="btn try-btn" data-try="${it.id}">▶ Try in editor</button></div>` : ""}
              <div class="qa-tags">${tags}</div>
            </div>
          </div>`;
      }).join("");
      listEl.querySelectorAll(".try-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const item = cfg.items.find((x) => x.id === btn.dataset.try);
          if (item) openScratch(item.sql, item.q, cfg.key);
        });
      });
      listEl.querySelectorAll(".qa-q").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = btn.closest(".qa-item");
          const ans = item.querySelector(".qa-a");
          const open = !ans.hidden;
          ans.hidden = open;
          item.classList.toggle("open", !open);
          btn.querySelector(".qa-toggle").textContent = open ? "+" : "−";
        });
      });
    }

    $("#qaChips").querySelectorAll(".chip-btn").forEach((b) =>
      b.addEventListener("click", () => {
        activeCat = b.dataset.cat;
        $("#qaChips").querySelectorAll(".chip-btn").forEach((x) => x.classList.toggle("active", x === b));
        paint();
      }));
    searchEl.addEventListener("input", paint);
    paint();
  }

  // ---------- badges & toast ----------
  function awardBadges() {
    const add = (id, label) => { if (!state.badges.includes(id)) { state.badges.push(id); toast(`🏅 Badge unlocked: ${label}`); } };
    const solvedCount = Object.keys(state.solved).length;
    if (solvedCount >= 1) add("first", "First Blood");
    if (solvedCount >= 10) add("ten", "Getting Serious (10 solved)");
    if (state.streak >= 5) add("streak5", "On Fire (5 streak)");
    for (const key in SQLQuest.questions.levels) {
      const lv = SQLQuest.questions.levels[key];
      if (lv.questions.every((q) => state.solved[q.id])) add("clear_" + key, lv.name + " Cleared");
    }
    if (state.xp >= 500) add("xp500", "500 XP Club");
  }

  let toastTimer = null;
  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  boot();
})();
