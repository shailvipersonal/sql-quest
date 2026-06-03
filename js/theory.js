/* SQL Quest — Interview Q&A + Concepts content.
   Each item: { id, category, difficulty, type, q, a (HTML string), tags }
   difficulty: "Basic" | "Intermediate" | "Advanced"
   type:       "Theory" | "Practical" | "Scenario"
   To add more, just append objects to the relevant array. */
window.SQLQuest = window.SQLQuest || {};

(function () {
  // ============================================================
  // INTERVIEW QUESTIONS — theoretical + practical/tricky, as asked by companies
  // ============================================================
  const interview = [
    // ---- SQL Fundamentals ----
    { id: "IV01", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "What is the logical order of execution of an SQL SELECT statement?",
      a: `<p>SQL is written <code>SELECT … FROM … WHERE …</code> but executed in this logical order:</p>
          <ol><li><b>FROM</b> / JOIN — build the source rows</li><li><b>WHERE</b> — filter rows</li><li><b>GROUP BY</b> — form groups</li><li><b>HAVING</b> — filter groups</li><li><b>SELECT</b> — choose/compute columns</li><li><b>DISTINCT</b></li><li><b>ORDER BY</b> — sort</li><li><b>LIMIT</b>/OFFSET</li></ol>
          <p>This is why a column alias defined in SELECT can be used in ORDER BY (runs later) but not in WHERE (runs earlier).</p>`,
      tags: ["order of execution", "select"] },
    { id: "IV02", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "What is the difference between WHERE and HAVING?",
      a: `<p><b>WHERE</b> filters individual rows <i>before</i> grouping and cannot use aggregate functions. <b>HAVING</b> filters <i>after</i> <code>GROUP BY</code> and can use aggregates like <code>COUNT()</code>, <code>SUM()</code>.</p>
          <p>Example: <code>WHERE status='completed'</code> vs <code>HAVING COUNT(*) > 5</code>.</p>`,
      tags: ["where", "having", "group by"] },
    { id: "IV03", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "DELETE vs TRUNCATE vs DROP — what's the difference?",
      a: `<ul><li><b>DELETE</b> — DML, removes rows (optionally with WHERE), logged row-by-row, can be rolled back, doesn't reset identity by default, fires triggers.</li>
          <li><b>TRUNCATE</b> — DDL, removes <i>all</i> rows fast (deallocates pages), usually can't have a WHERE, resets identity, minimal logging, typically can't fire row triggers.</li>
          <li><b>DROP</b> — DDL, removes the entire table (structure + data).</li></ul>`,
      tags: ["delete", "truncate", "drop", "ddl", "dml"] },
    { id: "IV04", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Theory",
      q: "What's the difference between UNION and UNION ALL?",
      a: `<p><b>UNION</b> combines two result sets and <b>removes duplicates</b> (which requires a sort/hash, so it's slower). <b>UNION ALL</b> keeps duplicates and is faster. Use UNION ALL unless you specifically need de-duplication.</p>`,
      tags: ["union", "union all"] },
    { id: "IV05", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Theory",
      q: "Explain the three-valued logic of NULL. Why is `WHERE col = NULL` wrong?",
      a: `<p>SQL uses <b>TRUE / FALSE / UNKNOWN</b>. Any comparison with NULL yields <b>UNKNOWN</b>, and WHERE only keeps rows that are TRUE. So <code>col = NULL</code> is never true — use <code>col IS NULL</code> / <code>IS NOT NULL</code>.</p>
          <p>Gotchas: <code>NULL = NULL</code> → UNKNOWN; <code>COUNT(col)</code> ignores NULLs but <code>COUNT(*)</code> doesn't; <code>NOT IN (subquery with a NULL)</code> returns no rows.</p>`,
      tags: ["null", "three-valued logic"] },

    // ---- Joins ----
    { id: "IV06", category: "Joins", difficulty: "Basic", type: "Theory",
      q: "Explain INNER, LEFT, RIGHT, FULL OUTER and CROSS joins.",
      a: `<ul><li><b>INNER</b> — only matching rows in both tables.</li>
          <li><b>LEFT</b> — all left rows + matches (NULLs where no match on right).</li>
          <li><b>RIGHT</b> — all right rows + matches.</li>
          <li><b>FULL OUTER</b> — all rows from both, matched where possible.</li>
          <li><b>CROSS</b> — Cartesian product (every left row × every right row).</li></ul>`,
      tags: ["joins"] },
    { id: "IV07", category: "Joins", difficulty: "Intermediate", type: "Practical",
      q: "How do you find rows in table A that have NO matching row in table B?",
      a: `<p>The <b>anti-join</b> pattern — LEFT JOIN then keep NULLs:</p>
          <p><code>SELECT a.* FROM a LEFT JOIN b ON b.a_id = a.id WHERE b.id IS NULL;</code></p>
          <p>Equivalents: <code>NOT EXISTS (SELECT 1 FROM b WHERE b.a_id = a.id)</code> (usually preferred) or <code>NOT IN</code> (careful with NULLs).</p>`,
      tags: ["anti-join", "left join", "not exists"] },
    { id: "IV08", category: "Joins", difficulty: "Intermediate", type: "Scenario",
      q: "A LEFT JOIN with a filter on the right table suddenly behaves like an INNER JOIN. Why?",
      a: `<p>Putting the right-table condition in <b>WHERE</b> removes the NULL rows the LEFT JOIN added, effectively turning it into an INNER JOIN. To keep unmatched left rows, put the condition in the <b>ON</b> clause:</p>
          <p><code>LEFT JOIN b ON b.a_id = a.id AND b.status = 'active'</code> — not in WHERE.</p>`,
      tags: ["left join", "on vs where", "gotcha"] },
    { id: "IV09", category: "Joins", difficulty: "Advanced", type: "Theory",
      q: "What join algorithms might a database use, and when?",
      a: `<ul><li><b>Nested Loop</b> — good for small inputs or when an index exists on the join key.</li>
          <li><b>Hash Join</b> — builds a hash table on one side; great for large, unsorted, equality joins.</li>
          <li><b>Merge Join</b> — both inputs sorted on the key, then merged; great when data is already sorted/indexed.</li></ul>
          <p>The optimizer picks based on table sizes, indexes, and statistics.</p>`,
      tags: ["join algorithms", "optimizer"] },

    // ---- Aggregation & Grouping ----
    { id: "IV10", category: "Aggregation", difficulty: "Intermediate", type: "Practical",
      q: "How do you find the second highest salary?",
      a: `<p>Several ways:</p>
          <p>1) <code>SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);</code></p>
          <p>2) <code>SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1;</code></p>
          <p>3) Window: <code>SELECT salary FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) r FROM emp) t WHERE r = 2;</code> (DENSE_RANK handles ties correctly).</p>`,
      tags: ["nth highest", "dense_rank", "subquery"] },
    { id: "IV11", category: "Aggregation", difficulty: "Intermediate", type: "Practical",
      q: "How do you find duplicate rows / values in a column?",
      a: `<p><code>SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;</code></p>
          <p>To delete duplicates keeping one, use a window: number them with <code>ROW_NUMBER() OVER (PARTITION BY email ORDER BY id)</code> and delete where the number > 1.</p>`,
      tags: ["duplicates", "group by", "having"] },
    { id: "IV12", category: "Aggregation", difficulty: "Intermediate", type: "Theory",
      q: "Why does COUNT(*) differ from COUNT(column)?",
      a: `<p><code>COUNT(*)</code> counts all rows. <code>COUNT(column)</code> counts rows where that column is <b>NOT NULL</b>. <code>COUNT(DISTINCT column)</code> counts unique non-null values.</p>`,
      tags: ["count", "null"] },

    // ---- Subqueries & CTEs ----
    { id: "IV13", category: "Subqueries & CTEs", difficulty: "Intermediate", type: "Theory",
      q: "What is a correlated subquery and how does it differ from a normal one?",
      a: `<p>A <b>correlated</b> subquery references a column from the outer query, so it is (conceptually) re-evaluated for each outer row. A <b>non-correlated</b> subquery is independent and runs once.</p>
          <p>Correlated subqueries can be powerful but slow; they can often be rewritten as joins or window functions for performance.</p>`,
      tags: ["correlated subquery"] },
    { id: "IV14", category: "Subqueries & CTEs", difficulty: "Intermediate", type: "Theory",
      q: "What is a CTE and when is a recursive CTE useful?",
      a: `<p>A <b>CTE</b> (<code>WITH name AS (…)</code>) is a named temporary result set that improves readability and can be referenced multiple times. A <b>recursive CTE</b> has an anchor + a part that references itself, useful for hierarchies (org charts, bill-of-materials), graph traversal, and generating sequences.</p>`,
      tags: ["cte", "with", "recursive"] },

    // ---- Window Functions ----
    { id: "IV15", category: "Window Functions", difficulty: "Advanced", type: "Theory",
      q: "ROW_NUMBER vs RANK vs DENSE_RANK?",
      a: `<p>All assign numbers over an ordered window; they differ on ties:</p>
          <ul><li><b>ROW_NUMBER</b> — always unique: 1,2,3,4.</li>
          <li><b>RANK</b> — ties share a rank, then it <i>skips</i>: 1,1,3,4.</li>
          <li><b>DENSE_RANK</b> — ties share a rank, no skip: 1,1,2,3.</li></ul>`,
      tags: ["window functions", "ranking"] },
    { id: "IV16", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "How do you compute a running total and a 3-row moving average?",
      a: `<p>Running total: <code>SUM(amount) OVER (ORDER BY dt)</code>.</p>
          <p>Moving average: <code>AVG(amount) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code>.</p>
          <p>The <b>frame</b> (<code>ROWS BETWEEN …</code>) controls which rows the function sees.</p>`,
      tags: ["window functions", "running total", "frame"] },
    { id: "IV17", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "How do you get the top N rows per group?",
      a: `<p>Number rows within each group, then filter:</p>
          <p><code>WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) rn FROM emp) SELECT * FROM r WHERE rn <= 3;</code></p>
          <p>Use RANK/DENSE_RANK instead of ROW_NUMBER if you want ties included.</p>`,
      tags: ["top n per group", "partition by"] },

    // ---- Indexing & Performance ----
    { id: "IV18", category: "Indexing & Performance", difficulty: "Intermediate", type: "Theory",
      q: "What is an index and what's the trade-off of adding one?",
      a: `<p>An index (usually a B-tree) is a sorted structure that lets the engine find rows without scanning the whole table — speeding up <code>WHERE</code>, <code>JOIN</code>, <code>ORDER BY</code>.</p>
          <p><b>Trade-off:</b> indexes consume storage and <b>slow down writes</b> (INSERT/UPDATE/DELETE must maintain them). Index selectively, based on real query patterns.</p>`,
      tags: ["index", "b-tree", "performance"] },
    { id: "IV19", category: "Indexing & Performance", difficulty: "Advanced", type: "Scenario",
      q: "A query is slow. Walk me through how you'd diagnose and fix it.",
      a: `<ol><li>Run <b>EXPLAIN / EXPLAIN ANALYZE</b> to see the plan — look for full table scans, bad row estimates, expensive sorts.</li>
          <li>Check for <b>missing indexes</b> on filter/join/sort columns.</li>
          <li>Avoid functions on indexed columns in WHERE (e.g. <code>WHERE YEAR(dt)=2024</code> can't use an index — use a range instead).</li>
          <li>Look for <b>SELECT *</b>, unnecessary columns, and N+1 query patterns.</li>
          <li>Update <b>statistics</b>; consider a <b>covering index</b> or rewriting correlated subqueries as joins.</li>
          <li>Consider partitioning, caching, or denormalization only if needed.</li></ol>`,
      tags: ["explain", "tuning", "performance"] },
    { id: "IV20", category: "Indexing & Performance", difficulty: "Advanced", type: "Theory",
      q: "What is a covering index and a composite index column order rule?",
      a: `<p>A <b>covering index</b> includes all columns a query needs, so the engine answers it from the index alone (index-only scan), skipping the table.</p>
          <p>For a <b>composite index</b> <code>(a, b, c)</code>, the <b>leftmost prefix</b> rule applies: it helps queries filtering on <code>a</code>, <code>a,b</code>, or <code>a,b,c</code> — but not <code>b</code> alone.</p>`,
      tags: ["covering index", "composite index", "leftmost prefix"] },

    // ---- Transactions & Concurrency ----
    { id: "IV21", category: "Transactions", difficulty: "Intermediate", type: "Theory",
      q: "What does ACID stand for?",
      a: `<ul><li><b>Atomicity</b> — all-or-nothing.</li><li><b>Consistency</b> — moves DB from one valid state to another (constraints hold).</li><li><b>Isolation</b> — concurrent transactions don't corrupt each other.</li><li><b>Durability</b> — committed data survives crashes.</li></ul>`,
      tags: ["acid", "transactions"] },
    { id: "IV22", category: "Transactions", difficulty: "Advanced", type: "Theory",
      q: "Explain isolation levels and the anomalies they prevent.",
      a: `<table class="qa-table"><tr><th>Level</th><th>Dirty read</th><th>Non-repeatable read</th><th>Phantom</th></tr>
          <tr><td>READ UNCOMMITTED</td><td>❌</td><td>❌</td><td>❌</td></tr>
          <tr><td>READ COMMITTED</td><td>✅</td><td>❌</td><td>❌</td></tr>
          <tr><td>REPEATABLE READ</td><td>✅</td><td>✅</td><td>❌*</td></tr>
          <tr><td>SERIALIZABLE</td><td>✅</td><td>✅</td><td>✅</td></tr></table>
          <p>✅ = prevented. (*MySQL InnoDB's REPEATABLE READ also blocks phantoms via gap locks.) Higher isolation = more correctness but less concurrency.</p>`,
      tags: ["isolation levels", "dirty read", "phantom"] },
    { id: "IV23", category: "Transactions", difficulty: "Advanced", type: "Scenario",
      q: "What is a deadlock and how do you handle it?",
      a: `<p>A <b>deadlock</b> is when two transactions each hold a lock the other needs, so neither can proceed. Databases detect this and kill one (the victim).</p>
          <p>Mitigate by: accessing tables/rows in a <b>consistent order</b>, keeping transactions short, using appropriate isolation, and <b>retrying</b> the victim transaction in application code.</p>`,
      tags: ["deadlock", "locking", "concurrency"] },
    { id: "IV24", category: "Transactions", difficulty: "Advanced", type: "Theory",
      q: "Optimistic vs pessimistic locking?",
      a: `<p><b>Pessimistic</b>: lock the row when you read it (<code>SELECT … FOR UPDATE</code>); others wait. Good for high-contention.</p>
          <p><b>Optimistic</b>: don't lock; on update, check a <code>version</code>/timestamp column and fail if it changed (then retry). Good for low-contention, high-read systems.</p>`,
      tags: ["locking", "optimistic", "pessimistic"] },

    // ---- Tricky output / gotchas ----
    { id: "IV25", category: "Tricky Gotchas", difficulty: "Intermediate", type: "Practical",
      q: "What does `SELECT COUNT(*) FROM t WHERE col = NULL` return?",
      a: `<p><b>0 rows counted as a single 0.</b> Actually it returns one row with value <code>0</code>, because <code>col = NULL</code> is UNKNOWN for every row, so none match. The correct predicate is <code>col IS NULL</code>.</p>`,
      tags: ["null", "gotcha"] },
    { id: "IV26", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Why might `WHERE col NOT IN (SELECT x FROM t)` return zero rows unexpectedly?",
      a: `<p>If the subquery returns even one <b>NULL</b>, <code>NOT IN</code> evaluates to UNKNOWN for every row (because <code>col != NULL</code> is UNKNOWN), so you get <b>no rows</b>. Use <code>NOT EXISTS</code> or add <code>WHERE x IS NOT NULL</code>.</p>`,
      tags: ["not in", "null", "gotcha"] },
    { id: "IV27", category: "Tricky Gotchas", difficulty: "Intermediate", type: "Practical",
      q: "What's the output of integer division like `SELECT 5/2`?",
      a: `<p>In many databases (PostgreSQL, SQL Server, SQLite with integer columns) <code>5/2 = 2</code> (integer division). To get <code>2.5</code>, cast or use a decimal literal: <code>5/2.0</code> or <code>CAST(5 AS FLOAT)/2</code>.</p>`,
      tags: ["integer division", "gotcha"] },
    { id: "IV28", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Does `SELECT dept, name, MAX(salary) FROM emp GROUP BY dept` give the highest-paid person per dept?",
      a: `<p><b>No — that's a classic trap.</b> <code>MAX(salary)</code> is correct but <code>name</code> is not tied to that max row (in strict SQL it's an error; MySQL may return an arbitrary name). Use a window function (<code>ROW_NUMBER()</code>) or a join to the per-dept max to get the right person.</p>`,
      tags: ["group by", "gotcha", "greatest-n-per-group"] },

    // ---- Real-world scenarios ----
    { id: "IV29", category: "Real-world Scenarios", difficulty: "Advanced", type: "Scenario",
      q: "Users report duplicate orders being created. How would you investigate and prevent it at the DB level?",
      a: `<p>Investigate: check for missing idempotency, double form submits, retries. At the DB level prevent it with a <b>UNIQUE constraint</b> on a natural/idempotency key (e.g. <code>UNIQUE(user_id, idempotency_key)</code>), and wrap creation in a transaction. Consider <code>INSERT … ON CONFLICT DO NOTHING</code> (upsert).</p>`,
      tags: ["unique constraint", "idempotency", "scenario"] },
    { id: "IV30", category: "Real-world Scenarios", difficulty: "Advanced", type: "Scenario",
      q: "A reporting query on a huge table is hammering the production database. What are your options?",
      a: `<ul><li>Run reports against a <b>read replica</b>, not the primary.</li>
          <li>Add proper <b>indexes</b> / a covering index for the report.</li>
          <li><b>Pre-aggregate</b> into a summary table or <b>materialized view</b> refreshed on a schedule.</li>
          <li>Move heavy analytics to a <b>data warehouse</b> (columnar store) via ETL/CDC.</li>
          <li>Add caching and schedule reports off-peak.</li></ul>`,
      tags: ["replica", "materialized view", "warehouse", "scenario"] },
    { id: "IV31", category: "Real-world Scenarios", difficulty: "Intermediate", type: "Scenario",
      q: "How would you design storing a user's roles (many-to-many)?",
      a: `<p>Use a <b>junction (bridge) table</b>: <code>users</code>, <code>roles</code>, and <code>user_roles(user_id, role_id)</code> with a composite PK <code>(user_id, role_id)</code> and FKs to both. This models many-to-many cleanly and avoids comma-separated lists in a column (an anti-pattern).</p>`,
      tags: ["many-to-many", "junction table", "design"] },
    { id: "IV32", category: "Real-world Scenarios", difficulty: "Advanced", type: "Scenario",
      q: "How do you safely add a NOT NULL column to a large, busy table?",
      a: `<ol><li>Add the column as <b>nullable</b> (or with a default) — fast in modern DBs.</li>
          <li><b>Backfill</b> values in batches to avoid long locks.</li>
          <li>Add the <b>NOT NULL</b> constraint after backfill (validate separately if supported).</li></ol>
          <p>Avoid a single blocking <code>ALTER</code> that rewrites the whole table during peak traffic.</p>`,
      tags: ["migration", "alter table", "scenario"] },

    // ---- SQL Fundamentals (more) ----
    { id: "IV33", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "DISTINCT vs GROUP BY — when do they do the same thing?",
      a: `<p>To get unique values, <code>SELECT DISTINCT city FROM customers</code> and <code>SELECT city FROM customers GROUP BY city</code> return the same result. Use <b>GROUP BY</b> when you also need an <b>aggregate</b> per group (e.g. <code>COUNT(*)</code>); use <b>DISTINCT</b> when you just want to remove duplicate rows. They usually have similar performance.</p>`,
      tags: ["distinct", "group by"] },
    { id: "IV34", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Theory",
      q: "IN vs EXISTS — which is better?",
      a: `<p>Both test membership. <b>IN</b> is fine for a small, fixed list. <b>EXISTS</b> stops at the first match (short-circuits) and is usually better for correlated subqueries on large tables. Most modern optimizers rewrite one into the other, but <b>EXISTS</b> is safer with NULLs and big subqueries. Avoid <b>NOT IN</b> with a subquery that can contain NULLs — use <b>NOT EXISTS</b>.</p>`,
      tags: ["in", "exists", "performance"] },
    { id: "IV35", category: "SQL Fundamentals", difficulty: "Basic", type: "Practical",
      q: "How does a CASE expression work? Give a bucketing example.",
      a: `<p><code>CASE</code> is SQL's if/else. Example — bucket salaries:</p>
          <p><code>SELECT name, CASE WHEN salary >= 100000 THEN 'High' WHEN salary >= 60000 THEN 'Mid' ELSE 'Low' END AS band FROM employees;</code></p>
          <p>It returns the first branch whose condition is TRUE; if none match and there's no ELSE, it returns NULL.</p>`,
      tags: ["case", "conditional"] },
    { id: "IV36", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "What do COALESCE and NULLIF do?",
      a: `<p><b>COALESCE(a, b, c)</b> returns the first non-NULL argument — great for defaults: <code>COALESCE(phone, 'N/A')</code>. <b>NULLIF(a, b)</b> returns NULL if a = b, else a — handy to avoid divide-by-zero: <code>amount / NULLIF(qty, 0)</code>.</p>`,
      tags: ["coalesce", "nullif", "null"] },
    { id: "IV37", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Practical",
      q: "Is BETWEEN inclusive? What's the classic date bug with it?",
      a: `<p>Yes, <code>BETWEEN 1 AND 10</code> includes both 1 and 10. The bug: <code>order_date BETWEEN '2024-01-01' AND '2024-01-31'</code> misses rows on Jan 31 that have a <b>time</b> component (e.g. 31st 14:00). Safer: <code>order_date >= '2024-01-01' AND order_date < '2024-02-01'</code> (half-open range).</p>`,
      tags: ["between", "dates", "gotcha"] },
    { id: "IV38", category: "SQL Fundamentals", difficulty: "Basic", type: "Practical",
      q: "Explain LIKE wildcards and how to search for a literal % sign.",
      a: `<p><code>%</code> matches any number of characters, <code>_</code> matches exactly one. <code>name LIKE 'A%'</code> = starts with A; <code>'%son'</code> = ends with son; <code>'%a%'</code> = contains a. To match a literal percent, use an escape: <code>LIKE '%50\\%%' ESCAPE '\\'</code>. Leading-wildcard searches (<code>'%x'</code>) can't use a normal index.</p>`,
      tags: ["like", "wildcards", "pattern"] },
    { id: "IV39", category: "SQL Fundamentals", difficulty: "Advanced", type: "Practical",
      q: "Why is OFFSET pagination slow, and what is keyset pagination?",
      a: `<p><code>LIMIT 20 OFFSET 100000</code> must read and throw away 100,000 rows first — it gets slower the deeper you page. <b>Keyset (seek) pagination</b> remembers the last seen value: <code>WHERE id > :last_id ORDER BY id LIMIT 20</code>. It stays fast because it jumps straight in via the index.</p>`,
      tags: ["pagination", "offset", "keyset", "performance"] },
    { id: "IV40", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Theory",
      q: "How do you control where NULLs sort in ORDER BY?",
      a: `<p>Use <code>ORDER BY col NULLS LAST</code> / <code>NULLS FIRST</code> (Postgres/Oracle). In databases without it (MySQL/SQLite), emulate with <code>ORDER BY (col IS NULL), col</code>. By default sort order of NULLs varies by database, so be explicit.</p>`,
      tags: ["order by", "null", "sorting"] },
    { id: "IV41", category: "SQL Fundamentals", difficulty: "Basic", type: "Theory",
      q: "CHAR vs VARCHAR vs TEXT?",
      a: `<ul><li><b>CHAR(n)</b> — fixed length, padded with spaces; good for codes of constant size.</li>
          <li><b>VARCHAR(n)</b> — variable length up to n; the common choice.</li>
          <li><b>TEXT</b> — large/unbounded text.</li></ul>
          <p>In PostgreSQL there's no performance difference between VARCHAR and TEXT; pick based on whether you want a length limit.</p>`,
      tags: ["char", "varchar", "text", "datatypes"] },
    { id: "IV42", category: "SQL Fundamentals", difficulty: "Advanced", type: "Practical",
      q: "What is implicit type conversion and how can it kill an index?",
      a: `<p>If you compare a string column to a number (or vice versa), the DB silently casts one side. <code>WHERE phone = 1234567890</code> on a VARCHAR column can force a conversion on every row, preventing index use and sometimes giving wrong results. Always match types: <code>WHERE phone = '1234567890'</code>.</p>`,
      tags: ["type conversion", "index", "gotcha"] },
    { id: "IV43", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Theory",
      q: "What do ANY and ALL operators do?",
      a: `<p>They compare a value to a set from a subquery. <code>salary > ALL (SELECT salary FROM interns)</code> = greater than every intern's salary (i.e. greater than the max). <code>salary > ANY (...)</code> = greater than at least one (i.e. greater than the min). <code>= ANY</code> is equivalent to <code>IN</code>.</p>`,
      tags: ["any", "all", "subquery"] },
    { id: "IV44", category: "SQL Fundamentals", difficulty: "Intermediate", type: "Practical",
      q: "How do you combine many rows into one comma-separated string per group?",
      a: `<p>String aggregation differs by database:</p>
          <ul><li>PostgreSQL: <code>STRING_AGG(name, ', ')</code></li>
          <li>MySQL/SQLite: <code>GROUP_CONCAT(name, ', ')</code></li>
          <li>Oracle: <code>LISTAGG(name, ', ')</code></li></ul>
          <p>Example: list the products in each order — <code>SELECT order_id, GROUP_CONCAT(product_id) FROM order_items GROUP BY order_id;</code></p>`,
      tags: ["string_agg", "group_concat", "listagg"] },
    { id: "IV45", category: "SQL Fundamentals", difficulty: "Advanced", type: "Practical",
      q: "Why does SELECT DISTINCT sometimes conflict with ORDER BY?",
      a: `<p>You can only <code>ORDER BY</code> expressions that appear in the SELECT list when using <code>DISTINCT</code>, because after de-duplication the other columns no longer exist as a single value. Example error: <code>SELECT DISTINCT city FROM customers ORDER BY signup_date</code> — signup_date isn't selected, so it's ambiguous which row's date to sort by.</p>`,
      tags: ["distinct", "order by", "gotcha"] },

    // ---- Joins (more) ----
    { id: "IV46", category: "Joins", difficulty: "Intermediate", type: "Practical",
      q: "What is a self join? Show employees with their manager's name.",
      a: `<p>A <b>self join</b> joins a table to itself using two aliases. Our <code>employees</code> table has <code>manager_id</code> pointing to another employee:</p>
          <p><code>SELECT e.name AS employee, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;</code></p>
          <p>LEFT JOIN keeps top-level employees whose manager_id is NULL.</p>`,
      tags: ["self join", "hierarchy"] },
    { id: "IV47", category: "Joins", difficulty: "Intermediate", type: "Practical",
      q: "Find employees who earn more than their manager. (classic interview)",
      a: `<p>Self join employee to manager and compare salary:</p>
          <p><code>SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;</code></p>
          <p>The trick is recognising that both rows live in the same table.</p>`,
      tags: ["self join", "puzzle", "leetcode"] },
    { id: "IV48", category: "Joins", difficulty: "Basic", type: "Practical",
      q: "Find customers who have never placed an order.",
      a: `<p>Anti-join with LEFT JOIN:</p>
          <p><code>SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;</code></p>
          <p>Or: <code>WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)</code>.</p>`,
      tags: ["anti-join", "left join", "not exists", "leetcode"] },
    { id: "IV49", category: "Joins", difficulty: "Advanced", type: "Theory",
      q: "What is a non-equi join? Give a real use.",
      a: `<p>A join whose ON condition uses something other than <code>=</code> (e.g. <code>&lt;</code>, <code>BETWEEN</code>). Example: join sales to a <code>price_tiers(min, max, label)</code> table with <code>ON amount BETWEEN min AND max</code> to bucket each sale. Also used for date-range joins and finding pairs.</p>`,
      tags: ["non-equi join", "range join"] },
    { id: "IV50", category: "Joins", difficulty: "Intermediate", type: "Theory",
      q: "USING vs ON vs NATURAL JOIN — what's the difference and which to avoid?",
      a: `<p><b>ON</b> spells out the condition (most explicit, preferred). <b>USING(col)</b> is shorthand when both tables share the column name and merges it into one output column. <b>NATURAL JOIN</b> auto-joins on <i>all</i> same-named columns — <b>avoid it</b>: adding a column later (like <code>created_at</code> in both tables) can silently change your join.</p>`,
      tags: ["using", "on", "natural join"] },
    { id: "IV51", category: "Joins", difficulty: "Advanced", type: "Theory",
      q: "Does the order I write joins in matter for the result or for speed?",
      a: `<p>For INNER joins the <b>result</b> doesn't depend on order, and the optimizer is free to reorder them. The <b>written order can matter</b> for OUTER joins (LEFT vs RIGHT change meaning). For speed, the optimizer chooses the actual execution order using statistics — you rarely need to hand-tune it.</p>`,
      tags: ["join order", "optimizer"] },
    { id: "IV52", category: "Joins", difficulty: "Intermediate", type: "Practical",
      q: "Count orders per customer, including customers with zero orders.",
      a: `<p>Use LEFT JOIN and <code>COUNT(o.id)</code> (not <code>COUNT(*)</code>, which would count the NULL row as 1):</p>
          <p><code>SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name;</code></p>`,
      tags: ["left join", "count", "group by"] },

    // ---- Aggregation (more) ----
    { id: "IV53", category: "Aggregation", difficulty: "Advanced", type: "Practical",
      q: "How do you pivot rows into columns with conditional aggregation?",
      a: `<p>Combine <code>CASE</code> inside an aggregate. Count orders per status as columns:</p>
          <p><code>SELECT COUNT(CASE WHEN status='completed' THEN 1 END) AS completed, COUNT(CASE WHEN status='pending' THEN 1 END) AS pending FROM orders;</code></p>
          <p>This is the portable way to pivot when there's no PIVOT keyword.</p>`,
      tags: ["pivot", "conditional aggregation", "case"] },
    { id: "IV54", category: "Aggregation", difficulty: "Advanced", type: "Theory",
      q: "What are ROLLUP, CUBE and GROUPING SETS?",
      a: `<p>Extensions of GROUP BY that add subtotals/grand totals in one query. <b>ROLLUP(a,b)</b> gives totals for (a,b), (a), and grand total — good for hierarchies. <b>CUBE(a,b)</b> gives all combinations. <b>GROUPING SETS</b> let you list exactly which groupings you want. Use <code>GROUPING()</code> to tell subtotal rows from real ones.</p>`,
      tags: ["rollup", "cube", "grouping sets"] },
    { id: "IV55", category: "Aggregation", difficulty: "Advanced", type: "Practical",
      q: "How do you compute a median in SQL?",
      a: `<p>Easiest with <code>PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)</code> (Postgres/Oracle). Portable approach: number rows ascending and descending with window functions and average the middle one(s):</p>
          <p><code>... ROW_NUMBER() OVER (ORDER BY salary) AND COUNT(*) ...</code> then pick where the row sits in the middle. SQL has no built-in MEDIAN in MySQL/SQLite, hence the window trick.</p>`,
      tags: ["median", "percentile", "window"] },
    { id: "IV56", category: "Aggregation", difficulty: "Intermediate", type: "Theory",
      q: "What is the FILTER clause and how does it compare to CASE?",
      a: `<p><code>COUNT(*) FILTER (WHERE status='completed')</code> (Postgres/SQLite) is a cleaner way to do conditional aggregation than <code>COUNT(CASE WHEN status='completed' THEN 1 END)</code>. Same result; FILTER reads better. MySQL doesn't support FILTER, so use CASE there.</p>`,
      tags: ["filter", "conditional aggregation"] },
    { id: "IV57", category: "Aggregation", difficulty: "Intermediate", type: "Practical",
      q: "Show each category's revenue as a percentage of total revenue.",
      a: `<p>Divide the group sum by the grand total (a window over no partition):</p>
          <p><code>SELECT p.category, SUM(oi.quantity*oi.unit_price) AS rev, 100.0 * SUM(oi.quantity*oi.unit_price) / SUM(SUM(oi.quantity*oi.unit_price)) OVER () AS pct FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.category;</code></p>`,
      tags: ["percent of total", "window", "ratio"] },
    { id: "IV58", category: "Aggregation", difficulty: "Advanced", type: "Practical",
      q: "How do you find the mode (most frequent value)?",
      a: `<p>Group, order by count, take the top:</p>
          <p><code>SELECT category, COUNT(*) c FROM products GROUP BY category ORDER BY c DESC LIMIT 1;</code></p>
          <p>For ties, use <code>RANK()</code> and keep rank = 1. Postgres also has <code>MODE() WITHIN GROUP (ORDER BY category)</code>.</p>`,
      tags: ["mode", "frequency", "group by"] },
    { id: "IV59", category: "Aggregation", difficulty: "Intermediate", type: "Theory",
      q: "Do aggregate functions ignore NULLs?",
      a: `<p>Yes — <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>, and <code>COUNT(col)</code> all skip NULLs. So <code>AVG(salary)</code> divides by the count of non-NULL salaries, not all rows. Only <code>COUNT(*)</code> counts every row. This trips people up when computing averages.</p>`,
      tags: ["null", "avg", "aggregates"] },
    { id: "IV60", category: "Aggregation", difficulty: "Advanced", type: "Theory",
      q: "Why can COUNT(DISTINCT col) be expensive?",
      a: `<p>It must track every unique value seen (sort or hash), using memory and CPU, and it usually can't be answered from a plain index alone. On huge tables, approximate functions like <code>APPROX_COUNT_DISTINCT</code> / HyperLogLog trade a tiny error for big speed.</p>`,
      tags: ["count distinct", "performance", "hyperloglog"] },

    // ---- Subqueries & CTEs (more) ----
    { id: "IV61", category: "Subqueries & CTEs", difficulty: "Intermediate", type: "Theory",
      q: "Derived table vs CTE vs view — what's the difference?",
      a: `<ul><li><b>Derived table</b> — a subquery in the FROM clause, used once.</li>
          <li><b>CTE</b> — named with <code>WITH</code>; readable and reusable within the same query; can be recursive.</li>
          <li><b>View</b> — a saved query stored in the database, reusable across many queries.</li></ul>`,
      tags: ["derived table", "cte", "view"] },
    { id: "IV62", category: "Subqueries & CTEs", difficulty: "Advanced", type: "Practical",
      q: "How would you rewrite a slow correlated subquery as a window function?",
      a: `<p>'Salary minus department average' as a correlated subquery re-scans per row. With a window it's one pass:</p>
          <p><code>SELECT name, salary - AVG(salary) OVER (PARTITION BY department_id) AS diff FROM employees;</code></p>
          <p>Window functions avoid repeated subquery execution and are usually much faster.</p>`,
      tags: ["correlated subquery", "window", "performance"] },
    { id: "IV63", category: "Subqueries & CTEs", difficulty: "Advanced", type: "Practical",
      q: "Show a recursive CTE that walks the management chain.",
      a: `<p>Start with a top manager, then repeatedly join to direct reports:</p>
          <p><code>WITH RECURSIVE chain AS (SELECT id, name, manager_id, 1 AS lvl FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, e.manager_id, c.lvl+1 FROM employees e JOIN chain c ON e.manager_id = c.id) SELECT * FROM chain;</code></p>
          <p>The anchor is the top of the tree; the recursive part adds one level each iteration.</p>`,
      tags: ["recursive cte", "hierarchy"] },
    { id: "IV64", category: "Subqueries & CTEs", difficulty: "Advanced", type: "Theory",
      q: "What is a LATERAL join / CROSS APPLY and when do you need it?",
      a: `<p>A <b>LATERAL</b> subquery (CROSS APPLY in SQL Server) can reference columns from the table before it, so you can run a per-row subquery — e.g. 'the 3 most recent orders for each customer'. It's the clean way to do top-N-per-group without window gymnastics.</p>`,
      tags: ["lateral", "cross apply", "top-n"] },
    { id: "IV65", category: "Subqueries & CTEs", difficulty: "Intermediate", type: "Theory",
      q: "EXISTS vs IN vs JOIN for a semi-join — what should I use?",
      a: `<p>All can answer 'customers who placed an order'. <b>EXISTS</b> is great for correlated checks and large data. <b>IN</b> is fine for small lists. A plain <b>JOIN</b> can duplicate rows if a customer has many orders — use <code>DISTINCT</code> or prefer EXISTS to avoid duplicates.</p>`,
      tags: ["exists", "in", "join", "semi-join"] },
    { id: "IV66", category: "Subqueries & CTEs", difficulty: "Intermediate", type: "Practical",
      q: "What error do you get if a scalar subquery returns more than one row?",
      a: `<p>A subquery used where a single value is expected (e.g. <code>WHERE salary = (SELECT salary FROM employees WHERE department_id = 3)</code>) fails at runtime if it returns multiple rows — 'subquery returns more than one row'. Fix it with <code>IN</code>, an aggregate (<code>MAX</code>), or <code>LIMIT 1</code>.</p>`,
      tags: ["scalar subquery", "gotcha"] },

    // ---- Window Functions (more) ----
    { id: "IV67", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "Compute month-over-month growth with LAG.",
      a: `<p><code>LAG</code> reads the previous row's value:</p>
          <p><code>SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change FROM monthly;</code></p>
          <p><code>LEAD</code> does the same for the next row. Great for trends, gaps, and 'compared to last period' metrics.</p>`,
      tags: ["lag", "lead", "growth"] },
    { id: "IV68", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "Why does LAST_VALUE often return the current row instead of the real last value?",
      a: `<p>Because the default window frame is <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> — so 'last' is the current row. Fix it by widening the frame: <code>LAST_VALUE(x) OVER (ORDER BY dt ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)</code>.</p>`,
      tags: ["last_value", "frame", "gotcha"] },
    { id: "IV69", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "How do you split rows into quartiles?",
      a: `<p><code>NTILE(4) OVER (ORDER BY salary)</code> assigns each row a bucket 1–4 of roughly equal size. Use <code>NTILE(100)</code> for percentiles, <code>NTILE(10)</code> for deciles — common in customer segmentation.</p>`,
      tags: ["ntile", "quartile", "segmentation"] },
    { id: "IV70", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "Solve the 'gaps and islands' problem (consecutive runs).",
      a: `<p>Trick: subtract <code>ROW_NUMBER()</code> from the sequence value — consecutive rows share the same difference, forming an 'island'. Then group by that difference. Used to find consecutive login days, contiguous ID ranges, or active streaks.</p>`,
      tags: ["gaps and islands", "row_number", "puzzle"] },
    { id: "IV71", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "How do you delete duplicate rows but keep one?",
      a: `<p>Number duplicates and delete the extras:</p>
          <p><code>WITH d AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) rn FROM customers) DELETE FROM customers WHERE id IN (SELECT id FROM d WHERE rn > 1);</code></p>
          <p>PARTITION BY the duplicate key; keep <code>rn = 1</code>.</p>`,
      tags: ["dedupe", "row_number", "delete"] },
    { id: "IV72", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "Compute a running total that resets for each customer.",
      a: `<p>Add <code>PARTITION BY</code> to restart the running sum per group:</p>
          <p><code>SUM(total) OVER (PARTITION BY customer_id ORDER BY order_date)</code></p>
          <p>Without PARTITION BY it's a single running total across everyone.</p>`,
      tags: ["running total", "partition by"] },
    { id: "IV73", category: "Window Functions", difficulty: "Intermediate", type: "Theory",
      q: "How is SUM() OVER() different from SUM() with GROUP BY?",
      a: `<p><b>GROUP BY</b> collapses each group into one row. <b>SUM() OVER()</b> keeps every original row and adds the total alongside it. Use the window version when you need detail rows <i>and</i> the group total (e.g. each order plus its customer's lifetime total).</p>`,
      tags: ["window", "group by", "sum over"] },
    { id: "IV74", category: "Window Functions", difficulty: "Advanced", type: "Practical",
      q: "Find numbers that appear at least 3 times in a row (classic). How?",
      a: `<p>Use <code>LAG</code> twice (or LEAD) to look at the two neighbours in order, then keep rows where the value equals both neighbours: <code>WHERE val = LAG(val) OVER(ORDER BY id) AND val = LAG(val,2) OVER(ORDER BY id)</code>. This is the LeetCode 'Consecutive Numbers' problem.</p>`,
      tags: ["lag", "consecutive", "leetcode"] },

    // ---- Indexing & Performance (more) ----
    { id: "IV75", category: "Indexing & Performance", difficulty: "Advanced", type: "Theory",
      q: "What makes a predicate 'SARGable' (index-friendly)?",
      a: `<p>SARGable = the engine can use an index to seek. The indexed column must appear <b>bare</b> on one side. <b>Bad</b>: <code>WHERE YEAR(order_date)=2024</code>, <code>WHERE salary*12 > 100000</code>, <code>WHERE name LIKE '%a%'</code>. <b>Good</b>: <code>WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'</code>. Keep functions off the indexed column.</p>`,
      tags: ["sargable", "index", "functions"] },
    { id: "IV76", category: "Indexing & Performance", difficulty: "Advanced", type: "Scenario",
      q: "You added an index but the query still does a full scan. Why might that be?",
      a: `<ul><li>The filter isn't SARGable (function on the column, type mismatch, leading wildcard).</li>
          <li>The column has <b>low selectivity</b> (e.g. status with 3 values) so a scan is cheaper.</li>
          <li><b>Stale statistics</b> mislead the optimizer.</li>
          <li>The query returns most of the table, so a scan wins.</li>
          <li>An OR across different columns, or the index's leftmost column isn't used.</li></ul>`,
      tags: ["index not used", "selectivity", "statistics"] },
    { id: "IV77", category: "Indexing & Performance", difficulty: "Advanced", type: "Practical",
      q: "For 'WHERE department_id = ? AND salary > ?', what composite index?",
      a: `<p>Index <code>(department_id, salary)</code> — put the <b>equality</b> column first, the <b>range</b> column second. The engine seeks straight to the department, then walks the salary range in order. <code>(salary, department_id)</code> would be much worse here.</p>`,
      tags: ["composite index", "column order", "equality vs range"] },
    { id: "IV78", category: "Indexing & Performance", difficulty: "Intermediate", type: "Theory",
      q: "What is the N+1 query problem?",
      a: `<p>An app runs 1 query to fetch a list, then 1 more query per item (N) to fetch related data — e.g. load 100 orders, then 100 separate customer lookups. Fix with a single JOIN or an <code>IN (...)</code> batch / eager loading. It's a top cause of slow apps (often hidden behind ORMs).</p>`,
      tags: ["n+1", "orm", "performance"] },
    { id: "IV79", category: "Indexing & Performance", difficulty: "Advanced", type: "Theory",
      q: "How do you read a query plan? What are seq scan vs index scan?",
      a: `<p>Run <code>EXPLAIN ANALYZE</code>. A <b>Seq/Table Scan</b> reads every row (fine for small tables or when most rows match). An <b>Index Scan/Seek</b> jumps via the index (good for selective filters). Watch for big gaps between <i>estimated</i> and <i>actual</i> rows (bad stats), and expensive Sort/Hash steps.</p>`,
      tags: ["explain", "query plan", "scan"] },
    { id: "IV80", category: "Indexing & Performance", difficulty: "Advanced", type: "Theory",
      q: "What is a partial (filtered) index and when is it useful?",
      a: `<p>An index built only on rows matching a condition: <code>CREATE INDEX ix ON orders(customer_id) WHERE status='pending'</code>. It's smaller and faster when you mostly query that subset (e.g. only active/pending rows). Great for soft-delete flags and status columns.</p>`,
      tags: ["partial index", "filtered index"] },
    { id: "IV81", category: "Indexing & Performance", difficulty: "Intermediate", type: "Theory",
      q: "Will an index help with a leading-wildcard LIKE '%abc'?",
      a: `<p>No — a normal B-tree index needs the start of the string to seek. <code>'abc%'</code> can use it; <code>'%abc'</code> cannot. For contains/ends-with search use a <b>full-text index</b>, a trigram index (Postgres <code>pg_trgm</code>), or a search engine.</p>`,
      tags: ["like", "wildcard", "full-text"] },
    { id: "IV82", category: "Indexing & Performance", difficulty: "Advanced", type: "Scenario",
      q: "When would denormalizing or a summary table beat adding indexes?",
      a: `<p>When the query aggregates huge volumes every time (dashboards) — no index makes scanning millions of rows cheap. Pre-computing a <b>summary/rollup table</b> or <b>materialized view</b> (refreshed periodically) turns an expensive scan into a tiny lookup. Trade-off: the summary can be slightly stale.</p>`,
      tags: ["summary table", "materialized view", "denormalization"] },

    // ---- Transactions (more) ----
    { id: "IV83", category: "Transactions", difficulty: "Advanced", type: "Scenario",
      q: "What is the lost update problem and how do you prevent it?",
      a: `<p>Two transactions read the same row, both modify it, and the second overwrites the first's change — one update is lost. Prevent with <b>SELECT … FOR UPDATE</b> (pessimistic lock) or an <b>optimistic version check</b> (<code>UPDATE … WHERE version = :v</code> and retry if it fails).</p>`,
      tags: ["lost update", "locking", "concurrency"] },
    { id: "IV84", category: "Transactions", difficulty: "Intermediate", type: "Theory",
      q: "What does SELECT ... FOR UPDATE do?",
      a: `<p>It locks the selected rows until your transaction ends, so other transactions can't modify them — used to safely read-then-update (e.g. decrement stock). Variants like <code>FOR UPDATE SKIP LOCKED</code> power job queues by letting workers grab different rows.</p>`,
      tags: ["for update", "row lock", "queue"] },
    { id: "IV85", category: "Transactions", difficulty: "Advanced", type: "Theory",
      q: "What's a phantom read, with an example?",
      a: `<p>A transaction runs <code>SELECT COUNT(*) FROM orders WHERE status='pending'</code> twice; between them another transaction <b>inserts</b> a new pending order, so the second count is higher — a 'phantom' row appeared. Prevented at <b>SERIALIZABLE</b> (and by gap locks in MySQL's REPEATABLE READ).</p>`,
      tags: ["phantom read", "isolation"] },
    { id: "IV86", category: "Transactions", difficulty: "Intermediate", type: "Scenario",
      q: "How do idempotency keys prevent double charges?",
      a: `<p>The client sends a unique key with the request; the server stores it with a UNIQUE constraint. A retry with the same key hits the constraint (or returns the saved result) instead of creating a second charge. Combine with a transaction so the key and the effect commit together.</p>`,
      tags: ["idempotency", "unique", "retries"] },
    { id: "IV87", category: "Transactions", difficulty: "Advanced", type: "Scenario",
      q: "Why are long-running transactions dangerous?",
      a: `<p>They hold locks (blocking others), bloat MVCC versions (Postgres can't vacuum old rows), grow undo/redo logs, and raise deadlock and timeout risk. Keep transactions short: do slow work (API calls, file I/O) <i>outside</i> the transaction.</p>`,
      tags: ["long transaction", "locks", "mvcc"] },

    // ---- Tricky Gotchas / Puzzles (more) ----
    { id: "IV88", category: "Tricky Gotchas", difficulty: "Intermediate", type: "Practical",
      q: "Swap the values of two columns in one statement (no temp).",
      a: `<p>A single UPDATE evaluates the right side from the <i>old</i> values, so you can swap directly:</p>
          <p><code>UPDATE t SET a = b, b = a;</code></p>
          <p>In a procedural language you'd need a temp variable, but SQL's set-based assignment uses the pre-update snapshot.</p>`,
      tags: ["update", "swap", "puzzle"] },
    { id: "IV89", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Find days where revenue was higher than the previous day. (rising trend)",
      a: `<p>Aggregate per day, then compare to the prior day with LAG:</p>
          <p><code>WITH d AS (SELECT order_date, SUM(total) rev FROM orders GROUP BY order_date) SELECT order_date FROM (SELECT order_date, rev, LAG(rev) OVER (ORDER BY order_date) prev FROM d) x WHERE rev > prev;</code></p>
          <p>This is the LeetCode 'Rising Temperature' pattern (self-compare across consecutive dates).</p>`,
      tags: ["lag", "self join", "leetcode"] },
    { id: "IV90", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Find the highest-paid employee(s) in each department. (LeetCode 184)",
      a: `<p>Window approach handles ties:</p>
          <p><code>WITH r AS (SELECT name, department_id, salary, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) rk FROM employees) SELECT * FROM r WHERE rk = 1;</code></p>
          <p>RANK keeps all tied top earners; ROW_NUMBER would keep only one.</p>`,
      tags: ["rank", "greatest-n-per-group", "leetcode"] },
    { id: "IV91", category: "Tricky Gotchas", difficulty: "Basic", type: "Practical",
      q: "Find duplicate emails. (LeetCode 182)",
      a: `<p><code>SELECT email FROM customers GROUP BY email HAVING COUNT(*) > 1;</code></p>
          <p>Group by the column and keep groups bigger than one. To see how many times each repeats, also select <code>COUNT(*)</code>.</p>`,
      tags: ["duplicates", "group by", "having", "leetcode"] },
    { id: "IV92", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Write a query for the Nth highest salary that returns NULL if it doesn't exist.",
      a: `<p>Use DISTINCT + ordering + OFFSET; wrap so an empty result yields NULL:</p>
          <p><code>SELECT (SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 3) AS nth;</code></p>
          <p>OFFSET = N-1. The outer scalar SELECT returns NULL when there's no such row (instead of zero rows).</p>`,
      tags: ["nth highest", "offset", "null", "leetcode"] },
    { id: "IV93", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Pivot monthly sales by category into one row per month.",
      a: `<p>Group by month and use conditional SUMs as columns:</p>
          <p><code>SELECT substr(order_date,1,7) AS month, SUM(CASE WHEN category='Books' THEN amt END) AS books, SUM(CASE WHEN category='Toys' THEN amt END) AS toys FROM sales GROUP BY 1;</code></p>
          <p>One CASE per target column. Some DBs have a PIVOT keyword, but CASE is portable.</p>`,
      tags: ["pivot", "case", "reporting"] },
    { id: "IV94", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "How do you unpivot columns back into rows?",
      a: `<p>UNION the columns, or use a VALUES/CROSS JOIN trick:</p>
          <p><code>SELECT id, 'q1' AS qtr, q1 AS val FROM t UNION ALL SELECT id, 'q2', q2 FROM t UNION ALL SELECT id, 'q3', q3 FROM t;</code></p>
          <p>Each original column becomes a labelled row. Postgres has <code>UNNEST</code>; SQL Server has <code>UNPIVOT</code>.</p>`,
      tags: ["unpivot", "union all"] },
    { id: "IV95", category: "Tricky Gotchas", difficulty: "Advanced", type: "Practical",
      q: "Find missing IDs / gaps in a sequence.",
      a: `<p>Compare each row to the next id with LEAD; a gap exists when they differ by more than 1:</p>
          <p><code>SELECT id + 1 AS gap_start, next_id - 1 AS gap_end FROM (SELECT id, LEAD(id) OVER (ORDER BY id) next_id FROM orders) x WHERE next_id - id > 1;</code></p>`,
      tags: ["gaps", "lead", "sequence"] },
    { id: "IV96", category: "Tricky Gotchas", difficulty: "Intermediate", type: "Practical",
      q: "Get each customer's first and last order date.",
      a: `<p>Simple aggregation:</p>
          <p><code>SELECT customer_id, MIN(order_date) AS first_order, MAX(order_date) AS last_order FROM orders GROUP BY customer_id;</code></p>
          <p>To also get the order's <i>amount</i> on those dates, use window functions (FIRST_VALUE/LAST_VALUE) or a join back.</p>`,
      tags: ["min", "max", "group by"] },
    { id: "IV97", category: "Tricky Gotchas", difficulty: "Intermediate", type: "Practical",
      q: "Keep only the most recent row per customer (latest order).",
      a: `<p>Number rows newest-first per customer and keep the first:</p>
          <p><code>WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) rn FROM orders) SELECT * FROM r WHERE rn = 1;</code></p>
          <p>This 'latest record per group' pattern appears constantly in real reporting.</p>`,
      tags: ["latest per group", "row_number", "partition"] },

    // ---- Dates & Strings ----
    { id: "IV98", category: "Dates & Strings", difficulty: "Intermediate", type: "Practical",
      q: "How do you find rows from the last 30 days?",
      a: `<p>Compare to 'now minus interval' — syntax varies:</p>
          <ul><li>Postgres: <code>order_date >= NOW() - INTERVAL '30 days'</code></li>
          <li>MySQL: <code>order_date >= NOW() - INTERVAL 30 DAY</code></li>
          <li>SQLite: <code>order_date >= date('now','-30 day')</code></li></ul>
          <p>Keep the function on the constant side, not the column, so the index still works.</p>`,
      tags: ["dates", "interval", "filtering"] },
    { id: "IV99", category: "Dates & Strings", difficulty: "Intermediate", type: "Practical",
      q: "How do you extract the year or month from a date?",
      a: `<p>Postgres/standard: <code>EXTRACT(YEAR FROM order_date)</code> or <code>DATE_TRUNC('month', order_date)</code>. MySQL: <code>YEAR(d)</code>, <code>MONTH(d)</code>. SQLite: <code>strftime('%Y', d)</code>. For grouping by month, truncating to the first of the month keeps it sortable.</p>`,
      tags: ["extract", "date_trunc", "strftime"] },
    { id: "IV100", category: "Dates & Strings", difficulty: "Advanced", type: "Theory",
      q: "What are best practices for storing dates/times and timezones?",
      a: `<p>Store timestamps in <b>UTC</b> (use <code>TIMESTAMPTZ</code> in Postgres), convert to the user's timezone only for display. Don't store local times without an offset. Use proper date/time types, never strings, so comparisons and sorting work. Be careful with daylight-saving boundaries.</p>`,
      tags: ["timezone", "utc", "timestamptz"] },
    { id: "IV101", category: "Dates & Strings", difficulty: "Basic", type: "Theory",
      q: "How does string concatenation differ across databases?",
      a: `<p>Standard SQL & Postgres & Oracle use <code>||</code>: <code>first_name || ' ' || last_name</code>. SQL Server uses <code>+</code> (or <code>CONCAT</code>). MySQL uses <code>CONCAT(...)</code> (<code>||</code> means OR by default). <code>CONCAT</code> is the most portable and treats NULLs as empty.</p>`,
      tags: ["concat", "strings", "portability"] },
    { id: "IV102", category: "Dates & Strings", difficulty: "Intermediate", type: "Practical",
      q: "How do you do a case-insensitive search safely?",
      a: `<p>Lowercase both sides: <code>WHERE LOWER(email) = LOWER(:input)</code> — but that disables a plain index. Better: store a normalized column or use a <b>functional index</b> on <code>LOWER(email)</code>, or Postgres <code>ILIKE</code> / <code>citext</code>. Pick based on how often you search.</p>`,
      tags: ["case-insensitive", "lower", "functional index"] }
  ];

  // ============================================================
  // CONCEPTS — basics to advanced theory, normalization, db types, modern dbs
  // ============================================================
  const concepts = [
    // ---- Database Basics ----
    { id: "CN01", category: "Database Basics", difficulty: "Basic", type: "Theory",
      q: "What is a database, a DBMS, and an RDBMS?",
      a: `<p>A <b>database</b> is an organized collection of data. A <b>DBMS</b> (Database Management System) is software to store, retrieve and manage it. An <b>RDBMS</b> is a DBMS based on the <b>relational model</b> (tables with rows/columns, relationships, SQL) — e.g. PostgreSQL, MySQL, Oracle, SQL Server.</p>`,
      tags: ["dbms", "rdbms"] },
    { id: "CN02", category: "Database Basics", difficulty: "Basic", type: "Theory",
      q: "DDL, DML, DCL, TCL — what are these SQL sub-languages?",
      a: `<ul><li><b>DDL</b> (Data Definition): CREATE, ALTER, DROP, TRUNCATE.</li>
          <li><b>DML</b> (Data Manipulation): SELECT, INSERT, UPDATE, DELETE.</li>
          <li><b>DCL</b> (Data Control): GRANT, REVOKE.</li>
          <li><b>TCL</b> (Transaction Control): COMMIT, ROLLBACK, SAVEPOINT.</li></ul>`,
      tags: ["ddl", "dml", "dcl", "tcl"] },

    // ---- Keys & Relationships ----
    { id: "CN03", category: "Keys & Relationships", difficulty: "Basic", type: "Theory",
      q: "Primary key vs unique key vs foreign key?",
      a: `<ul><li><b>Primary key</b> — uniquely identifies a row; not null; one per table.</li>
          <li><b>Unique key</b> — enforces uniqueness; can allow one NULL (DB-dependent); can have several.</li>
          <li><b>Foreign key</b> — a column referencing another table's PK, enforcing referential integrity.</li></ul>`,
      tags: ["primary key", "unique", "foreign key"] },
    { id: "CN04", category: "Keys & Relationships", difficulty: "Intermediate", type: "Theory",
      q: "What are candidate, composite, super, and surrogate keys?",
      a: `<ul><li><b>Super key</b> — any set of columns that uniquely identifies a row.</li>
          <li><b>Candidate key</b> — a minimal super key (no redundant column).</li>
          <li><b>Composite key</b> — a key made of 2+ columns.</li>
          <li><b>Surrogate key</b> — an artificial id (e.g. auto-increment) used instead of a natural key.</li></ul>`,
      tags: ["candidate key", "surrogate key", "composite key"] },
    { id: "CN05", category: "Keys & Relationships", difficulty: "Intermediate", type: "Theory",
      q: "What are the cardinalities of relationships?",
      a: `<p><b>One-to-one</b> (rare; often merged), <b>one-to-many</b> (most common — e.g. a customer has many orders), and <b>many-to-many</b> (modeled with a junction table). Cardinality drives where the foreign key lives.</p>`,
      tags: ["relationships", "cardinality"] },

    // ---- Normalization ----
    { id: "CN06", category: "Normalization", difficulty: "Intermediate", type: "Theory",
      q: "What is normalization and why do we do it?",
      a: `<p><b>Normalization</b> organizes columns/tables to reduce <b>redundancy</b> and avoid <b>update/insert/delete anomalies</b>, by ensuring each fact is stored in exactly one place. It improves data integrity at the cost of more joins.</p>`,
      tags: ["normalization", "anomalies"] },
    { id: "CN07", category: "Normalization", difficulty: "Intermediate", type: "Theory",
      q: "Explain 1NF, 2NF and 3NF with the key idea of each.",
      a: `<ul><li><b>1NF</b> — atomic values (no repeating groups / arrays in a cell), each row unique.</li>
          <li><b>2NF</b> — 1NF + no <b>partial dependency</b> (non-key columns depend on the <i>whole</i> composite key, not part of it).</li>
          <li><b>3NF</b> — 2NF + no <b>transitive dependency</b> (non-key columns depend only on the key, not on other non-key columns).</li></ul>
          <p>Mnemonic: "the key, the whole key, and nothing but the key."</p>`,
      tags: ["1nf", "2nf", "3nf"] },
    { id: "CN08", category: "Normalization", difficulty: "Advanced", type: "Theory",
      q: "What is BCNF, and how does it differ from 3NF?",
      a: `<p><b>BCNF</b> (Boyce-Codd NF) is a stricter 3NF: for every functional dependency <code>X → Y</code>, <code>X</code> must be a <b>super key</b>. 3NF allows some dependencies where a non-prime attribute determines part of a candidate key; BCNF removes those edge cases. (4NF/5NF deal with multi-valued and join dependencies.)</p>`,
      tags: ["bcnf", "functional dependency"] },
    { id: "CN09", category: "Normalization", difficulty: "Advanced", type: "Scenario",
      q: "When would you intentionally denormalize?",
      a: `<p>When read performance matters more than write simplicity: reporting/analytics, caching computed aggregates, reducing expensive joins on hot paths, or in distributed/NoSQL systems. The cost is duplicated data you must keep in sync. Denormalize <i>deliberately</i>, after measuring.</p>`,
      tags: ["denormalization", "performance", "scenario"] },

    // ---- ACID & Transactions ----
    { id: "CN10", category: "Transactions", difficulty: "Intermediate", type: "Theory",
      q: "What is a transaction and what are COMMIT and ROLLBACK?",
      a: `<p>A <b>transaction</b> is a unit of work executed as a single atomic operation. <b>COMMIT</b> makes its changes permanent; <b>ROLLBACK</b> undoes them. <b>SAVEPOINT</b> lets you roll back part of a transaction.</p>`,
      tags: ["transaction", "commit", "rollback"] },
    { id: "CN11", category: "Transactions", difficulty: "Advanced", type: "Theory",
      q: "What is MVCC?",
      a: `<p><b>Multi-Version Concurrency Control</b>: instead of locking reads, the DB keeps multiple versions of a row so readers see a consistent snapshot while writers create new versions. Used by PostgreSQL, Oracle, MySQL InnoDB — readers don't block writers and vice versa.</p>`,
      tags: ["mvcc", "concurrency"] },

    // ---- Indexing ----
    { id: "CN12", category: "Indexing", difficulty: "Intermediate", type: "Theory",
      q: "Clustered vs non-clustered index?",
      a: `<p>A <b>clustered index</b> determines the physical order of rows (the table <i>is</i> the index leaf) — one per table (e.g. the PK in SQL Server / InnoDB). A <b>non-clustered index</b> is a separate structure pointing back to the rows — you can have many.</p>`,
      tags: ["clustered", "non-clustered", "index"] },
    { id: "CN13", category: "Indexing", difficulty: "Advanced", type: "Theory",
      q: "When is a B-tree index a poor choice, and what alternatives exist?",
      a: `<p>B-tree is great for equality and range queries on ordered data. Alternatives: <b>Hash</b> (equality only), <b>GIN/GiST</b> (full-text, arrays, JSON, geo in Postgres), <b>bitmap</b> (low-cardinality columns in warehouses), and <b>full-text</b> indexes for search.</p>`,
      tags: ["b-tree", "hash index", "gin", "full-text"] },

    // ---- Database Types ----
    { id: "CN14", category: "Database Types", difficulty: "Intermediate", type: "Theory",
      q: "SQL vs NoSQL — when would you choose each?",
      a: `<p><b>SQL/relational</b>: structured data, strong consistency, complex joins/transactions (finance, ERP). <b>NoSQL</b>: flexible/changing schema, massive scale, specific access patterns.</p>
          <p>NoSQL families: <b>document</b> (MongoDB), <b>key-value</b> (Redis, DynamoDB), <b>wide-column</b> (Cassandra), <b>graph</b> (Neo4j). Many modern systems use both ("polyglot persistence").</p>`,
      tags: ["sql vs nosql", "nosql"] },
    { id: "CN15", category: "Database Types", difficulty: "Advanced", type: "Theory",
      q: "OLTP vs OLAP, and what is a columnar database?",
      a: `<p><b>OLTP</b> (transaction processing): many small reads/writes, row-oriented, normalized (e.g. Postgres for an app). <b>OLAP</b> (analytics): large scans/aggregations, often <b>columnar</b> storage (stores each column together) for compression and fast aggregates — e.g. ClickHouse, BigQuery, Snowflake, Redshift.</p>`,
      tags: ["oltp", "olap", "columnar", "warehouse"] },
    { id: "CN16", category: "Database Types", difficulty: "Intermediate", type: "Theory",
      q: "What is a NewSQL / distributed SQL database?",
      a: `<p><b>NewSQL / distributed SQL</b> systems aim to give relational SQL + ACID with horizontal scalability of NoSQL — e.g. <b>CockroachDB</b>, <b>Google Spanner</b>, <b>YugabyteDB</b>, <b>TiDB</b>. They shard and replicate data across nodes while preserving transactions.</p>`,
      tags: ["newsql", "distributed sql", "spanner", "cockroachdb"] },

    // ---- Modern / latest ----
    { id: "CN17", category: "Modern & Latest", difficulty: "Intermediate", type: "Theory",
      q: "What are popular modern databases and what are they known for (as of the mid-2020s)?",
      a: `<ul><li><b>PostgreSQL</b> — the de-facto default; rich features, JSONB, extensions (PostGIS, pgvector).</li>
          <li><b>SQLite</b> — embedded, serverless (this app uses it!), now popular for edge/local-first.</li>
          <li><b>ClickHouse / DuckDB</b> — blazing columnar analytics (DuckDB = "SQLite for analytics").</li>
          <li><b>Snowflake / BigQuery</b> — cloud data warehouses.</li>
          <li><b>CockroachDB / Spanner</b> — distributed SQL.</li>
          <li><b>Redis</b> — in-memory cache/store.</li></ul>`,
      tags: ["postgres", "duckdb", "clickhouse", "snowflake", "trends"] },
    { id: "CN18", category: "Modern & Latest", difficulty: "Advanced", type: "Theory",
      q: "What is a vector database and why has it become important?",
      a: `<p>A <b>vector database</b> stores high-dimensional embeddings and finds the <b>nearest neighbors</b> by similarity — powering semantic search and Retrieval-Augmented Generation (RAG) for AI/LLM apps. Examples: <b>Pinecone</b>, <b>Weaviate</b>, <b>Milvus</b>, and <b>pgvector</b> (PostgreSQL extension). They use ANN indexes like HNSW.</p>`,
      tags: ["vector database", "embeddings", "rag", "pgvector", "ai"] },
    { id: "CN19", category: "Modern & Latest", difficulty: "Intermediate", type: "Theory",
      q: "What is a time-series database?",
      a: `<p>Optimized for timestamped data (metrics, IoT, monitoring): fast time-range queries, downsampling, retention policies, high write throughput. Examples: <b>InfluxDB</b>, <b>TimescaleDB</b> (Postgres extension), <b>Prometheus</b>.</p>`,
      tags: ["time-series", "influxdb", "timescaledb"] },

    // ---- Scaling & Distribution ----
    { id: "CN20", category: "Scaling & Distribution", difficulty: "Advanced", type: "Theory",
      q: "Explain the CAP theorem.",
      a: `<p>In a distributed system you can guarantee only <b>two of three</b> during a network partition: <b>C</b>onsistency, <b>A</b>vailability, <b>P</b>artition tolerance. Since partitions happen, you really choose <b>CP</b> (stay consistent, may reject requests) or <b>AP</b> (stay available, may serve stale data).</p>`,
      tags: ["cap theorem", "distributed"] },
    { id: "CN21", category: "Scaling & Distribution", difficulty: "Advanced", type: "Theory",
      q: "Replication vs sharding (partitioning)?",
      a: `<p><b>Replication</b> = copies of the same data on multiple nodes (read scaling + high availability; primary/replica). <b>Sharding</b> = splitting data across nodes by a key (write/storage scaling). They're often combined: shards, each replicated.</p>`,
      tags: ["replication", "sharding", "partitioning"] },
    { id: "CN22", category: "Scaling & Distribution", difficulty: "Intermediate", type: "Theory",
      q: "Vertical vs horizontal scaling?",
      a: `<p><b>Vertical</b> (scale up): bigger machine (more CPU/RAM) — simple but has a ceiling. <b>Horizontal</b> (scale out): more machines — needs replication/sharding and adds distributed-systems complexity, but scales much further.</p>`,
      tags: ["scaling", "vertical", "horizontal"] },

    // ---- Design scenarios ----
    { id: "CN23", category: "Design Scenarios", difficulty: "Intermediate", type: "Scenario",
      q: "How would you store hierarchical data (e.g. categories with subcategories)?",
      a: `<p>Options: <b>adjacency list</b> (a <code>parent_id</code> column — simple, query with recursive CTE), <b>path enumeration</b> (store '/1/4/9/'), <b>nested set</b> (left/right bounds — fast reads, slow writes), or <b>closure table</b> (a row per ancestor-descendant pair — flexible). Adjacency list + recursive CTE is the common default.</p>`,
      tags: ["hierarchy", "adjacency list", "closure table", "scenario"] },
    { id: "CN24", category: "Design Scenarios", difficulty: "Advanced", type: "Scenario",
      q: "How do you handle soft deletes and why?",
      a: `<p>Add an <code>is_deleted</code> flag or <code>deleted_at</code> timestamp instead of physically deleting, so data is recoverable and history is preserved. Trade-offs: queries must filter it out (consider a view or partial index), and it can complicate unique constraints (use a partial/filtered unique index).</p>`,
      tags: ["soft delete", "design", "scenario"] },
    { id: "CN25", category: "Design Scenarios", difficulty: "Intermediate", type: "Theory",
      q: "What is referential integrity and what do ON DELETE CASCADE / SET NULL do?",
      a: `<p><b>Referential integrity</b> ensures a foreign key always points to a valid parent row. On parent deletion you choose the action: <b>CASCADE</b> (delete children too), <b>SET NULL</b> (null the FK), <b>RESTRICT/NO ACTION</b> (block the delete). Pick based on whether children make sense without the parent.</p>`,
      tags: ["referential integrity", "on delete cascade", "foreign key"] },
    { id: "CN26", category: "Design Scenarios", difficulty: "Intermediate", type: "Theory",
      q: "What is a view, and what is a materialized view?",
      a: `<p>A <b>view</b> is a saved query (virtual table) — always live, no extra storage. A <b>materialized view</b> stores the query's results physically for fast reads, but must be <b>refreshed</b> to stay current. Use materialized views for expensive, infrequently-changing aggregations.</p>`,
      tags: ["view", "materialized view"] },

    // ---- SQL Language ----
    { id: "CN27", category: "SQL Language", difficulty: "Basic", type: "Theory",
      q: "What's the difference between a JOIN and a UNION?",
      a: `<p>A <b>JOIN</b> combines tables <b>side by side</b> (adds columns) by matching rows on a condition. A <b>UNION</b> stacks result sets <b>on top of each other</b> (adds rows); the inputs must have the same number and compatible types of columns.</p>`,
      tags: ["join", "union"] },
    { id: "CN28", category: "SQL Language", difficulty: "Intermediate", type: "Theory",
      q: "What are the set operators INTERSECT and EXCEPT?",
      a: `<p><b>UNION</b> = rows in either set, <b>INTERSECT</b> = rows in <i>both</i>, <b>EXCEPT</b> (MINUS in Oracle) = rows in the first but not the second. All remove duplicates unless you add <code>ALL</code>. MySQL historically lacked INTERSECT/EXCEPT (added in 8.0.31).</p>`,
      tags: ["intersect", "except", "set operators"] },
    { id: "CN29", category: "SQL Language", difficulty: "Intermediate", type: "Theory",
      q: "Scalar vs aggregate vs window functions?",
      a: `<ul><li><b>Scalar</b> — one value per row (<code>UPPER</code>, <code>ROUND</code>, <code>LENGTH</code>).</li>
          <li><b>Aggregate</b> — one value per group (<code>SUM</code>, <code>COUNT</code>) and collapse rows.</li>
          <li><b>Window</b> — compute across a set of rows but keep every row (<code>SUM() OVER(...)</code>).</li></ul>`,
      tags: ["scalar", "aggregate", "window"] },
    { id: "CN30", category: "SQL Language", difficulty: "Basic", type: "Theory",
      q: "What is a predicate, and what is the difference between = and LIKE?",
      a: `<p>A <b>predicate</b> is a condition that evaluates to TRUE/FALSE/UNKNOWN (used in WHERE/ON/HAVING). <code>=</code> tests exact equality; <code>LIKE</code> does pattern matching with <code>%</code> and <code>_</code> wildcards (e.g. <code>name LIKE 'A%'</code>).</p>`,
      tags: ["predicate", "like", "equality"] },
    { id: "CN31", category: "SQL Language", difficulty: "Intermediate", type: "Theory",
      q: "What is operator precedence, and why can AND/OR ordering bite you?",
      a: `<p><code>AND</code> binds tighter than <code>OR</code>, so <code>WHERE a = 1 OR a = 2 AND b = 3</code> means <code>a=1 OR (a=2 AND b=3)</code> — probably not what you wanted. Always use <b>parentheses</b> to make mixed AND/OR explicit.</p>`,
      tags: ["precedence", "and", "or", "gotcha"] },
    { id: "CN32", category: "SQL Language", difficulty: "Basic", type: "Theory",
      q: "What is the difference between implicit and explicit join syntax?",
      a: `<p><b>Implicit</b> (old style): <code>FROM a, b WHERE a.id = b.a_id</code> — easy to forget the condition and get a Cartesian product. <b>Explicit</b> (ANSI): <code>FROM a JOIN b ON a.id = b.a_id</code> — clearer and required for outer joins. Prefer explicit joins.</p>`,
      tags: ["join syntax", "ansi", "cartesian"] },

    // ---- Constraints & Integrity ----
    { id: "CN33", category: "Constraints & Integrity", difficulty: "Basic", type: "Theory",
      q: "What kinds of constraints can a column/table have?",
      a: `<ul><li><b>NOT NULL</b> — value required.</li><li><b>UNIQUE</b> — no duplicates.</li>
          <li><b>PRIMARY KEY</b> — unique + not null.</li><li><b>FOREIGN KEY</b> — references another table.</li>
          <li><b>CHECK</b> — a custom rule (<code>CHECK (price >= 0)</code>).</li><li><b>DEFAULT</b> — value used when none is given.</li></ul>
          <p>Constraints push data-quality rules into the database where they can't be bypassed.</p>`,
      tags: ["constraints", "not null", "check", "default"] },
    { id: "CN34", category: "Constraints & Integrity", difficulty: "Intermediate", type: "Theory",
      q: "What are the three types of data integrity?",
      a: `<ul><li><b>Entity integrity</b> — every row is uniquely identifiable (primary key, no NULL PKs).</li>
          <li><b>Referential integrity</b> — foreign keys point to existing rows.</li>
          <li><b>Domain integrity</b> — values are valid for the column (data type, CHECK, NOT NULL).</li></ul>`,
      tags: ["entity integrity", "referential integrity", "domain integrity"] },
    { id: "CN35", category: "Constraints & Integrity", difficulty: "Intermediate", type: "Theory",
      q: "What is a CHECK constraint? Give an example.",
      a: `<p>A rule the data must satisfy: <code>CHECK (salary &gt; 0)</code>, <code>CHECK (status IN ('active','inactive'))</code>. The database rejects any insert/update that breaks it. Great for enforcing business rules without application code.</p>`,
      tags: ["check constraint"] },
    { id: "CN36", category: "Constraints & Integrity", difficulty: "Advanced", type: "Theory",
      q: "What are deferrable constraints?",
      a: `<p>Normally constraints are checked immediately per statement. <b>Deferrable</b> constraints (Postgres/Oracle) can be checked at <b>COMMIT</b> instead, which lets you temporarily break referential integrity inside a transaction — useful for inserting mutually-referencing rows or bulk reordering.</p>`,
      tags: ["deferrable", "constraint", "transaction"] },
    { id: "CN37", category: "Constraints & Integrity", difficulty: "Intermediate", type: "Theory",
      q: "Can a UNIQUE constraint span multiple columns?",
      a: `<p>Yes — a <b>composite unique constraint</b> like <code>UNIQUE(user_id, role_id)</code> means the <i>combination</i> must be unique, even though each column can repeat alone. This is how junction tables prevent duplicate pairings.</p>`,
      tags: ["composite unique", "constraint"] },

    // ---- Stored Logic ----
    { id: "CN38", category: "Stored Logic", difficulty: "Intermediate", type: "Theory",
      q: "Stored procedure vs function — what's the difference?",
      a: `<p>A <b>function</b> returns a value and is meant to be used inside queries (and usually can't change data). A <b>stored procedure</b> performs actions (inserts/updates, multiple statements), can return multiple result sets, and is called with <code>CALL</code>/<code>EXEC</code> — not embedded in a SELECT.</p>`,
      tags: ["stored procedure", "function"] },
    { id: "CN39", category: "Stored Logic", difficulty: "Intermediate", type: "Theory",
      q: "What is a trigger and what types exist?",
      a: `<p>A <b>trigger</b> is code that runs automatically on an event. By timing: <b>BEFORE</b>, <b>AFTER</b>, or <b>INSTEAD OF</b> (for views); by event: INSERT/UPDATE/DELETE. Common uses: auditing, maintaining derived columns, enforcing complex rules.</p>`,
      tags: ["trigger", "before", "after"] },
    { id: "CN40", category: "Stored Logic", difficulty: "Advanced", type: "Scenario",
      q: "What are the downsides of triggers?",
      a: `<p>They run <b>hidden</b> logic that's easy to forget when debugging, can hurt performance and cause cascading/recursive firing, complicate bulk loads, and make behavior hard to reason about. Use them sparingly; prefer explicit application logic or constraints when possible.</p>`,
      tags: ["trigger", "anti-pattern", "performance"] },
    { id: "CN41", category: "Stored Logic", difficulty: "Advanced", type: "Theory",
      q: "What is a cursor and why is it usually discouraged?",
      a: `<p>A <b>cursor</b> processes a result set <b>row by row</b>. SQL is set-based and far faster at operating on whole sets, so row-by-row cursors ("RBAR") are usually slow. Prefer a set-based statement; use cursors only when logic truly must be sequential.</p>`,
      tags: ["cursor", "rbar", "set-based"] },
    { id: "CN42", category: "Stored Logic", difficulty: "Intermediate", type: "Theory",
      q: "What is a prepared statement and how does it help?",
      a: `<p>A <b>prepared statement</b> sends the SQL with placeholders (<code>?</code> / <code>:name</code>) once; the values are bound separately. Benefits: the plan can be reused (faster) and, crucially, values can't be interpreted as code — the #1 defense against <b>SQL injection</b>.</p>`,
      tags: ["prepared statement", "parameterized", "sql injection"] },
    { id: "CN43", category: "Stored Logic", difficulty: "Intermediate", type: "Theory",
      q: "What does it mean for a function to be deterministic?",
      a: `<p>A <b>deterministic</b> function always returns the same output for the same input (e.g. <code>UPPER(x)</code>). Non-deterministic ones (<code>NOW()</code>, <code>RANDOM()</code>) vary. Determinism matters because only deterministic expressions can be used in indexes, generated columns, and some replication scenarios.</p>`,
      tags: ["deterministic", "function"] },

    // ---- Security & Administration ----
    { id: "CN44", category: "Security & Admin", difficulty: "Intermediate", type: "Theory",
      q: "What is SQL injection and how do you prevent it?",
      a: `<p>SQL injection is when attacker-supplied input is concatenated into a query and executed as code (e.g. <code>' OR '1'='1</code>). Prevent it with <b>parameterized queries / prepared statements</b> (never string-concatenate user input), plus least-privilege accounts, input validation, and avoiding dynamic SQL.</p>`,
      tags: ["sql injection", "security", "parameterized"] },
    { id: "CN45", category: "Security & Admin", difficulty: "Basic", type: "Theory",
      q: "What do GRANT and REVOKE do, and what is least privilege?",
      a: `<p><b>GRANT</b> gives a user/role a permission (SELECT, INSERT, …); <b>REVOKE</b> takes it away. <b>Least privilege</b> means each account gets only the permissions it needs — so a leaked app credential can't drop tables. Group permissions into <b>roles</b> for manageability.</p>`,
      tags: ["grant", "revoke", "roles", "least privilege"] },
    { id: "CN46", category: "Security & Admin", difficulty: "Basic", type: "Theory",
      q: "Authentication vs authorization?",
      a: `<p><b>Authentication</b> = proving <i>who you are</i> (login/password, certificate). <b>Authorization</b> = deciding <i>what you're allowed to do</i> (permissions/roles). You authenticate first, then the system authorizes each action.</p>`,
      tags: ["authentication", "authorization"] },
    { id: "CN47", category: "Security & Admin", difficulty: "Advanced", type: "Theory",
      q: "Encryption at rest vs in transit, and column-level encryption?",
      a: `<p><b>At rest</b> = data on disk/backups is encrypted (TDE) so stolen files are useless. <b>In transit</b> = TLS encrypts data on the network. <b>Column-level</b> encryption protects specific sensitive fields (e.g. SSNs) even from DBAs, at the cost of not being able to index/search them normally.</p>`,
      tags: ["encryption", "tde", "tls"] },
    { id: "CN48", category: "Security & Admin", difficulty: "Advanced", type: "Theory",
      q: "What is row-level security (RLS)?",
      a: `<p><b>RLS</b> lets the database filter which rows each user can see/modify based on a policy (e.g. a tenant only sees rows where <code>tenant_id = current_tenant()</code>). It enforces multi-tenant isolation centrally instead of relying on every query to add the filter.</p>`,
      tags: ["row-level security", "multi-tenant"] },
    { id: "CN49", category: "Security & Admin", difficulty: "Intermediate", type: "Theory",
      q: "What backup types exist (full, incremental, differential)?",
      a: `<ul><li><b>Full</b> — everything; simplest to restore, largest.</li>
          <li><b>Differential</b> — changes since the last <i>full</i>.</li>
          <li><b>Incremental</b> — changes since the last backup of any kind (smallest, but restore needs the chain).</li></ul>
          <p>Combined with logs, they enable <b>point-in-time recovery</b>.</p>`,
      tags: ["backup", "incremental", "differential"] },

    // ---- Reliability & Recovery ----
    { id: "CN50", category: "Reliability & Recovery", difficulty: "Advanced", type: "Theory",
      q: "What is a Write-Ahead Log (WAL) / transaction log?",
      a: `<p>Before changing data files, the DB first writes the change to an append-only <b>log</b> and flushes it to disk. If the server crashes, it <b>replays</b> the log to recover committed transactions and roll back incomplete ones. WAL is what makes the <b>D</b>urability in ACID possible.</p>`,
      tags: ["wal", "transaction log", "durability"] },
    { id: "CN51", category: "Reliability & Recovery", difficulty: "Advanced", type: "Theory",
      q: "What is a checkpoint?",
      a: `<p>A <b>checkpoint</b> periodically flushes in-memory dirty pages to the data files and records a safe point in the log. It bounds how much log must be replayed after a crash (faster recovery) and lets old log segments be reused/archived.</p>`,
      tags: ["checkpoint", "recovery"] },
    { id: "CN52", category: "Reliability & Recovery", difficulty: "Advanced", type: "Theory",
      q: "What is point-in-time recovery (PITR)?",
      a: `<p>Restore a full backup, then replay the transaction logs up to a chosen moment — e.g. just <i>before</i> a bad DELETE at 14:32. PITR needs continuous log archiving and is the safety net for human errors and corruption.</p>`,
      tags: ["pitr", "recovery", "backup"] },
    { id: "CN53", category: "Reliability & Recovery", difficulty: "Intermediate", type: "Theory",
      q: "What's the difference between RPO and RTO?",
      a: `<p><b>RPO</b> (Recovery Point Objective) = how much <i>data</i> you can afford to lose (e.g. 5 minutes). <b>RTO</b> (Recovery Time Objective) = how long you can be <i>down</i>. They drive your backup frequency and HA design.</p>`,
      tags: ["rpo", "rto", "disaster recovery"] },
    { id: "CN54", category: "Reliability & Recovery", difficulty: "Advanced", type: "Theory",
      q: "How does high availability with failover work?",
      a: `<p>A <b>primary</b> streams its log to one or more <b>standby</b> replicas. If the primary dies, a <b>failover</b> promotes a standby to primary (manual or automatic). Synchronous replication = zero data loss but higher latency; asynchronous = faster but can lose the last few transactions.</p>`,
      tags: ["high availability", "failover", "standby"] },

    // ---- Storage & Internals ----
    { id: "CN55", category: "Storage Internals", difficulty: "Advanced", type: "Theory",
      q: "How is table data physically stored (pages/blocks, heap)?",
      a: `<p>Data lives in fixed-size <b>pages/blocks</b> (commonly 8KB) grouped into files. A <b>heap</b> is an unordered pile of rows; an <b>index</b> (or clustered index) imposes order. The engine reads/writes whole pages and caches them in memory.</p>`,
      tags: ["pages", "heap", "blocks"] },
    { id: "CN56", category: "Storage Internals", difficulty: "Advanced", type: "Theory",
      q: "What is the buffer pool / page cache?",
      a: `<p>An in-memory cache of recently used data/index pages. Reads/writes hit RAM first and are flushed to disk later, so a well-sized buffer pool dramatically cuts disk I/O. A high cache <b>hit ratio</b> is key to performance.</p>`,
      tags: ["buffer pool", "cache", "memory"] },
    { id: "CN57", category: "Storage Internals", difficulty: "Advanced", type: "Theory",
      q: "B-tree vs LSM-tree storage engines?",
      a: `<p><b>B-tree</b> (Postgres, MySQL InnoDB) updates pages in place — great for reads and range scans. <b>LSM-tree</b> (Cassandra, RocksDB) buffers writes in memory and flushes sorted files, merging them later (compaction) — great for very high write throughput. Trade-off: LSM has faster writes but read/compaction overhead.</p>`,
      tags: ["b-tree", "lsm-tree", "storage engine"] },
    { id: "CN58", category: "Storage Internals", difficulty: "Advanced", type: "Theory",
      q: "Row store vs column store at the storage level?",
      a: `<p>A <b>row store</b> keeps all of a row's columns together — efficient for reading/writing whole records (OLTP). A <b>column store</b> keeps each column together — so analytics that scan a few columns over millions of rows read far less data and compress better (OLAP).</p>`,
      tags: ["row store", "column store"] },
    { id: "CN59", category: "Storage Internals", difficulty: "Intermediate", type: "Theory",
      q: "What is fragmentation, and what do VACUUM/REBUILD do?",
      a: `<p>Updates and deletes leave gaps and out-of-order pages (<b>fragmentation</b>), wasting space and slowing scans. Postgres <b>VACUUM</b> reclaims dead row versions (from MVCC); other engines <b>rebuild/reorganize</b> indexes. <b>Fill factor</b> leaves free space per page to reduce page splits.</p>`,
      tags: ["vacuum", "fragmentation", "fill factor"] },
    { id: "CN60", category: "Storage Internals", difficulty: "Intermediate", type: "Theory",
      q: "What is a tablespace?",
      a: `<p>A <b>tablespace</b> maps database objects to physical storage locations, letting admins place hot tables/indexes on fast disks and big archives on cheaper ones, and manage growth and I/O separately.</p>`,
      tags: ["tablespace", "storage"] },

    // ---- Query Processing ----
    { id: "CN61", category: "Query Processing", difficulty: "Advanced", type: "Theory",
      q: "What does the query optimizer do? Cost-based vs rule-based?",
      a: `<p>The <b>optimizer</b> turns your SQL into an efficient execution plan, choosing join order, algorithms and index usage. A <b>cost-based</b> optimizer (modern default) estimates the cost of alternatives using statistics; an older <b>rule-based</b> one follows fixed heuristics.</p>`,
      tags: ["optimizer", "cost-based", "plan"] },
    { id: "CN62", category: "Query Processing", difficulty: "Advanced", type: "Theory",
      q: "Why are statistics and histograms important?",
      a: `<p>The optimizer relies on <b>statistics</b> (row counts, distinct values, data distribution via <b>histograms</b>) to estimate how many rows each step returns. Stale or missing stats lead to bad plans (e.g. choosing a scan over an index). Keep them updated (<code>ANALYZE</code>).</p>`,
      tags: ["statistics", "histogram", "cardinality"] },
    { id: "CN63", category: "Query Processing", difficulty: "Advanced", type: "Theory",
      q: "Logical plan vs physical plan?",
      a: `<p>The <b>logical plan</b> says <i>what</i> to do (relational operations: filter, join, aggregate). The <b>physical plan</b> says <i>how</i>: which join algorithm (hash/merge/nested loop), which index, scan vs seek. <code>EXPLAIN</code> shows the physical plan.</p>`,
      tags: ["logical plan", "physical plan", "explain"] },
    { id: "CN64", category: "Query Processing", difficulty: "Advanced", type: "Theory",
      q: "What is query rewriting?",
      a: `<p>The optimizer transforms a query into an equivalent but cheaper form before planning — e.g. flattening subqueries into joins, pushing filters down, eliminating redundant joins, or simplifying expressions. It's why two different-looking queries can run identically.</p>`,
      tags: ["query rewrite", "optimizer", "predicate pushdown"] },
    { id: "CN65", category: "Query Processing", difficulty: "Intermediate", type: "Theory",
      q: "What is a query hint, and should you use one?",
      a: `<p>A <b>hint</b> overrides the optimizer (force an index, a join type, etc.). Use sparingly — it can fix a bad plan now but becomes stale as data grows. Prefer fixing stats/indexes/the query first; treat hints as a last resort.</p>`,
      tags: ["hint", "optimizer"] },

    // ---- Normalization (deeper) ----
    { id: "CN66", category: "Normalization", difficulty: "Advanced", type: "Theory",
      q: "What is a functional dependency?",
      a: `<p>A <b>functional dependency</b> <code>X → Y</code> means X determines Y: knowing X fixes Y (e.g. <code>employee_id → name</code>). Normalization is essentially about organizing tables so that every non-key attribute depends on the key — functional dependencies are the formal tool for reasoning about it.</p>`,
      tags: ["functional dependency", "normalization"] },
    { id: "CN67", category: "Normalization", difficulty: "Advanced", type: "Theory",
      q: "What is 4NF (and multi-valued dependencies)?",
      a: `<p><b>4NF</b> removes <b>multi-valued dependencies</b>: when one key independently determines two separate sets of values (e.g. an employee's <i>skills</i> and their <i>languages</i>), storing them in one table creates spurious combinations. 4NF splits them into separate tables.</p>`,
      tags: ["4nf", "multi-valued dependency"] },
    { id: "CN68", category: "Normalization", difficulty: "Advanced", type: "Theory",
      q: "What is 5NF (join dependency)?",
      a: `<p><b>5NF</b> (Project-Join NF) deals with cases where a table can be losslessly split into three or more tables but not fewer — eliminating redundancy from complex <b>join dependencies</b>. It's rare in practice; most designs stop at 3NF/BCNF.</p>`,
      tags: ["5nf", "join dependency"] },
    { id: "CN69", category: "Normalization", difficulty: "Advanced", type: "Theory",
      q: "What is a lossless (non-additive) decomposition?",
      a: `<p>When you split a table, the decomposition is <b>lossless</b> if joining the pieces back gives exactly the original rows (no spurious extras). A safe split shares a key that's a candidate key of at least one piece. You also want <b>dependency preservation</b> so constraints can still be enforced per table.</p>`,
      tags: ["lossless decomposition", "dependency preservation"] },

    // ---- NoSQL Deep Dive ----
    { id: "CN70", category: "NoSQL Deep Dive", difficulty: "Intermediate", type: "Theory",
      q: "What is a document database and when is it a good fit?",
      a: `<p>Stores self-contained <b>documents</b> (JSON/BSON) with flexible schema — e.g. MongoDB. Great when data is naturally nested (a product with variants/reviews) and read together, and when the schema evolves often. Weaker at multi-document transactions and complex cross-collection joins.</p>`,
      tags: ["document db", "mongodb", "json"] },
    { id: "CN71", category: "NoSQL Deep Dive", difficulty: "Intermediate", type: "Theory",
      q: "What is a key-value store?",
      a: `<p>A giant distributed hash map: <code>GET key</code> / <code>SET key value</code>. Extremely fast and scalable for caching, sessions, and simple lookups — e.g. Redis (in-memory) and DynamoDB. You design around the <b>access key</b> because there's no rich querying.</p>`,
      tags: ["key-value", "redis", "dynamodb"] },
    { id: "CN72", category: "NoSQL Deep Dive", difficulty: "Advanced", type: "Theory",
      q: "What is a wide-column store like Cassandra?",
      a: `<p>Rows are grouped by a <b>partition key</b> and can have many columns; data is distributed and written fast (LSM-based). You model tables around your <b>queries</b> (query-first design) and often duplicate data, because joins and ad-hoc queries aren't supported. Great for huge write-heavy, time-series-like workloads.</p>`,
      tags: ["wide-column", "cassandra", "partition key"] },
    { id: "CN73", category: "NoSQL Deep Dive", difficulty: "Intermediate", type: "Theory",
      q: "What is a graph database and what is it good for?",
      a: `<p>Stores <b>nodes</b> and <b>edges</b> (relationships) as first-class citizens, so traversals like 'friends of friends' or shortest path are fast — e.g. Neo4j with the Cypher language. Ideal for social networks, fraud rings, recommendations, and knowledge graphs.</p>`,
      tags: ["graph db", "neo4j", "traversal"] },
    { id: "CN74", category: "NoSQL Deep Dive", difficulty: "Advanced", type: "Theory",
      q: "What is BASE and eventual consistency (vs ACID)?",
      a: `<p>Many NoSQL systems trade ACID for <b>BASE</b>: <b>B</b>asically <b>A</b>vailable, <b>S</b>oft state, <b>E</b>ventually consistent. Writes propagate to replicas over time, so a read might briefly return stale data, but the system stays available and scalable. Fine for likes/feeds, risky for money.</p>`,
      tags: ["base", "eventual consistency", "acid"] },
    { id: "CN75", category: "NoSQL Deep Dive", difficulty: "Intermediate", type: "Scenario",
      q: "When is NoSQL the wrong choice?",
      a: `<p>When you need multi-row <b>transactions</b>, strong consistency, complex ad-hoc <b>joins</b>/reporting, or strict data integrity (finance, ERP). Picking NoSQL just for 'scale' when a tuned relational DB would do often adds complexity and data-duplication headaches.</p>`,
      tags: ["nosql", "trade-offs", "scenario"] },

    // ---- Distributed & Big Data ----
    { id: "CN76", category: "Distributed & Big Data", difficulty: "Advanced", type: "Theory",
      q: "What is consistent hashing and why is it used?",
      a: `<p>A technique to map keys to nodes around a hash 'ring' so that adding/removing a node only remaps a <b>small fraction</b> of keys (not everything). It's the backbone of distributed caches and databases (DynamoDB, Cassandra) for balanced, low-churn sharding.</p>`,
      tags: ["consistent hashing", "sharding"] },
    { id: "CN77", category: "Distributed & Big Data", difficulty: "Advanced", type: "Theory",
      q: "What are quorum reads/writes (the R + W > N rule)?",
      a: `<p>With N replicas, a write must be acknowledged by W of them and a read must consult R. If <b>R + W &gt; N</b>, every read overlaps at least one node with the latest write, giving strong consistency while tolerating some node failures. Tuning R/W trades consistency vs latency.</p>`,
      tags: ["quorum", "replication", "consistency"] },
    { id: "CN78", category: "Distributed & Big Data", difficulty: "Advanced", type: "Theory",
      q: "Two-phase commit vs the Saga pattern?",
      a: `<p><b>2PC</b> coordinates a single atomic commit across services with a prepare/commit handshake — strong but blocking and fragile if the coordinator dies. <b>Saga</b> breaks a distributed transaction into local steps, each with a <b>compensating</b> action to undo on failure — more resilient and the common choice in microservices.</p>`,
      tags: ["2pc", "saga", "distributed transaction"] },
    { id: "CN79", category: "Distributed & Big Data", difficulty: "Advanced", type: "Theory",
      q: "Leader-follower vs multi-leader vs leaderless replication?",
      a: `<ul><li><b>Leader-follower</b> — one node takes writes, others replicate (simple, common).</li>
          <li><b>Multi-leader</b> — several accept writes (good across regions, but conflicts to resolve).</li>
          <li><b>Leaderless</b> — any replica accepts writes, using quorums (Dynamo-style; high availability).</li></ul>`,
      tags: ["replication", "leader", "leaderless"] },
    { id: "CN80", category: "Distributed & Big Data", difficulty: "Intermediate", type: "Theory",
      q: "Data lake vs data warehouse vs lakehouse?",
      a: `<p><b>Warehouse</b> — structured, schema-on-write, optimized for SQL analytics (Snowflake, BigQuery). <b>Lake</b> — raw files of any type, schema-on-read, cheap and flexible (S3 + Parquet). <b>Lakehouse</b> — adds warehouse-like tables/transactions on top of a lake (Databricks Delta, Apache Iceberg).</p>`,
      tags: ["data lake", "warehouse", "lakehouse", "iceberg"] },
    { id: "CN81", category: "Distributed & Big Data", difficulty: "Intermediate", type: "Theory",
      q: "Batch vs stream processing, and what is CDC?",
      a: `<p><b>Batch</b> processes large chunks on a schedule (nightly ETL). <b>Stream</b> processes events continuously in near-real-time (Kafka + Flink/Spark). <b>Change Data Capture (CDC)</b> reads a database's transaction log to stream row changes into other systems, keeping warehouses/caches in sync without heavy queries.</p>`,
      tags: ["batch", "stream", "cdc", "kafka"] },

    // ---- Cloud & Modern Ops ----
    { id: "CN82", category: "Cloud & Ops", difficulty: "Intermediate", type: "Theory",
      q: "What is a managed / serverless database service?",
      a: `<p><b>Managed</b> services (AWS RDS, Cloud SQL, Azure SQL) run the engine for you — backups, patching, replication handled. <b>Serverless</b> ones (Aurora Serverless, Neon, PlanetScale) auto-scale capacity and bill per usage, scaling to near-zero when idle. You trade some control for far less operational work.</p>`,
      tags: ["managed", "serverless", "rds", "aurora"] },
    { id: "CN83", category: "Cloud & Ops", difficulty: "Intermediate", type: "Theory",
      q: "Why is connection pooling important?",
      a: `<p>Opening a DB connection is expensive, and each one uses server memory. A <b>connection pool</b> keeps a set of reusable connections, so many requests share a few connections instead of constantly opening/closing them. Essential for web apps and serverless (e.g. PgBouncer) to avoid 'too many connections'.</p>`,
      tags: ["connection pool", "pgbouncer", "scaling"] },
    { id: "CN84", category: "Cloud & Ops", difficulty: "Intermediate", type: "Theory",
      q: "How do read replicas help scale, and what's the catch?",
      a: `<p>Read replicas copy the primary and serve <b>read</b> traffic, scaling reads and offloading reporting. The catch is <b>replication lag</b>: a replica may be slightly behind, so a user might not immediately see their own write ('read-your-writes' issues). Route critical reads to the primary.</p>`,
      tags: ["read replica", "replication lag", "scaling"] },
    { id: "CN85", category: "Cloud & Ops", difficulty: "Advanced", type: "Theory",
      q: "What sharding strategies exist (range, hash, geo)?",
      a: `<ul><li><b>Range</b> — split by value ranges (A–M, N–Z); easy range scans but risk hot spots.</li>
          <li><b>Hash</b> — hash the key for even distribution; loses range locality.</li>
          <li><b>Geo/directory</b> — route by region or a lookup table.</li></ul>
          <p>Choosing a good <b>shard key</b> (high cardinality, even access) is the hardest and most important decision.</p>`,
      tags: ["sharding", "shard key", "range", "hash"] },
    { id: "CN86", category: "Cloud & Ops", difficulty: "Intermediate", type: "Scenario",
      q: "Your app gets 'too many connections' errors under load. What do you do?",
      a: `<p>Add a <b>connection pooler</b> (PgBouncer / built-in pool) and cap pool size sensibly; don't open a connection per request. Reuse connections, shorten transaction time, move heavy reads to a <b>replica</b>, and cache hot results. Raising <code>max_connections</code> alone usually just moves the bottleneck to memory.</p>`,
      tags: ["connections", "pooling", "scenario"] },

    // ---- Data Modeling (build a data model + types, using the Nimbus Retail datasets) ----
    { id: "DM01", category: "Data Modeling", difficulty: "Basic", type: "Theory",
      q: "What is a data model, and what are the conceptual, logical and physical levels?",
      a: `<p>A <b>data model</b> is a blueprint of what data you store and how it relates. It's built in three levels of increasing detail:</p>
          <ul><li><b>Conceptual</b> — the big picture: entities and relationships, no columns. ("Customers place Orders; Orders contain Products.")</li>
          <li><b>Logical</b> — adds attributes, keys and data types, still database-agnostic. (Order has id, date, status, total.)</li>
          <li><b>Physical</b> — the actual <code>CREATE TABLE</code> with indexes, constraints and engine-specific types.</li></ul>
          <p>Our app's six tables (departments, employees, customers, products, orders, order_items) are the <i>physical</i> model of a conceptual "an HR + e-commerce company" idea.</p>`,
      tags: ["data model", "conceptual", "logical", "physical"] },
    { id: "DM02", category: "Data Modeling", difficulty: "Intermediate", type: "Practical",
      q: "Walk me through the steps to build a data model from scratch.",
      a: `<p>A practical recipe, using our store as the example:</p>
          <ol><li><b>List the entities</b> (the nouns): customer, product, order, employee, department.</li>
          <li><b>Define attributes</b> for each (customer → name, email, city, country, signup_date).</li>
          <li><b>Pick a primary key</b> for each entity (usually a surrogate <code>id</code>).</li>
          <li><b>Find the relationships & cardinality</b>: a customer has <i>many</i> orders (1-to-many); an order contains <i>many</i> products and a product appears in <i>many</i> orders (many-to-many).</li>
          <li><b>Resolve many-to-many</b> with a junction table — that's exactly what <code>order_items</code> is.</li>
          <li><b>Add foreign keys</b> (orders.customer_id → customers.id).</li>
          <li><b>Normalize</b> to remove redundancy, then <b>add indexes</b> on FKs and common filters.</li></ol>
          <p>Tip: model the <i>questions you'll ask</i>, not just the things that exist.</p>`,
      tags: ["how to", "steps", "design process"] },
    { id: "DM03", category: "Data Modeling", difficulty: "Intermediate", type: "Theory",
      q: "What is an ER diagram? Describe the relationships in the Nimbus Retail schema.",
      a: `<p>An <b>Entity-Relationship (ER) diagram</b> draws entities as boxes and relationships as lines (with "crow's foot" symbols for one/many). Our schema reads as:</p>
          <ul><li><b>departments 1—∞ employees</b> (employees.department_id)</li>
          <li><b>employees 1—∞ employees</b> (manager_id — a self relationship)</li>
          <li><b>customers 1—∞ orders</b> (orders.customer_id)</li>
          <li><b>employees 1—∞ orders</b> (orders.employee_id — who handled it)</li>
          <li><b>orders 1—∞ order_items ∞—1 products</b> — order_items resolves the many-to-many between orders and products.</li></ul>`,
      tags: ["er diagram", "relationships", "crow's foot"] },
    { id: "DM04", category: "Data Modeling", difficulty: "Intermediate", type: "Theory",
      q: "What is a junction (bridge) table, and why is order_items one?",
      a: `<p>A junction table resolves a <b>many-to-many</b> relationship into two one-to-many relationships. An order has many products and a product is in many orders, so we can't store that with a single foreign key. <code>order_items(order_id, product_id, quantity, unit_price)</code> sits in the middle — each row is one product line on one order. The extra columns (quantity, unit_price) are facts about the <i>relationship</i> itself.</p>`,
      tags: ["junction table", "many-to-many", "bridge"] },
    { id: "DM05", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "What are weak entities and identifying vs non-identifying relationships?",
      a: `<p>A <b>weak entity</b> can't exist without its parent — an <code>order_item</code> is meaningless without its <code>order</code>. Its key includes the parent's key (an <b>identifying</b> relationship). A <b>non-identifying</b> relationship is a normal FK where the child can stand alone (an employee exists even if its department row is removed). Recognising weak entities tells you where <code>ON DELETE CASCADE</code> usually makes sense.</p>`,
      tags: ["weak entity", "identifying relationship"] },
    { id: "DM06", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "Relational (3NF/OLTP) vs Dimensional (star schema/OLAP) modeling — what's the difference?",
      a: `<p><b>Relational / 3NF</b> modeling (what our app uses) minimizes redundancy and is optimized for <b>transactions</b> — lots of small inserts/updates with integrity. <b>Dimensional</b> modeling is built for <b>analytics</b>: a central <b>fact</b> table of measurements surrounded by <b>dimension</b> tables you filter and group by. It deliberately denormalizes for fast, simple aggregation queries. Rule of thumb: 3NF for the app database, dimensional for the data warehouse.</p>`,
      tags: ["3nf", "dimensional", "oltp", "olap"] },
    { id: "DM07", category: "Data Modeling", difficulty: "Advanced", type: "Practical",
      q: "How would you turn our orders data into a star schema?",
      a: `<p>Pick the business event to measure — a <b>sales line</b> — as the fact, and describe it with dimensions:</p>
          <ul><li><b>fact_sales</b> (one row per order_items line): quantity, unit_price, line_total, plus foreign keys to each dimension.</li>
          <li><b>dim_product</b> (from products): name, category, price.</li>
          <li><b>dim_customer</b> (from customers): name, city, country.</li>
          <li><b>dim_employee</b> (from employees): name, department.</li>
          <li><b>dim_date</b> (from order_date): year, quarter, month, day — almost always a dimension.</li></ul>
          <p>Then "revenue by category by month" is a simple join of fact_sales to dim_product and dim_date with a GROUP BY — no deep joins.</p>`,
      tags: ["star schema", "fact", "dimension", "warehouse"] },
    { id: "DM08", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "Star schema vs snowflake schema?",
      a: `<p>In a <b>star</b>, each dimension is a single flat table (dim_product holds the category name directly) — fewer joins, faster, the common default. In a <b>snowflake</b>, dimensions are normalized into sub-tables (dim_product → dim_category) — saves space and avoids update anomalies but needs more joins. Most warehouses prefer star for simplicity and speed.</p>`,
      tags: ["star schema", "snowflake schema"] },
    { id: "DM09", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "What are fact tables and the types of facts and measures?",
      a: `<p>A <b>fact</b> table stores measurements of a business process at a grain (e.g. one row per sale line). Measure types:</p>
          <ul><li><b>Additive</b> — can be summed across all dimensions (revenue, quantity).</li>
          <li><b>Semi-additive</b> — summable across some dimensions but not time (account balance, inventory level).</li>
          <li><b>Non-additive</b> — can't be summed (ratios, percentages, unit_price) — recompute from additive parts instead.</li></ul>
          <p>Always define the <b>grain</b> (what one row means) before adding columns.</p>`,
      tags: ["fact table", "additive", "grain", "measures"] },
    { id: "DM10", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "What are Slowly Changing Dimensions (SCD types 1, 2, 3)?",
      a: `<p>How you handle a dimension attribute that changes over time (e.g. a customer moves city):</p>
          <ul><li><b>Type 1</b> — overwrite the old value (no history).</li>
          <li><b>Type 2</b> — add a new row with valid-from/valid-to dates and an "is_current" flag (full history; most common).</li>
          <li><b>Type 3</b> — keep a "previous value" column (limited history).</li></ul>
          <p>Type 2 lets you answer "what city was the customer in <i>when</i> they ordered?" correctly.</p>`,
      tags: ["scd", "history", "dimension"] },
    { id: "DM11", category: "Data Modeling", difficulty: "Advanced", type: "Theory",
      q: "What are surrogate keys and why are they preferred in warehouses?",
      a: `<p>A <b>surrogate key</b> is a meaningless auto-generated id (like our <code>id</code> columns) used as the primary key instead of a <b>natural key</b> (email, SKU). Benefits: stable (natural values change), compact, and essential for SCD Type 2 where the same business entity has multiple rows over time. Keep the natural/business key as a separate, indexed column.</p>`,
      tags: ["surrogate key", "natural key", "warehouse"] },
    { id: "DM12", category: "Data Modeling", difficulty: "Intermediate", type: "Theory",
      q: "What are modern modeling approaches beyond star schemas (Data Vault, OBT, wide tables)?",
      a: `<ul><li><b>One Big Table (OBT) / wide tables</b> — pre-join everything into one denormalized table; loved by columnar engines (BigQuery, DuckDB) because storage is cheap and joins are avoided.</li>
          <li><b>Data Vault</b> — Hubs (keys), Links (relationships), Satellites (attributes) — very flexible and auditable for large enterprise warehouses.</li>
          <li><b>Medallion (bronze/silver/gold)</b> — raw → cleaned → business-ready layers, common in lakehouses.</li></ul>`,
      tags: ["data vault", "obt", "wide table", "medallion", "modern"] },
    { id: "DM13", category: "Data Modeling", difficulty: "Intermediate", type: "Theory",
      q: "Data modeling tips, tricks and common mistakes.",
      a: `<p><b>Do:</b></p>
          <ul><li>Give every table a surrogate <code>id</code> primary key.</li>
          <li>Use the right type — <code>DECIMAL</code> for money (never FLOAT), proper date/time types, store times in UTC.</li>
          <li>Name consistently (singular vs plural, <code>customer_id</code> everywhere) and index your foreign keys.</li>
          <li>Add NOT NULL, UNIQUE, CHECK and FK constraints — let the database protect data quality.</li>
          <li>Model the queries you'll run, and document the grain of fact tables.</li></ul>
          <p><b>Avoid:</b> comma-separated lists in one column, "god tables" with 80 columns, EAV (entity-attribute-value) unless truly needed, storing computed values you can derive, and premature denormalization before measuring.</p>`,
      tags: ["tips", "best practices", "mistakes", "anti-patterns"] },
    { id: "DM14", category: "Data Modeling", difficulty: "Intermediate", type: "Scenario",
      q: "When should I normalize vs denormalize my model?",
      a: `<p><b>Normalize</b> (3NF) for the operational/app database where data changes constantly — it guarantees integrity and avoids anomalies. <b>Denormalize</b> for read-heavy analytics, dashboards and APIs where you join the same tables repeatedly — duplicate data to skip joins, then keep copies in sync via ETL or triggers. The classic pattern: <b>normalized OLTP database</b> feeds a <b>denormalized warehouse</b> for reporting.</p>`,
      tags: ["normalize", "denormalize", "scenario", "etl"] }
  ];

  // Runnable queries for the "Try in editor" button — all valid & non-destructive
  // against the live Nimbus Retail dataset (SELECT-only).
  const tryInEditor = {
    IV10: `-- Second highest salary (DENSE_RANK handles ties)
SELECT salary
FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r
  FROM employees
) t
WHERE r = 2;`,
    IV11: `-- Find duplicates: cities shared by more than one customer
SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city
HAVING COUNT(*) > 1
ORDER BY customers DESC;`,
    IV16: `-- Running total + 3-row moving average of order totals
SELECT order_date, total,
       SUM(total) OVER (ORDER BY order_date, id) AS running_total,
       ROUND(AVG(total) OVER (ORDER BY order_date, id
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3
FROM orders
ORDER BY order_date, id
LIMIT 50;`,
    IV17: `-- Top 3 highest-paid employees per department
WITH ranked AS (
  SELECT name, department_id, salary,
         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn
  FROM employees
)
SELECT * FROM ranked WHERE rn <= 3
ORDER BY department_id, rn;`,
    IV25: `-- The wrong way returns 0 (col = NULL is never true)
SELECT COUNT(*) AS wrong_way FROM orders WHERE status = NULL;
-- The correct way uses IS NULL:
-- SELECT COUNT(*) FROM orders WHERE status IS NULL;`,
    IV35: `-- Bucket employees into salary bands with CASE
SELECT name, salary,
       CASE WHEN salary >= 100000 THEN 'High'
            WHEN salary >= 60000  THEN 'Mid'
            ELSE 'Low' END AS band
FROM employees
ORDER BY salary DESC;`,
    IV44: `-- List the product ids in each order
SELECT order_id,
       GROUP_CONCAT(product_id) AS product_ids,
       COUNT(*) AS line_items
FROM order_items
GROUP BY order_id
LIMIT 25;`,
    IV46: `-- Self join: each employee with their manager's name
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY manager;`,
    IV47: `-- Employees who earn more than their manager
SELECT e.name AS employee, e.salary,
       m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;`,
    IV48: `-- Customers who have never placed an order
SELECT c.name, c.email
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
    IV52: `-- Orders per customer, including those with zero
SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC;`,
    IV53: `-- Pivot order counts by status using conditional aggregation
SELECT
  COUNT(CASE WHEN status='completed' THEN 1 END) AS completed,
  COUNT(CASE WHEN status='pending'   THEN 1 END) AS pending,
  COUNT(CASE WHEN status='cancelled' THEN 1 END) AS cancelled,
  COUNT(CASE WHEN status='refunded'  THEN 1 END) AS refunded
FROM orders;`,
    IV57: `-- Each category's revenue as a percent of the grand total
SELECT p.category,
       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue,
       ROUND(100.0 * SUM(oi.quantity * oi.unit_price)
             / SUM(SUM(oi.quantity * oi.unit_price)) OVER (), 2) AS pct_of_total
FROM order_items oi
JOIN products p ON p.id = oi.product_id
GROUP BY p.category
ORDER BY revenue DESC;`,
    IV58: `-- Mode: the most common product category
SELECT category, COUNT(*) AS n
FROM products
GROUP BY category
ORDER BY n DESC
LIMIT 1;`,
    IV62: `-- Each employee's salary vs their department average (window)
SELECT name, department_id, salary,
       ROUND(salary - AVG(salary) OVER (PARTITION BY department_id), 0) AS diff_from_avg
FROM employees
ORDER BY department_id, diff_from_avg DESC;`,
    IV63: `-- Recursive CTE: walk the management hierarchy with levels
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 1 AS lvl
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.lvl + 1
  FROM employees e JOIN chain c ON e.manager_id = c.id
)
SELECT lvl, name FROM chain ORDER BY lvl, name;`,
    IV67: `-- Month-over-month revenue change with LAG
WITH monthly AS (
  SELECT substr(order_date, 1, 7) AS month, SUM(total) AS revenue
  FROM orders
  GROUP BY substr(order_date, 1, 7)
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(revenue - LAG(revenue) OVER (ORDER BY month), 2) AS change
FROM monthly
ORDER BY month;`,
    IV69: `-- Split employees into salary quartiles
SELECT name, salary, NTILE(4) OVER (ORDER BY salary) AS quartile
FROM employees
ORDER BY salary;`,
    IV72: `-- Running total that resets per customer
SELECT customer_id, order_date, total,
       SUM(total) OVER (PARTITION BY customer_id ORDER BY order_date, id) AS running_total
FROM orders
ORDER BY customer_id, order_date
LIMIT 60;`,
    IV73: `-- Detail rows alongside each customer's overall total (window vs GROUP BY)
SELECT id, customer_id, total,
       SUM(total) OVER (PARTITION BY customer_id) AS customer_total
FROM orders
ORDER BY customer_id
LIMIT 50;`,
    IV89: `-- Days where revenue beat the previous day
WITH d AS (
  SELECT order_date, SUM(total) AS rev FROM orders GROUP BY order_date
)
SELECT order_date, ROUND(rev, 2) AS rev, ROUND(prev, 2) AS prev_day
FROM (
  SELECT order_date, rev, LAG(rev) OVER (ORDER BY order_date) AS prev FROM d
) x
WHERE prev IS NOT NULL AND rev > prev
ORDER BY order_date
LIMIT 50;`,
    IV90: `-- Highest-paid employee(s) per department (ties kept via RANK)
WITH r AS (
  SELECT name, department_id, salary,
         RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rk
  FROM employees
)
SELECT department_id, name, salary
FROM r WHERE rk = 1
ORDER BY department_id;`,
    IV91: `-- Duplicate-value pattern: emails shared by >1 customer
SELECT email, COUNT(*) AS n
FROM customers
GROUP BY email
HAVING COUNT(*) > 1;
-- (emails are unique here, so try the same idea on city to see matches)`,
    IV92: `-- Nth highest salary; returns NULL if it doesn't exist
SELECT (
  SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2
) AS third_highest_salary;`,
    IV93: `-- Pivot: monthly revenue split across a few categories
SELECT substr(o.order_date, 1, 7) AS month,
  ROUND(SUM(CASE WHEN p.category='Electronics' THEN oi.quantity*oi.unit_price END), 2) AS electronics,
  ROUND(SUM(CASE WHEN p.category='Books'       THEN oi.quantity*oi.unit_price END), 2) AS books,
  ROUND(SUM(CASE WHEN p.category='Toys'        THEN oi.quantity*oi.unit_price END), 2) AS toys
FROM order_items oi
JOIN orders o   ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
GROUP BY substr(o.order_date, 1, 7)
ORDER BY month
LIMIT 24;`,
    IV96: `-- First and last order date per customer
SELECT customer_id,
       MIN(order_date) AS first_order,
       MAX(order_date) AS last_order,
       COUNT(*) AS orders
FROM orders
GROUP BY customer_id
ORDER BY customer_id
LIMIT 50;`,
    IV97: `-- Keep only the latest order per customer
WITH r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn
  FROM orders
)
SELECT id, customer_id, order_date, status, total
FROM r WHERE rn = 1
ORDER BY customer_id
LIMIT 50;`,
    IV99: `-- Extract the year from order_date and summarize
SELECT strftime('%Y', order_date) AS year,
       COUNT(*) AS orders,
       ROUND(SUM(total), 2) AS revenue
FROM orders
GROUP BY year
ORDER BY year;`,
    IV102: `-- Case-insensitive match
SELECT name, email, city
FROM customers
WHERE LOWER(city) = LOWER('London');`
  };
  interview.forEach((it) => { if (tryInEditor[it.id]) it.sql = tryInEditor[it.id]; });

  function tabConfig(key) {
    if (key === "interview") return { key: "interview", name: "Interview Q&A", icon: "🎯",
      blurb: "Theoretical & practical questions companies actually ask — with tricky gotchas and real-world scenarios. Click any question to reveal the answer.", items: interview };
    return { key: "concepts", name: "Concepts", icon: "📚",
      blurb: "Database theory from basics to advanced — normalization, keys, ACID, indexing, database types, modern/“latest” databases, and design scenarios.", items: concepts };
  }

  SQLQuest.theory = { interview, concepts, tabConfig };
})();
