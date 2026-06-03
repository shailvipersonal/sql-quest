/* SQL Quest — the step-by-step "cartoon".
   Decomposes a SELECT into logical execution stages (FROM → WHERE → GROUP BY →
   HAVING → SELECT → ORDER BY → LIMIT) and runs each stage on the real DB so the
   learner sees the intermediate result set grow/shrink at every step.
   If a question provides explicit `steps`, those are used verbatim (best for
   subqueries / CTEs where we narrate inner-then-outer). */
window.SQLQuest = window.SQLQuest || {};

(function () {
  const PREVIEW = 6; // rows shown per stage

  // Scan top-level (depth 0, outside quotes) for a keyword; return its index or -1.
  function topLevelIndex(sql, keyword) {
    const upper = sql.toUpperCase();
    let depth = 0, inS = false, inD = false;
    for (let i = 0; i < sql.length; i++) {
      const c = sql[i];
      if (inS) { if (c === "'") inS = false; continue; }
      if (inD) { if (c === '"') inD = false; continue; }
      if (c === "'") { inS = true; continue; }
      if (c === '"') { inD = true; continue; }
      if (c === "(") { depth++; continue; }
      if (c === ")") { depth--; continue; }
      if (depth === 0) {
        // match keyword at a word boundary
        if (upper.startsWith(keyword, i)) {
          const before = i === 0 ? " " : sql[i - 1];
          const after = sql[i + keyword.length] || " ";
          if (/\s|\)/.test(before) && /\s|\(/.test(after)) return i;
        }
      }
    }
    return -1;
  }

  function splitClauses(sql) {
    const clean = sql.trim().replace(/;\s*$/, "");
    const markers = ["SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT"];
    const found = [];
    for (const m of markers) {
      const idx = topLevelIndex(clean, m);
      if (idx >= 0) found.push({ kw: m, idx });
    }
    found.sort((a, b) => a.idx - b.idx);
    const parts = {};
    for (let i = 0; i < found.length; i++) {
      const start = found[i].idx + found[i].kw.length;
      const end = i + 1 < found.length ? found[i + 1].idx : clean.length;
      parts[found[i].kw] = clean.slice(start, end).trim();
    }
    return parts;
  }

  function limited(sql) {
    // strip a trailing semicolon first, otherwise appending LIMIT yields "...; LIMIT n"
    const clean = sql.trim().replace(/;\s*$/, "");
    return topLevelIndex(clean, "LIMIT") >= 0 ? clean : `${clean} LIMIT ${PREVIEW}`;
  }

  // Build stages for a plain (non-CTE) SELECT.
  function autoSteps(question) {
    const sql = question.solution;
    if (topLevelIndex(sql, "WITH") === 0 || /^\s*WITH/i.test(sql)) return null; // handled by explicit steps / fallback
    // set operators can't be auto-decomposed cleanly — use the single-step fallback
    if (topLevelIndex(sql, "UNION") >= 0 || topLevelIndex(sql, "INTERSECT") >= 0 || topLevelIndex(sql, "EXCEPT") >= 0) return null;
    const p = splitClauses(sql);
    if (!p.FROM) return null;

    const from = p.FROM;
    const hasJoin = /\bJOIN\b/i.test(from);
    const steps = [];

    steps.push({
      clause: hasJoin ? "FROM + JOIN" : "FROM",
      title: hasJoin ? "Combine the tables" : "Read the source table",
      narration: hasJoin
        ? "First SQL builds the working set by JOINing the tables on their matching keys. Each output row stitches together a left-table row with its matching right-table row."
        : "SQL starts at the FROM clause and pulls raw rows from the source table — nothing filtered yet.",
      sql: limited(`SELECT * FROM ${from}`)
    });

    if (p.WHERE) {
      steps.push({
        clause: "WHERE",
        title: "Filter rows",
        narration: `Now WHERE keeps only rows matching: ${p.WHERE}. Rows that fail the test are discarded before anything else happens.`,
        sql: limited(`SELECT * FROM ${from} WHERE ${p.WHERE}`)
      });
    }

    if (p["GROUP BY"]) {
      let g = `SELECT ${p.SELECT} FROM ${from}`;
      if (p.WHERE) g += ` WHERE ${p.WHERE}`;
      g += ` GROUP BY ${p["GROUP BY"]}`;
      if (p.HAVING) g += ` HAVING ${p.HAVING}`;
      steps.push({
        clause: p.HAVING ? "GROUP BY + HAVING" : "GROUP BY",
        title: "Collapse into groups",
        narration: `Rows are bucketed by ${p["GROUP BY"]}, and the aggregates (COUNT/SUM/AVG…) are computed per bucket.` +
          (p.HAVING ? ` Then HAVING drops groups that fail: ${p.HAVING}.` : ""),
        sql: limited(g)
      });
    } else {
      // projection step when no grouping
      let proj = `SELECT ${p.SELECT} FROM ${from}`;
      if (p.WHERE) proj += ` WHERE ${p.WHERE}`;
      steps.push({
        clause: "SELECT",
        title: "Project the columns",
        narration: `SELECT shapes the output, keeping or computing: ${p.SELECT}.`,
        sql: limited(proj)
      });
    }

    if (p["ORDER BY"]) {
      let full = rebuild(p);
      steps.push({
        clause: "ORDER BY",
        title: "Sort the result",
        narration: `Finally ORDER BY ${p["ORDER BY"]} sorts the rows.` + (p.LIMIT ? ` LIMIT ${p.LIMIT} then keeps just the top slice.` : ""),
        sql: limited(full)
      });
    } else {
      steps.push({
        clause: "RESULT",
        title: "Final result",
        narration: "This is the final result the query returns.",
        sql: limited(rebuild(p))
      });
    }
    return steps;
  }

  function rebuild(p) {
    let s = `SELECT ${p.SELECT} FROM ${p.FROM}`;
    if (p.WHERE) s += ` WHERE ${p.WHERE}`;
    if (p["GROUP BY"]) s += ` GROUP BY ${p["GROUP BY"]}`;
    if (p.HAVING) s += ` HAVING ${p.HAVING}`;
    if (p["ORDER BY"]) s += ` ORDER BY ${p["ORDER BY"]}`;
    if (p.LIMIT) s += ` LIMIT ${p.LIMIT}`;
    return s;
  }

  // Parse a `WITH [RECURSIVE] a AS (...), b AS (...) <final>` query into its CTEs.
  // Returns null if it isn't a CTE or can't be parsed safely.
  function parseCtes(sql) {
    const s = sql.trim().replace(/;\s*$/, "");
    const m = /^WITH\s+(RECURSIVE\s+)?/i.exec(s);
    if (!m) return null;
    const recursive = !!m[1];
    let i = m[0].length;
    const ctes = [];
    while (true) {
      const defStart = i;
      // find the top-level "AS" that separates the CTE name from its body
      let depth = 0, inS = false, inD = false, asIdx = -1;
      for (let j = i; j < s.length; j++) {
        const c = s[j];
        if (inS) { if (c === "'") inS = false; continue; }
        if (inD) { if (c === '"') inD = false; continue; }
        if (c === "'") { inS = true; continue; }
        if (c === '"') { inD = true; continue; }
        if (c === "(") { depth++; continue; }
        if (c === ")") { depth--; continue; }
        if (depth === 0 && (c === "A" || c === "a") && /\s/.test(s[j - 1] || " ") &&
            (s[j + 1] === "S" || s[j + 1] === "s") && /[\s(]/.test(s[j + 2] || " ")) { asIdx = j; break; }
      }
      if (asIdx < 0) return null;
      const name = s.slice(defStart, asIdx).trim().replace(/\s*\([^)]*\)\s*$/, "").trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return null;
      let k = asIdx + 2;
      while (k < s.length && /\s/.test(s[k])) k++;
      if (s[k] !== "(") return null;
      // capture the balanced (...) body, respecting quotes
      let d = 0, end = -1, q1 = false, q2 = false;
      for (let p = k; p < s.length; p++) {
        const c = s[p];
        if (q1) { if (c === "'") q1 = false; continue; }
        if (q2) { if (c === '"') q2 = false; continue; }
        if (c === "'") { q1 = true; continue; }
        if (c === '"') { q2 = true; continue; }
        if (c === "(") d++;
        else if (c === ")") { d--; if (d === 0) { end = p; break; } }
      }
      if (end < 0) return null;
      ctes.push({ name, src: s.slice(defStart, end + 1).trim() });
      let r = end + 1;
      while (r < s.length && /\s/.test(s[r])) r++;
      if (s[r] === ",") { i = r + 1; continue; }
      return { recursive, ctes, finalQuery: s.slice(r).trim(), full: s };
    }
  }

  function cteSteps(question) {
    const p = parseCtes(question.solution);
    if (!p || !p.ctes.length) return null;
    const head = "WITH " + (p.recursive ? "RECURSIVE " : "");
    const steps = [];
    for (let i = 0; i < p.ctes.length; i++) {
      const defs = p.ctes.slice(0, i + 1).map((c) => c.src).join(", ");
      steps.push({
        clause: "CTE · " + p.ctes[i].name,
        title: `Build the "${p.ctes[i].name}" CTE`,
        narration: `CTEs are computed top-down, before the main query. This is what "${p.ctes[i].name}" produces` +
          (i > 0 ? " (it can build on the earlier CTEs above)." : "."),
        sql: `${head}${defs} SELECT * FROM ${p.ctes[i].name} LIMIT ${PREVIEW}`
      });
    }
    steps.push({
      clause: "OUTER QUERY",
      title: "Run the outer query",
      narration: "Now the main query reads from the CTE(s) above and applies its own filters/ordering to produce the final result.",
      sql: limited(p.full)
    });
    return steps;
  }

  function buildSteps(question) {
    if (question.steps && question.steps.length) return question.steps;
    const auto = autoSteps(question);
    if (auto) return auto;
    const cte = cteSteps(question);
    if (cte) return cte;
    // Last-resort fallback: single final stage.
    return [{
      clause: "RESULT",
      title: "Final result",
      narration: "This query uses an advanced structure. Here is the result it produces — try editing it to see how each piece contributes.",
      sql: limited(question.solution)
    }];
  }

  // Render a single result set as a compact mini-table (HTML string).
  function miniTable(res, title) {
    if (!res || res.error) {
      return `<div class="mini-table"><div class="mt-title">${title}</div><div style="padding:10px;color:var(--danger)">${res ? res.error : "no data"}</div></div>`;
    }
    const cols = res.columns.slice(0, 6);
    const rows = res.rows.slice(0, PREVIEW);
    const th = cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const trs = rows.map((r) =>
      `<tr class="row-enter">${cols.map((_, i) => `<td>${escapeHtml(r[i])}</td>`).join("")}</tr>`
    ).join("");
    const more = res.rows.length > PREVIEW ? `<div style="padding:6px 8px;color:var(--muted);font-size:11px">…and ${res.rows.length - PREVIEW} more row(s)</div>` : "";
    return `<div class="mini-table"><div class="mt-title">${title} · ${res.rows.length} row(s)</div>
      <table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table>${more}</div>`;
  }

  function escapeHtml(v) {
    if (v === null || v === undefined) return '<span style="color:var(--muted)">NULL</span>';
    return String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  SQLQuest.visualizer = { buildSteps, miniTable };
})();
