// End-to-end SQL validation using Node's built-in SQLite.
// Builds the same schema + (small) dataset the app uses, then runs every
// question's solution and every auto-generated visualizer step.
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

global.window = global;
const load = (f) => eval(fs.readFileSync(path.join(__dirname, "js", f), "utf8"));
load("data.js"); load("questions.js"); load("visualizer.js");
const SQ = global.window.SQLQuest;

const db = new DatabaseSync(":memory:");
for (const t of SQ.data.SCHEMA) db.exec(`CREATE TABLE ${t.name} (${t.columns.join(", ")});`);
const data = SQ.data.generate("small");
for (const t of SQ.data.SCHEMA) {
  const rows = data[t.name];
  const ph = t.columns.map(() => "?").join(", ");
  const stmt = db.prepare(`INSERT INTO ${t.name} VALUES (${ph});`);
  for (const r of rows) stmt.run(...r.map((v) => (v === null ? null : v)));
}

let fail = 0;
const tryRun = (label, sql) => {
  try {
    const rows = db.prepare(sql).all();
    console.log(`ok  : ${label} -> ${rows.length} row(s)`);
    return rows;
  } catch (e) {
    console.error(`FAIL: ${label} :: ${e.message}\n      SQL: ${sql}`);
    fail++; return null;
  }
};

for (const k in SQ.questions.levels) {
  for (const q of SQ.questions.levels[k].questions) {
    const r = tryRun(`${q.id} solution`, q.solution);
    if (r && r.length === 0 && q.level !== "beginner") {
      console.warn(`   note: ${q.id} returned 0 rows on small dataset`);
    }
    for (const s of SQ.visualizer.buildSteps(q)) {
      tryRun(`${q.id} step[${s.clause}]`, s.sql);
    }
  }
}

console.log(fail === 0 ? "\nALL SQL PASS" : `\n${fail} SQL FAILURE(S)`);
process.exit(fail === 0 ? 0 : 1);
