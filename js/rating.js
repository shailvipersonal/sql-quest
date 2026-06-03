/* SQL Quest — solution rating engine.
   Compares the learner's result set against the canonical solution, then scores
   correctness + style/efficiency and turns it into stars + XP. */
window.SQLQuest = window.SQLQuest || {};

(function () {
  const LEVEL_XP = { beginner: 50, intermediate: 80, advanced: 120 };

  function norm(v) {
    if (v === null || v === undefined) return "∅";
    if (typeof v === "number") {
      // round floats so 12.340000001 == 12.34
      return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
    }
    return String(v).trim();
  }
  function rowKey(row) { return row.map(norm).join("\u0001"); }

  function sameResult(user, expected, orderMatters) {
    if (!user || user.error) return { ok: false, reason: "Your query errored." };
    if (user.columns.length !== expected.columns.length)
      return { ok: false, reason: `Expected ${expected.columns.length} column(s) but got ${user.columns.length}.` };
    if (user.rows.length !== expected.rows.length)
      return { ok: false, reason: `Expected ${expected.rows.length} row(s) but got ${user.rows.length}.` };

    if (orderMatters) {
      for (let i = 0; i < expected.rows.length; i++) {
        if (rowKey(user.rows[i]) !== rowKey(expected.rows[i]))
          return { ok: false, reason: `Row ${i + 1} differs — check your ORDER BY.` };
      }
      return { ok: true };
    }
    // order-insensitive: compare as multisets
    const bag = new Map();
    for (const r of expected.rows) { const k = rowKey(r); bag.set(k, (bag.get(k) || 0) + 1); }
    for (const r of user.rows) {
      const k = rowKey(r);
      if (!bag.has(k)) return { ok: false, reason: "Some returned rows don't match the expected answer." };
      const n = bag.get(k) - 1; if (n === 0) bag.delete(k); else bag.set(k, n);
    }
    return { ok: bag.size === 0, reason: bag.size === 0 ? "" : "Some expected rows are missing." };
  }

  function styleChecks(question, userSql) {
    const u = userSql.toUpperCase();
    const notes = [];
    let bonus = 0;

    // Discourage SELECT * when the task names specific columns.
    if (/SELECT\s+\*/.test(u) && !/\*/.test(question.solution.toUpperCase())) {
      notes.push({ ok: false, text: "Avoid SELECT * — list only the columns you need." });
    } else {
      bonus += 0.5; notes.push({ ok: true, text: "Selected specific columns (no SELECT *)." });
    }

    // Reward using the intended technique (keyword present in canonical solution).
    const techniques = ["JOIN", "GROUP BY", "HAVING", "ORDER BY", "DISTINCT", "OVER", "WITH", "CASE", "LIMIT"];
    const sol = question.solution.toUpperCase();
    for (const t of techniques) {
      if (sol.includes(t)) {
        if (u.includes(t)) { bonus += 0.4; }
        else { notes.push({ ok: false, text: `The clean solution uses ${t}.` }); }
      }
    }

    // Tiny readability nudge.
    if (/;\s*$/.test(userSql.trim())) { bonus += 0.2; }
    return { bonus: Math.min(bonus, 2), notes };
  }

  // Returns { correct, stars, xp, reason, durationMs, notes }
  function grade(question, userSql, alreadySolved) {
    const userRes = SQLQuest.db.run(userSql);
    if (userRes.error) {
      return { correct: false, stars: 0, xp: 0, reason: userRes.error, userRes, notes: [] };
    }
    const expected = SQLQuest.db.run(question.solution);
    const cmp = sameResult(userRes, expected, question.orderMatters);

    if (!cmp.ok) {
      return { correct: false, stars: 0, xp: 0, reason: cmp.reason, userRes, notes: [] };
    }

    // Correct! Base 3 stars, style adds up to 2 more.
    const style = styleChecks(question, userSql);
    let stars = Math.max(3, Math.min(5, Math.round(3 + style.bonus)));

    // Speed flair (small dataset means this is mostly cosmetic, but it teaches awareness).
    const fast = userRes.durationMs < 50;
    const base = LEVEL_XP[question.level] || 50;
    let xp = Math.round(base * (stars / 5));
    if (alreadySolved) xp = Math.round(xp * 0.25); // reduced XP on re-solve

    return {
      correct: true, stars, xp, reason: "Correct! 🎉", userRes,
      durationMs: userRes.durationMs, fast, notes: style.notes
    };
  }

  SQLQuest.rating = { grade, sameResult };
})();
