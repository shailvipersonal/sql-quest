/* SQL Quest — in-browser SQLite via sql.js (WebAssembly). */
window.SQLQuest = window.SQLQuest || {};

(function () {
  let SQL = null;     // the sql.js module
  let db = null;      // current database instance
  let currentSize = null;

  async function initEngine(onMsg) {
    if (SQL) return SQL;
    onMsg && onMsg("Downloading SQLite WebAssembly…");
    SQL = await initSqlJs({
      locateFile: (file) =>
        `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
    });
    return SQL;
  }

  // (Re)build the database for a given size. Uses one transaction + prepared
  // statements so even ~200K rows load in a couple of seconds.
  async function loadDataset(size, onMsg) {
    await initEngine(onMsg);
    if (db) { db.close(); db = null; }
    db = new SQL.Database();
    const { SCHEMA, generate } = SQLQuest.data;

    onMsg && onMsg("Creating tables…");
    db.run("PRAGMA journal_mode = MEMORY;");
    for (const t of SCHEMA) {
      db.run(`CREATE TABLE ${t.name} (${t.columns.join(", ")});`);
    }

    onMsg && onMsg(`Generating "${size}" dataset…`);
    const data = generate(size);

    db.run("BEGIN TRANSACTION;");
    for (const t of SCHEMA) {
      const rows = data[t.name];
      if (!rows || !rows.length) continue;
      const placeholders = t.columns.map(() => "?").join(", ");
      const stmt = db.prepare(`INSERT INTO ${t.name} VALUES (${placeholders});`);
      for (let i = 0; i < rows.length; i++) {
        stmt.run(rows[i]);
      }
      stmt.free();
      onMsg && onMsg(`Loaded ${rows.length.toLocaleString()} rows into ${t.name}…`);
    }
    db.run("COMMIT;");

    // Helpful indexes (also a teaching point about performance).
    db.run("CREATE INDEX idx_oi_order ON order_items(order_id);");
    db.run("CREATE INDEX idx_oi_product ON order_items(product_id);");
    db.run("CREATE INDEX idx_orders_cust ON orders(customer_id);");
    db.run("CREATE INDEX idx_emp_dept ON employees(department_id);");

    currentSize = size;
    return rowCounts();
  }

  function rowCounts() {
    const counts = {};
    for (const t of SQLQuest.data.SCHEMA) {
      const r = db.exec(`SELECT COUNT(*) AS c FROM ${t.name};`);
      counts[t.name] = r.length ? r[0].values[0][0] : 0;
    }
    return counts;
  }

  // Run a query. Returns { columns, rows, error, durationMs }.
  function run(sql) {
    if (!db) return { error: "Database not loaded yet." };
    const t0 = performance.now();
    try {
      const res = db.exec(sql);
      const durationMs = +(performance.now() - t0).toFixed(1);
      if (!res.length) return { columns: [], rows: [], durationMs };
      const last = res[res.length - 1]; // show the final statement's result
      return { columns: last.columns, rows: last.values, durationMs };
    } catch (e) {
      return { error: String(e.message || e), durationMs: +(performance.now() - t0).toFixed(1) };
    }
  }

  SQLQuest.db = { initEngine, loadDataset, run, rowCounts, getSize: () => currentSize };
})();
