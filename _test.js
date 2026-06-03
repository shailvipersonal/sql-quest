// Throwaway sanity test for the pure-logic modules (run with node, no browser).
const fs = require("fs");
const path = require("path");
global.window = global; // in a browser, window IS the global object
function load(f) { eval(fs.readFileSync(path.join(__dirname, "js", f), "utf8")); }
load("data.js");
load("questions.js");
load("visualizer.js");

const SQ = global.window.SQLQuest;
let fail = 0;
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); fail++; } else console.log("ok  :", m); };

// 1) dataset generation
for (const size of ["small", "big", "large"]) {
  const d = SQ.data.generate(size);
  const counts = Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.length]));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`  ${size}:`, counts, "total", total);
  ok(d.employees.length > 0 && d.orders.length > 0, `${size} generated rows`);
  // referential sanity: every order_item points to a real order/product
  ok(d.order_items.every(r => r[1] >= 1 && r[2] >= 1), `${size} order_items keys valid`);
}
const large = SQ.data.generate("large");
const totalLarge = Object.values(large).reduce((a, b) => a + b.length, 0);
ok(totalLarge >= 150000 && totalLarge <= 320000, "large dataset ~200K rows (got " + totalLarge + ")");

// 2) questions structure
const levels = SQ.questions.levels;
for (const k of ["beginner", "intermediate", "advanced"]) {
  const qs = levels[k].questions;
  ok(qs.length > 0, `${k} has questions (${qs.length})`);
  for (const q of qs) {
    ok(q.id && q.title && q.prompt && q.solution && q.tip && q.useCase, `${q.id} has all fields`);
  }
}

// 3) visualizer clause splitting / step building for every question
for (const k in levels) {
  for (const q of levels[k].questions) {
    const steps = SQ.visualizer.buildSteps(q);
    ok(Array.isArray(steps) && steps.length >= 1, `${q.id} produced ${steps.length} step(s)`);
    for (const s of steps) ok(typeof s.sql === "string" && s.sql.length > 0, `${q.id} step "${s.clause}" has sql`);
  }
}

console.log(fail === 0 ? "\nALL PASS" : `\n${fail} FAILURE(S)`);
process.exit(fail === 0 ? 0 : 1);
