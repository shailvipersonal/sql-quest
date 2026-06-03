/* SQL Quest — question bank.
   Each question is fully self-contained. To add more, just append objects to
   the matching level array. The engine auto-generates the step-by-step
   "cartoon" from `solution` if you don't provide an explicit `steps` array. */
window.SQLQuest = window.SQLQuest || {};

(function () {
  // Glossary used by the "Explain the keywords" panel.
  const GLOSSARY = {
    SELECT: "Chooses which columns to return.",
    FROM: "The table(s) the data is read from.",
    WHERE: "Filters individual rows BEFORE any grouping.",
    "GROUP BY": "Collapses rows into groups so aggregates work per-group.",
    HAVING: "Filters groups AFTER aggregation (WHERE for groups).",
    "ORDER BY": "Sorts the final rows.",
    LIMIT: "Caps how many rows are returned.",
    DISTINCT: "Removes duplicate rows.",
    "INNER JOIN": "Keeps only rows that match in BOTH tables.",
    "LEFT JOIN": "Keeps ALL left-table rows; fills NULL when no match on the right.",
    JOIN: "Combines rows from two tables based on a condition (ON).",
    ON: "The matching condition that links two joined tables.",
    COUNT: "Counts rows (or non-null values).",
    SUM: "Adds up numeric values.",
    AVG: "Average of numeric values.",
    MIN: "Smallest value.",
    MAX: "Largest value.",
    "CASE": "Inline if/else logic to derive a value.",
    LIKE: "Pattern matching with % (any chars) and _ (one char).",
    "IN": "True if a value is in a list or subquery result.",
    BETWEEN: "Range check, inclusive of both ends.",
    "WITH": "Defines a CTE — a named temporary result you can reuse.",
    "ROW_NUMBER()": "Window function: a unique sequential number per partition.",
    "RANK()": "Window function: ranking with gaps after ties.",
    "DENSE_RANK()": "Window function: ranking with NO gaps after ties.",
    "OVER": "Defines the window (PARTITION BY / ORDER BY) for a window function.",
    "PARTITION BY": "Splits rows into windows that functions run over independently.",
    "NTILE": "Splits rows into N roughly equal buckets.",
    "subquery": "A query nested inside another query.",
    "correlated subquery": "A subquery that references the outer query's row — it re-runs per outer row."
  };

  // ---------- BEGINNER ----------
  const beginner = [
    {
      id: "B01", level: "beginner", title: "Meet your customers", tags: ["SELECT", "FROM"],
      prompt: "Return the name and city of every customer.",
      starter: "SELECT ... FROM customers;",
      tip: "Listing columns explicitly (instead of SELECT *) is faster and self-documenting.",
      useCase: "A support dashboard showing who customers are and where they live.",
      solution: "SELECT name, city FROM customers;",
      orderMatters: false
    },
    {
      id: "B02", level: "beginner", title: "Big spenders only", tags: ["WHERE", ">"],
      prompt: "Show the id and total of orders whose total is greater than 500.",
      starter: "SELECT id, total FROM orders WHERE ...;",
      tip: "WHERE filters rows one-by-one before anything is grouped or sorted.",
      useCase: "Finance flags high-value orders for an extra fraud review.",
      solution: "SELECT id, total FROM orders WHERE total > 500;",
      orderMatters: false
    },
    {
      id: "B03", level: "beginner", title: "Sort the catalog", tags: ["ORDER BY", "LIMIT"],
      prompt: "List the 5 most expensive products (name and price), priciest first.",
      starter: "SELECT name, price FROM products ORDER BY ... LIMIT 5;",
      tip: "ORDER BY ... DESC sorts high→low. LIMIT runs LAST, after sorting.",
      useCase: "A 'Top 5 premium products' shelf on the storefront homepage.",
      solution: "SELECT name, price FROM products ORDER BY price DESC LIMIT 5;",
      orderMatters: true
    },
    {
      id: "B04", level: "beginner", title: "Where do they ship?", tags: ["DISTINCT"],
      prompt: "Return the list of distinct countries customers come from.",
      starter: "SELECT DISTINCT ... FROM customers;",
      tip: "DISTINCT removes duplicate rows across the selected columns.",
      useCase: "Marketing wants the unique set of countries to plan campaigns.",
      solution: "SELECT DISTINCT country FROM customers;",
      orderMatters: false
    },
    {
      id: "B05", level: "beginner", title: "Pattern hunt", tags: ["LIKE"],
      prompt: "Find products whose name contains the word 'Pro' (return name).",
      starter: "SELECT name FROM products WHERE name LIKE ...;",
      tip: "'%Pro%' matches 'Pro' anywhere in the text. % means 'any characters'.",
      useCase: "Building a search bar that matches partial product names.",
      solution: "SELECT name FROM products WHERE name LIKE '%Pro%';",
      orderMatters: false
    },
    {
      id: "B06", level: "beginner", title: "Mid-range salaries", tags: ["BETWEEN"],
      prompt: "List employee name and salary for salaries between 60000 and 90000.",
      starter: "SELECT name, salary FROM employees WHERE salary BETWEEN ... AND ...;",
      tip: "BETWEEN a AND b includes BOTH endpoints.",
      useCase: "HR reviewing staff inside a particular pay band.",
      solution: "SELECT name, salary FROM employees WHERE salary BETWEEN 60000 AND 90000;",
      orderMatters: false
    },
    {
      id: "B07", level: "beginner", title: "Pick a few categories", tags: ["IN"],
      prompt: "Return name and category of products in 'Books' or 'Toys'.",
      starter: "SELECT name, category FROM products WHERE category IN (...);",
      tip: "IN (...) is a cleaner way to write several OR conditions.",
      useCase: "A landing page that bundles a couple of product categories.",
      solution: "SELECT name, category FROM products WHERE category IN ('Books','Toys');",
      orderMatters: false
    },
    {
      id: "B08", level: "beginner", title: "How many customers?", tags: ["COUNT"],
      prompt: "Return a single number: the total count of customers.",
      starter: "SELECT COUNT(*) FROM customers;",
      tip: "COUNT(*) counts rows. Aggregates collapse many rows into one value.",
      useCase: "A KPI tile showing total registered customers.",
      solution: "SELECT COUNT(*) AS customer_count FROM customers;",
      orderMatters: false
    },
    {
      id: "B09", level: "beginner", title: "Only completed", tags: ["WHERE", "AND"],
      prompt: "Show id and total of 'completed' orders with total >= 1000.",
      starter: "SELECT id, total FROM orders WHERE status = ... AND total >= ...;",
      tip: "Combine conditions with AND (both must be true) or OR (either).",
      useCase: "Revenue reporting that ignores cancelled/refunded orders.",
      solution: "SELECT id, total FROM orders WHERE status = 'completed' AND total >= 1000;",
      orderMatters: false
    },
    {
      id: "B10", level: "beginner", title: "Cheapest first, named nicely", tags: ["ORDER BY", "AS"],
      prompt: "Return product name as 'product' and price as 'usd', cheapest first, top 8.",
      starter: "SELECT name AS product, price AS usd FROM products ORDER BY ... LIMIT 8;",
      tip: "AS renames a column in the output (an alias). Great for readable reports.",
      useCase: "A 'Budget picks' widget with friendly column headers.",
      solution: "SELECT name AS product, price AS usd FROM products ORDER BY price ASC LIMIT 8;",
      orderMatters: true
    },
    {
      id: "B11", level: "beginner", title: "Not completed", tags: ["WHERE", "!="],
      prompt: "List the id and status of orders that are NOT 'completed'.",
      starter: "SELECT id, status FROM orders WHERE status != ...;",
      tip: "!= (or <>) means 'not equal'.",
      useCase: "An ops queue showing orders that still need handling.",
      solution: "SELECT id, status FROM orders WHERE status != 'completed';",
      orderMatters: false
    },
    {
      id: "B12", level: "beginner", title: "Either or", tags: ["OR"],
      prompt: "Return name and category of products in 'Electronics' OR priced under 10.",
      starter: "SELECT name, category FROM products WHERE category = ... OR price < ...;",
      tip: "OR is true when EITHER side is true. Use parentheses if you mix OR with AND.",
      useCase: "A promo page combining a category with all cheap items.",
      solution: "SELECT name, category FROM products WHERE category = 'Electronics' OR price < 10;",
      orderMatters: false
    },
    {
      id: "B13", level: "beginner", title: "Skip the top 5", tags: ["LIMIT", "OFFSET"],
      prompt: "Return the 6th–10th most expensive products (name, price). Break ties by id.",
      starter: "SELECT name, price FROM products ORDER BY price DESC, id LIMIT 5 OFFSET 5;",
      tip: "LIMIT n OFFSET m skips m rows then returns n — the basis of pagination.",
      useCase: "Page 2 of a 'most expensive products' list.",
      solution: "SELECT name, price FROM products ORDER BY price DESC, id LIMIT 5 OFFSET 5;",
      orderMatters: true
    },
    {
      id: "B14", level: "beginner", title: "Sort by two keys", tags: ["ORDER BY"],
      prompt: "List name, department_id and salary of employees, sorted by department_id ascending then salary descending. Break ties by id.",
      starter: "SELECT name, department_id, salary FROM employees ORDER BY department_id, salary DESC, id;",
      tip: "ORDER BY can take multiple keys; later keys break ties of earlier ones.",
      useCase: "A staff roster grouped by team, top earners first.",
      solution: "SELECT name, department_id, salary FROM employees ORDER BY department_id ASC, salary DESC, id;",
      orderMatters: true
    },
    {
      id: "B15", level: "beginner", title: "The big bosses", tags: ["IS NULL"],
      prompt: "Return the names of employees who have no manager (manager_id IS NULL).",
      starter: "SELECT name FROM employees WHERE manager_id IS ...;",
      tip: "Use IS NULL / IS NOT NULL for missing values — never = NULL (that's always false).",
      useCase: "Finding the top of the org chart (people who report to no one).",
      solution: "SELECT name FROM employees WHERE manager_id IS NULL;",
      orderMatters: false
    },
    {
      id: "B16", level: "beginner", title: "How many cities?", tags: ["COUNT", "DISTINCT"],
      prompt: "Return one number: how many distinct cities customers live in (as city_count).",
      starter: "SELECT COUNT(DISTINCT ...) AS city_count FROM customers;",
      tip: "COUNT(DISTINCT col) counts unique values, ignoring duplicates and NULLs.",
      useCase: "Measuring geographic reach for an expansion plan.",
      solution: "SELECT COUNT(DISTINCT city) AS city_count FROM customers;",
      orderMatters: false
    },
    {
      id: "B17", level: "beginner", title: "Cheapest & priciest", tags: ["MIN", "MAX"],
      prompt: "Return the lowest and highest product price as min_price and max_price.",
      starter: "SELECT MIN(price) AS min_price, MAX(price) AS max_price FROM products;",
      tip: "MIN and MAX collapse all rows into one summary row.",
      useCase: "Showing a price range ('from $X to $Y') on a category page.",
      solution: "SELECT MIN(price) AS min_price, MAX(price) AS max_price FROM products;",
      orderMatters: false
    },
    {
      id: "B18", level: "beginner", title: "Total stock", tags: ["SUM"],
      prompt: "Return the total units in stock across all products as total_stock.",
      starter: "SELECT SUM(stock) AS total_stock FROM products;",
      tip: "SUM adds a numeric column across all rows.",
      useCase: "A warehouse capacity / inventory snapshot.",
      solution: "SELECT SUM(stock) AS total_stock FROM products;",
      orderMatters: false
    },
    {
      id: "B19", level: "beginner", title: "Average price", tags: ["AVG", "ROUND"],
      prompt: "Return the average product price rounded to 2 decimals as avg_price.",
      starter: "SELECT ROUND(AVG(price), 2) AS avg_price FROM products;",
      tip: "Wrap AVG in ROUND(x, 2) so reports don't show long decimals.",
      useCase: "A pricing analyst checking the catalog's average price point.",
      solution: "SELECT ROUND(AVG(price), 2) AS avg_price FROM products;",
      orderMatters: false
    },
    {
      id: "B20", level: "beginner", title: "Names starting with A", tags: ["LIKE"],
      prompt: "Find customers whose name starts with 'A' (return name).",
      starter: "SELECT name FROM customers WHERE name LIKE 'A%';",
      tip: "'A%' matches anything that begins with A. The % must come AFTER the letter.",
      useCase: "An alphabetical contact directory jump-to-letter feature.",
      solution: "SELECT name FROM customers WHERE name LIKE 'A%';",
      orderMatters: false
    },
    {
      id: "B21", level: "beginner", title: "Inventory value", tags: ["arithmetic", "AS"],
      prompt: "Return product name and its inventory value (price * stock) as inventory_value.",
      starter: "SELECT name, price * stock AS inventory_value FROM products;",
      tip: "You can compute new columns with +, -, *, / right inside SELECT.",
      useCase: "Finance valuing the money tied up in unsold stock.",
      solution: "SELECT name, price * stock AS inventory_value FROM products;",
      orderMatters: false
    },
    {
      id: "B22", level: "beginner", title: "Build a label", tags: ["||", "concat"],
      prompt: "Return one column 'label' like 'Ava Smith - London' (employee name, a dash, their city).",
      starter: "SELECT name || ' - ' || city AS label FROM employees;",
      tip: "|| glues strings together in SQLite (other databases use CONCAT()).",
      useCase: "Pre-formatting display labels for a dropdown or badge.",
      solution: "SELECT name || ' - ' || city AS label FROM employees;",
      orderMatters: false
    },
    {
      id: "B23", level: "beginner", title: "Shout the category", tags: ["UPPER"],
      prompt: "Return each product's category in UPPERCASE as cat.",
      starter: "SELECT UPPER(category) AS cat FROM products;",
      tip: "UPPER()/LOWER() normalise text — handy for case-insensitive comparisons.",
      useCase: "Standardising labels before exporting to another system.",
      solution: "SELECT UPPER(category) AS cat FROM products;",
      orderMatters: false
    },
    {
      id: "B24", level: "beginner", title: "How long is the email?", tags: ["LENGTH"],
      prompt: "Return customer name and the number of characters in their email as email_len.",
      starter: "SELECT name, LENGTH(email) AS email_len FROM customers;",
      tip: "LENGTH() returns the character count of a string.",
      useCase: "Data-quality checks (e.g. flagging suspiciously short emails).",
      solution: "SELECT name, LENGTH(email) AS email_len FROM customers;",
      orderMatters: false
    },
    {
      id: "B25", level: "beginner", title: "Recent orders", tags: ["WHERE", "date"],
      prompt: "Count how many orders were placed on or after 2024-01-01 (as recent_orders).",
      starter: "SELECT COUNT(*) AS recent_orders FROM orders WHERE order_date >= '2024-01-01';",
      tip: "Dates stored as 'YYYY-MM-DD' text sort and compare correctly with >= and <=.",
      useCase: "A 'new orders this year' KPI.",
      solution: "SELECT COUNT(*) AS recent_orders FROM orders WHERE order_date >= '2024-01-01';",
      orderMatters: false
    },
    {
      id: "B26", level: "beginner", title: "Orders in 2023", tags: ["BETWEEN", "date"],
      prompt: "Return id and order_date of orders placed during 2023.",
      starter: "SELECT id, order_date FROM orders WHERE order_date BETWEEN '2023-01-01' AND '2023-12-31';",
      tip: "BETWEEN works on dates too, since 'YYYY-MM-DD' text sorts chronologically.",
      useCase: "Pulling a single financial year for an audit.",
      solution: "SELECT id, order_date FROM orders WHERE order_date BETWEEN '2023-01-01' AND '2023-12-31';",
      orderMatters: false
    },
    {
      id: "B27", level: "beginner", title: "Unique places", tags: ["DISTINCT"],
      prompt: "Return the distinct (city, country) pairs that customers come from.",
      starter: "SELECT DISTINCT city, country FROM customers;",
      tip: "DISTINCT applies to the WHOLE row of selected columns, not just one.",
      useCase: "Building a clean list of locations for a shipping-zone setup.",
      solution: "SELECT DISTINCT city, country FROM customers;",
      orderMatters: false
    },
    {
      id: "B28", level: "beginner", title: "Specific order ids", tags: ["IN"],
      prompt: "Return id, total and status for orders with id in (1, 5, 10, 15).",
      starter: "SELECT id, total, status FROM orders WHERE id IN (...);",
      tip: "IN (list) is shorthand for many OR equality checks.",
      useCase: "Looking up a known set of order numbers from a support ticket.",
      solution: "SELECT id, total, status FROM orders WHERE id IN (1, 5, 10, 15);",
      orderMatters: false
    },
    {
      id: "B29", level: "beginner", title: "No 'Pro' allowed", tags: ["NOT LIKE"],
      prompt: "Find products whose name does NOT contain 'Pro' (return name).",
      starter: "SELECT name FROM products WHERE name NOT LIKE '%Pro%';",
      tip: "NOT LIKE inverts a pattern match.",
      useCase: "Excluding a product line from a report.",
      solution: "SELECT name FROM products WHERE name NOT LIKE '%Pro%';",
      orderMatters: false
    },
    {
      id: "B30", level: "beginner", title: "Lowest stock", tags: ["ORDER BY", "LIMIT"],
      prompt: "List the 5 products with the lowest stock (name, stock), lowest first. Break ties by id.",
      starter: "SELECT name, stock FROM products ORDER BY stock ASC, id LIMIT 5;",
      tip: "Sort ascending and LIMIT to surface the 'bottom N'.",
      useCase: "A restock alert showing items about to sell out.",
      solution: "SELECT name, stock FROM products ORDER BY stock ASC, id LIMIT 5;",
      orderMatters: true
    },
    {
      id: "B31", level: "beginner", title: "One team", tags: ["WHERE"],
      prompt: "Return name and title of employees in department_id = 1.",
      starter: "SELECT name, title FROM employees WHERE department_id = 1;",
      tip: "Equality filters (col = value) are the most common WHERE condition.",
      useCase: "Pulling the roster for a single team.",
      solution: "SELECT name, title FROM employees WHERE department_id = 1;",
      orderMatters: false
    },
    {
      id: "B32", level: "beginner", title: "Well-funded teams", tags: ["WHERE", ">="],
      prompt: "Return department name and budget for departments with a budget of at least 1,000,000.",
      starter: "SELECT name, budget FROM departments WHERE budget >= 1000000;",
      tip: ">= means 'greater than or equal to'.",
      useCase: "Finding departments above a spending threshold.",
      solution: "SELECT name, budget FROM departments WHERE budget >= 1000000;",
      orderMatters: false
    },
    {
      id: "B33", level: "beginner", title: "Alphabetical customers", tags: ["ORDER BY", "LIMIT"],
      prompt: "Return name and signup_date of the first 10 customers alphabetically by name. Break ties by id.",
      starter: "SELECT name, signup_date FROM customers ORDER BY name, id LIMIT 10;",
      tip: "Text sorts alphabetically by default (ascending).",
      useCase: "An A–Z customer directory, first page.",
      solution: "SELECT name, signup_date FROM customers ORDER BY name ASC, id LIMIT 10;",
      orderMatters: true
    },
    {
      id: "B34", level: "beginner", title: "Email suffix", tags: ["LIKE"],
      prompt: "Find customers whose email ends with '@mail.com' (return name).",
      starter: "SELECT name FROM customers WHERE email LIKE '%@mail.com';",
      tip: "Put the % BEFORE the text to match how a string ends.",
      useCase: "Filtering contacts by their email provider.",
      solution: "SELECT name FROM customers WHERE email LIKE '%@mail.com';",
      orderMatters: false
    },
    {
      id: "B35", level: "beginner", title: "Three categories", tags: ["IN"],
      prompt: "Return name and category of products in 'Electronics', 'Books', or 'Home'.",
      starter: "SELECT name, category FROM products WHERE category IN (...);",
      tip: "IN keeps the query readable when checking several allowed values.",
      useCase: "A multi-category storefront filter.",
      solution: "SELECT name, category FROM products WHERE category IN ('Electronics', 'Books', 'Home');",
      orderMatters: false
    },
    {
      id: "B36", level: "beginner", title: "Problem orders", tags: ["NOT IN"],
      prompt: "Return id and status of orders whose status is NOT in ('completed', 'pending').",
      starter: "SELECT id, status FROM orders WHERE status NOT IN ('completed', 'pending');",
      tip: "NOT IN excludes a whole set of values at once.",
      useCase: "Surfacing cancelled/refunded orders for review.",
      solution: "SELECT id, status FROM orders WHERE status NOT IN ('completed', 'pending');",
      orderMatters: false
    },
    {
      id: "B37", level: "beginner", title: "Monthly pay", tags: ["arithmetic", "ROUND"],
      prompt: "Return employee name and monthly salary (salary / 12, rounded to 2) as monthly_salary.",
      starter: "SELECT name, ROUND(salary / 12.0, 2) AS monthly_salary FROM employees;",
      tip: "Use /12.0 (not /12) so integer division doesn't drop the decimals.",
      useCase: "Converting annual pay to a monthly figure for payslips.",
      solution: "SELECT name, ROUND(salary / 12.0, 2) AS monthly_salary FROM employees;",
      orderMatters: false
    },
    {
      id: "B38", level: "beginner", title: "Average pay", tags: ["AVG", "ROUND"],
      prompt: "Return the average employee salary rounded to 2 as avg_salary.",
      starter: "SELECT ROUND(AVG(salary), 2) AS avg_salary FROM employees;",
      tip: "AVG ignores NULLs and divides the sum by the count automatically.",
      useCase: "A compensation benchmark figure.",
      solution: "SELECT ROUND(AVG(salary), 2) AS avg_salary FROM employees;",
      orderMatters: false
    },
    {
      id: "B39", level: "beginner", title: "Top salary", tags: ["MAX"],
      prompt: "Return the single highest salary as top_salary.",
      starter: "SELECT MAX(salary) AS top_salary FROM employees;",
      tip: "MAX returns the largest value in a column.",
      useCase: "Reporting the company's highest pay.",
      solution: "SELECT MAX(salary) AS top_salary FROM employees;",
      orderMatters: false
    },
    {
      id: "B40", level: "beginner", title: "Count the managers", tags: ["COUNT", "WHERE"],
      prompt: "Count how many employees have the title 'Manager' as manager_count.",
      starter: "SELECT COUNT(*) AS manager_count FROM employees WHERE title = 'Manager';",
      tip: "Combine WHERE with COUNT(*) to count a filtered subset.",
      useCase: "A quick headcount of a specific role.",
      solution: "SELECT COUNT(*) AS manager_count FROM employees WHERE title = 'Manager';",
      orderMatters: false
    },
    {
      id: "B41", level: "beginner", title: "Distinct job titles", tags: ["DISTINCT"],
      prompt: "Return the distinct job titles in the company (column title).",
      starter: "SELECT DISTINCT title FROM employees;",
      tip: "DISTINCT collapses repeated values into a unique list.",
      useCase: "Populating a 'role' filter dropdown.",
      solution: "SELECT DISTINCT title FROM employees;",
      orderMatters: false
    },
    {
      id: "B42", level: "beginner", title: "Longest-serving staff", tags: ["ORDER BY", "LIMIT"],
      prompt: "Return name and hire_date of the 5 longest-serving employees (earliest hire_date first). Break ties by id.",
      starter: "SELECT name, hire_date FROM employees ORDER BY hire_date ASC, id LIMIT 5;",
      tip: "Earliest date = smallest text, so ascending sort puts veterans first.",
      useCase: "Recognising long-tenure employees for awards.",
      solution: "SELECT name, hire_date FROM employees ORDER BY hire_date ASC, id LIMIT 5;",
      orderMatters: true
    },
    {
      id: "B43", level: "beginner", title: "Hired before 2018", tags: ["WHERE", "date"],
      prompt: "Return name and hire_date of employees hired before 2018-01-01.",
      starter: "SELECT name, hire_date FROM employees WHERE hire_date < '2018-01-01';",
      tip: "Date text in 'YYYY-MM-DD' compares correctly with < and >.",
      useCase: "Identifying staff eligible for a tenure milestone.",
      solution: "SELECT name, hire_date FROM employees WHERE hire_date < '2018-01-01';",
      orderMatters: false
    },
    {
      id: "B44", level: "beginner", title: "Lowercase names", tags: ["LOWER"],
      prompt: "Return each customer's name in lowercase as lower_name.",
      starter: "SELECT LOWER(name) AS lower_name FROM customers;",
      tip: "LOWER() is handy before comparing or de-duplicating text.",
      useCase: "Normalising names before matching against another list.",
      solution: "SELECT LOWER(name) AS lower_name FROM customers;",
      orderMatters: false
    },
    {
      id: "B45", level: "beginner", title: "Mid-priced items", tags: ["BETWEEN"],
      prompt: "Return name and price of products priced between 50 and 200 (inclusive).",
      starter: "SELECT name, price FROM products WHERE price BETWEEN 50 AND 200;",
      tip: "BETWEEN includes both boundary values.",
      useCase: "A 'mid-range' price filter on the shop.",
      solution: "SELECT name, price FROM products WHERE price BETWEEN 50 AND 200;",
      orderMatters: false
    },
    {
      id: "B46", level: "beginner", title: "Low stock", tags: ["WHERE", "<"],
      prompt: "Return name and stock of products with stock under 50.",
      starter: "SELECT name, stock FROM products WHERE stock < 50;",
      tip: "< is a strict comparison (does not include the boundary).",
      useCase: "A restock watchlist.",
      solution: "SELECT name, stock FROM products WHERE stock < 50;",
      orderMatters: false
    },
    {
      id: "B47", level: "beginner", title: "City, Country", tags: ["||", "concat"],
      prompt: "Return one column 'location' combining each customer's city and country like 'London, UK'.",
      starter: "SELECT city || ', ' || country AS location FROM customers;",
      tip: "Concatenate with || and include the literal ', ' separator.",
      useCase: "Formatting an address line for display.",
      solution: "SELECT city || ', ' || country AS location FROM customers;",
      orderMatters: false
    },
    {
      id: "B48", level: "beginner", title: "Long names", tags: ["WHERE", "LENGTH"],
      prompt: "Return the names of customers whose name is longer than 10 characters.",
      starter: "SELECT name FROM customers WHERE LENGTH(name) > 10;",
      tip: "You can use functions like LENGTH() inside WHERE, not just SELECT.",
      useCase: "Catching values that may overflow a fixed-width UI field.",
      solution: "SELECT name FROM customers WHERE LENGTH(name) > 10;",
      orderMatters: false
    },
    {
      id: "B49", level: "beginner", title: "Whole-dollar prices", tags: ["ROUND"],
      prompt: "Return product name and price rounded to whole dollars as price_rounded.",
      starter: "SELECT name, ROUND(price, 0) AS price_rounded FROM products;",
      tip: "ROUND(x, 0) rounds to the nearest integer value.",
      useCase: "Showing tidy prices on a summary card.",
      solution: "SELECT name, ROUND(price, 0) AS price_rounded FROM products;",
      orderMatters: false
    },
    {
      id: "B50", level: "beginner", title: "Budget picks, renamed", tags: ["AS", "ORDER BY", "LIMIT"],
      prompt: "Return product name as item and price as cost for the 7 cheapest products, cheapest first. Break ties by id.",
      starter: "SELECT name AS item, price AS cost FROM products ORDER BY price ASC, id LIMIT 7;",
      tip: "Aliases (AS) make output headers friendlier for non-technical readers.",
      useCase: "A 'best value' widget with clean column names.",
      solution: "SELECT name AS item, price AS cost FROM products ORDER BY price ASC, id LIMIT 7;",
      orderMatters: true
    },
    { id: "B51", level: "beginner", title: "Well-stocked", tags: ["WHERE", ">"], prompt: "Return name and stock of products with stock greater than 100.", starter: "SELECT name, stock FROM products WHERE stock > 100;", tip: "> excludes the boundary value.", useCase: "Items safe from stockout this week.", solution: "SELECT name, stock FROM products WHERE stock > 100;", orderMatters: false },
    { id: "B52", level: "beginner", title: "Premium ten", tags: ["ORDER BY", "LIMIT"], prompt: "Return name and price of the 10 priciest products, most expensive first. Break ties by id.", starter: "SELECT name, price FROM products ORDER BY price DESC, id LIMIT 10;", tip: "Sort descending then LIMIT to get a 'top N'.", useCase: "A luxury shelf on the storefront.", solution: "SELECT name, price FROM products ORDER BY price DESC, id LIMIT 10;", orderMatters: true },
    { id: "B53", level: "beginner", title: "Toy box", tags: ["WHERE"], prompt: "Return name and price of products in the 'Toys' category.", starter: "SELECT name, price FROM products WHERE category = 'Toys';", tip: "String literals go in single quotes.", useCase: "Building a category landing page.", solution: "SELECT name, price FROM products WHERE category = 'Toys';", orderMatters: false },
    { id: "B54", level: "beginner", title: "Mini line", tags: ["LIKE"], prompt: "Find products whose name contains 'Mini' (return name).", starter: "SELECT name FROM products WHERE name LIKE '%Mini%';", tip: "%Mini% matches 'Mini' anywhere in the text.", useCase: "Search results for a sub-brand.", solution: "SELECT name FROM products WHERE name LIKE '%Mini%';", orderMatters: false },
    { id: "B55", level: "beginner", title: "Pocket money", tags: ["WHERE", "<="], prompt: "Return name and price of products priced 20 or less.", starter: "SELECT name, price FROM products WHERE price <= 20;", tip: "<= includes the boundary value.", useCase: "An 'under $20 gifts' collection.", solution: "SELECT name, price FROM products WHERE price <= 20;", orderMatters: false },
    { id: "B56", level: "beginner", title: "Stock window", tags: ["BETWEEN"], prompt: "Return name and stock of products with stock between 100 and 300.", starter: "SELECT name, stock FROM products WHERE stock BETWEEN 100 AND 300;", tip: "BETWEEN includes both endpoints.", useCase: "Mid-level inventory review.", solution: "SELECT name, stock FROM products WHERE stock BETWEEN 100 AND 300;", orderMatters: false },
    { id: "B57", level: "beginner", title: "Count the books", tags: ["COUNT", "WHERE"], prompt: "Count how many products are in the 'Books' category as book_count.", starter: "SELECT COUNT(*) AS book_count FROM products WHERE category = 'Books';", tip: "WHERE narrows the rows that COUNT(*) tallies.", useCase: "Catalog size per category.", solution: "SELECT COUNT(*) AS book_count FROM products WHERE category = 'Books';", orderMatters: false },
    { id: "B58", level: "beginner", title: "A–Z products", tags: ["ORDER BY", "LIMIT"], prompt: "Return the first 15 product names alphabetically. Break ties by id.", starter: "SELECT name FROM products ORDER BY name, id LIMIT 15;", tip: "Default sort is ascending.", useCase: "An alphabetical product index.", solution: "SELECT name FROM products ORDER BY name ASC, id LIMIT 15;", orderMatters: true },
    { id: "B59", level: "beginner", title: "10% off", tags: ["arithmetic", "ROUND"], prompt: "Return product name and a sale price (price * 0.9, rounded 2) as sale_price.", starter: "SELECT name, ROUND(price * 0.9, 2) AS sale_price FROM products;", tip: "Multiply by 0.9 to apply a 10% discount.", useCase: "Generating promotional prices.", solution: "SELECT name, ROUND(price * 0.9, 2) AS sale_price FROM products;", orderMatters: false },
    { id: "B60", level: "beginner", title: "Loud product names", tags: ["UPPER"], prompt: "Return each product name in uppercase as loud_name.", starter: "SELECT UPPER(name) AS loud_name FROM products;", tip: "UPPER() converts text to capitals.", useCase: "Header styling done in the query.", solution: "SELECT UPPER(name) AS loud_name FROM products;", orderMatters: false },
    { id: "B61", level: "beginner", title: "Customers in India", tags: ["WHERE"], prompt: "Return name and city of customers from 'India'.", starter: "SELECT name, city FROM customers WHERE country = 'India';", tip: "Filter on any column, not just IDs.", useCase: "A regional customer list.", solution: "SELECT name, city FROM customers WHERE country = 'India';", orderMatters: false },
    { id: "B62", level: "beginner", title: "Newer signups", tags: ["WHERE", "date"], prompt: "Return name and signup_date of customers who signed up on or after 2022-01-01.", starter: "SELECT name, signup_date FROM customers WHERE signup_date >= '2022-01-01';", tip: "Date text compares chronologically.", useCase: "Targeting recently acquired customers.", solution: "SELECT name, signup_date FROM customers WHERE signup_date >= '2022-01-01';", orderMatters: false },
    { id: "B63", level: "beginner", title: "Has an 'a'", tags: ["LIKE"], prompt: "Find customers whose name contains the letter 'a' (return name).", starter: "SELECT name FROM customers WHERE name LIKE '%a%';", tip: "LIKE is case-insensitive for ASCII letters in SQLite by default.", useCase: "Quick text search across names.", solution: "SELECT name FROM customers WHERE name LIKE '%a%';", orderMatters: false },
    { id: "B64", level: "beginner", title: "Newest customers", tags: ["ORDER BY", "LIMIT"], prompt: "Return name and signup_date of the 10 newest customers (latest signup first). Break ties by id.", starter: "SELECT name, signup_date FROM customers ORDER BY signup_date DESC, id LIMIT 10;", tip: "Descending date sort puts the newest first.", useCase: "A 'recently joined' widget.", solution: "SELECT name, signup_date FROM customers ORDER BY signup_date DESC, id LIMIT 10;", orderMatters: true },
    { id: "B65", level: "beginner", title: "Three cities", tags: ["IN"], prompt: "Return name and city of customers in 'London', 'Tokyo', or 'Berlin'.", starter: "SELECT name, city FROM customers WHERE city IN (...);", tip: "IN lists several acceptable values.", useCase: "Targeting specific metro markets.", solution: "SELECT name, city FROM customers WHERE city IN ('London', 'Tokyo', 'Berlin');", orderMatters: false },
    { id: "B66", level: "beginner", title: "Country count", tags: ["COUNT", "DISTINCT"], prompt: "Return the number of distinct countries customers come from as country_count.", starter: "SELECT COUNT(DISTINCT country) AS country_count FROM customers;", tip: "COUNT(DISTINCT col) counts unique values.", useCase: "Measuring market spread.", solution: "SELECT COUNT(DISTINCT country) AS country_count FROM customers;", orderMatters: false },
    { id: "B67", level: "beginner", title: "Email length", tags: ["LENGTH"], prompt: "Return customer name and email length as len.", starter: "SELECT name, LENGTH(email) AS len FROM customers;", tip: "LENGTH() counts characters.", useCase: "Data-quality profiling.", solution: "SELECT name, LENGTH(email) AS len FROM customers;", orderMatters: false },
    { id: "B68", level: "beginner", title: "Dot-com emails", tags: ["LIKE"], prompt: "Return name and email of customers whose email ends in '.com'.", starter: "SELECT name, email FROM customers WHERE email LIKE '%.com';", tip: "Leading % matches any prefix before '.com'.", useCase: "Filtering by top-level domain.", solution: "SELECT name, email FROM customers WHERE email LIKE '%.com';", orderMatters: false },
    { id: "B69", level: "beginner", title: "Not from the USA", tags: ["WHERE", "!="], prompt: "Return name and country of customers not from 'USA'.", starter: "SELECT name, country FROM customers WHERE country != 'USA';", tip: "!= excludes a single value.", useCase: "An international-only segment.", solution: "SELECT name, country FROM customers WHERE country != 'USA';", orderMatters: false },
    { id: "B70", level: "beginner", title: "Reverse alphabetical", tags: ["ORDER BY", "LIMIT"], prompt: "Return the 5 customer names that sort last alphabetically (Z→A). Break ties by id.", starter: "SELECT name FROM customers ORDER BY name DESC, id LIMIT 5;", tip: "DESC reverses the sort direction.", useCase: "Showing the tail of an alphabetical list.", solution: "SELECT name FROM customers ORDER BY name DESC, id LIMIT 5;", orderMatters: true },
    { id: "B71", level: "beginner", title: "Entry-level pay", tags: ["WHERE", "<"], prompt: "Return name and salary of employees earning less than 50000.", starter: "SELECT name, salary FROM employees WHERE salary < 50000;", tip: "< is strictly less than.", useCase: "Reviewing the lowest pay band.", solution: "SELECT name, salary FROM employees WHERE salary < 50000;", orderMatters: false },
    { id: "B72", level: "beginner", title: "Non-managers", tags: ["WHERE", "!="], prompt: "Return name and title of employees whose title is not 'Manager'.", starter: "SELECT name, title FROM employees WHERE title != 'Manager';", tip: "Use != (or <>) to exclude a value.", useCase: "Listing individual contributors.", solution: "SELECT name, title FROM employees WHERE title != 'Manager';", orderMatters: false },
    { id: "B73", level: "beginner", title: "Two teams", tags: ["IN"], prompt: "Return name and department_id of employees in department 2 or 3.", starter: "SELECT name, department_id FROM employees WHERE department_id IN (2, 3);", tip: "IN works with numbers too.", useCase: "Pulling staff for a couple of teams.", solution: "SELECT name, department_id FROM employees WHERE department_id IN (2, 3);", orderMatters: false },
    { id: "B74", level: "beginner", title: "Best paid", tags: ["ORDER BY", "LIMIT"], prompt: "Return name and salary of the 10 highest-paid employees. Break ties by id.", starter: "SELECT name, salary FROM employees ORDER BY salary DESC, id LIMIT 10;", tip: "Sort DESC then LIMIT for top earners.", useCase: "A pay leaderboard.", solution: "SELECT name, salary FROM employees ORDER BY salary DESC, id LIMIT 10;", orderMatters: true },
    { id: "B75", level: "beginner", title: "Recent hires", tags: ["WHERE", "date"], prompt: "Return name and hire_date of employees hired on or after 2020-01-01.", starter: "SELECT name, hire_date FROM employees WHERE hire_date >= '2020-01-01';", tip: "Dates compare as text in YYYY-MM-DD form.", useCase: "Onboarding cohort analysis.", solution: "SELECT name, hire_date FROM employees WHERE hire_date >= '2020-01-01';", orderMatters: false },
    { id: "B76", level: "beginner", title: "Pay band", tags: ["BETWEEN"], prompt: "Return name and salary of employees earning between 70000 and 120000.", starter: "SELECT name, salary FROM employees WHERE salary BETWEEN 70000 AND 120000;", tip: "BETWEEN is inclusive of both ends.", useCase: "Reviewing a mid pay band.", solution: "SELECT name, salary FROM employees WHERE salary BETWEEN 70000 AND 120000;", orderMatters: false },
    { id: "B77", level: "beginner", title: "Names with M", tags: ["LIKE"], prompt: "Find employees whose name starts with 'M' (return name).", starter: "SELECT name FROM employees WHERE name LIKE 'M%';", tip: "'M%' matches anything beginning with M.", useCase: "Jump-to-letter staff search.", solution: "SELECT name FROM employees WHERE name LIKE 'M%';", orderMatters: false },
    { id: "B78", level: "beginner", title: "Has a manager", tags: ["IS NOT NULL", "COUNT"], prompt: "Count how many employees have a manager (manager_id is not null) as with_manager.", starter: "SELECT COUNT(*) AS with_manager FROM employees WHERE manager_id IS NOT NULL;", tip: "IS NOT NULL keeps rows where a value exists.", useCase: "How many staff report to someone.", solution: "SELECT COUNT(*) AS with_manager FROM employees WHERE manager_id IS NOT NULL;", orderMatters: false },
    { id: "B79", level: "beginner", title: "After a raise", tags: ["arithmetic"], prompt: "Return employee name and salary plus a 5000 raise as new_salary.", starter: "SELECT name, salary + 5000 AS new_salary FROM employees;", tip: "Arithmetic in SELECT creates a computed column.", useCase: "Modelling a flat pay increase.", solution: "SELECT name, salary + 5000 AS new_salary FROM employees;", orderMatters: false },
    { id: "B80", level: "beginner", title: "Staff cities", tags: ["DISTINCT"], prompt: "Return the distinct cities where employees are based.", starter: "SELECT DISTINCT city FROM employees;", tip: "DISTINCT removes duplicate cities.", useCase: "Knowing where the team is located.", solution: "SELECT DISTINCT city FROM employees;", orderMatters: false },
    { id: "B81", level: "beginner", title: "Large orders", tags: ["WHERE", ">"], prompt: "Return id and total of orders with a total over 1000.", starter: "SELECT id, total FROM orders WHERE total > 1000;", tip: "Filter numeric columns with comparison operators.", useCase: "High-value order monitoring.", solution: "SELECT id, total FROM orders WHERE total > 1000;", orderMatters: false },
    { id: "B82", level: "beginner", title: "Refunds", tags: ["WHERE"], prompt: "Return id and total of orders with status 'refunded'.", starter: "SELECT id, total FROM orders WHERE status = 'refunded';", tip: "Equality match on a text status.", useCase: "Tracking refunded transactions.", solution: "SELECT id, total FROM orders WHERE status = 'refunded';", orderMatters: false },
    { id: "B83", level: "beginner", title: "Second half of 2023", tags: ["WHERE", "date"], prompt: "Return id and order_date of orders placed on or after 2023-06-01.", starter: "SELECT id, order_date FROM orders WHERE order_date >= '2023-06-01';", tip: "Date comparisons work on the text form.", useCase: "Pulling a date-bounded slice.", solution: "SELECT id, order_date FROM orders WHERE order_date >= '2023-06-01';", orderMatters: false },
    { id: "B84", level: "beginner", title: "Mid-size orders", tags: ["BETWEEN"], prompt: "Return id and total of orders with a total between 200 and 800.", starter: "SELECT id, total FROM orders WHERE total BETWEEN 200 AND 800;", tip: "BETWEEN includes both 200 and 800.", useCase: "Analysing typical-sized orders.", solution: "SELECT id, total FROM orders WHERE total BETWEEN 200 AND 800;", orderMatters: false },
    { id: "B85", level: "beginner", title: "Biggest orders", tags: ["ORDER BY", "LIMIT"], prompt: "Return id and total of the 10 largest orders by total. Break ties by id.", starter: "SELECT id, total FROM orders ORDER BY total DESC, id LIMIT 10;", tip: "Top-N by value: ORDER BY DESC + LIMIT.", useCase: "Spotting the biggest deals.", solution: "SELECT id, total FROM orders ORDER BY total DESC, id LIMIT 10;", orderMatters: true },
    { id: "B86", level: "beginner", title: "Pending count", tags: ["COUNT", "WHERE"], prompt: "Count how many orders are 'pending' as pending_count.", starter: "SELECT COUNT(*) AS pending_count FROM orders WHERE status = 'pending';", tip: "Count a filtered subset with WHERE + COUNT(*).", useCase: "A queue-size KPI.", solution: "SELECT COUNT(*) AS pending_count FROM orders WHERE status = 'pending';", orderMatters: false },
    { id: "B87", level: "beginner", title: "Add tax", tags: ["arithmetic", "ROUND"], prompt: "Return order id and total with 10% tax added (rounded 2) as total_with_tax.", starter: "SELECT id, ROUND(total * 1.1, 2) AS total_with_tax FROM orders;", tip: "Multiply by 1.1 to add 10%.", useCase: "Showing tax-inclusive amounts.", solution: "SELECT id, ROUND(total * 1.1, 2) AS total_with_tax FROM orders;", orderMatters: false },
    { id: "B88", level: "beginner", title: "One rep's orders", tags: ["WHERE"], prompt: "Return id and total of orders handled by employee_id 5.", starter: "SELECT id, total FROM orders WHERE employee_id = 5;", tip: "Filter by a foreign-key id.", useCase: "Reviewing a single rep's book.", solution: "SELECT id, total FROM orders WHERE employee_id = 5;", orderMatters: false },
    { id: "B89", level: "beginner", title: "A few customers' orders", tags: ["IN"], prompt: "Return id, customer_id and total of orders for customers 1, 2 or 3.", starter: "SELECT id, customer_id, total FROM orders WHERE customer_id IN (1, 2, 3);", tip: "IN with a numeric list.", useCase: "Pulling orders for named accounts.", solution: "SELECT id, customer_id, total FROM orders WHERE customer_id IN (1, 2, 3);", orderMatters: false },
    { id: "B90", level: "beginner", title: "Most recent orders", tags: ["ORDER BY", "LIMIT"], prompt: "Return id and order_date of the 5 most recent orders. Break ties by id.", starter: "SELECT id, order_date FROM orders ORDER BY order_date DESC, id LIMIT 5;", tip: "Latest date first with DESC.", useCase: "A live 'latest orders' feed.", solution: "SELECT id, order_date FROM orders ORDER BY order_date DESC, id LIMIT 5;", orderMatters: true },
    { id: "B91", level: "beginner", title: "Big budgets", tags: ["WHERE", ">"], prompt: "Return name and budget of departments with a budget over 1,000,000.", starter: "SELECT name, budget FROM departments WHERE budget > 1000000;", tip: "Numeric comparison on budget.", useCase: "Finding the best-funded teams.", solution: "SELECT name, budget FROM departments WHERE budget > 1000000;", orderMatters: false },
    { id: "B92", level: "beginner", title: "Richest departments", tags: ["ORDER BY"], prompt: "Return department name and budget, largest budget first. Break ties by id.", starter: "SELECT name, budget FROM departments ORDER BY budget DESC, id;", tip: "ORDER BY budget DESC ranks by funding.", useCase: "A budget ranking table.", solution: "SELECT name, budget FROM departments ORDER BY budget DESC, id;", orderMatters: true },
    { id: "B93", level: "beginner", title: "Budget band", tags: ["BETWEEN"], prompt: "Return name and budget of departments with budget between 500000 and 3000000.", starter: "SELECT name, budget FROM departments WHERE budget BETWEEN 500000 AND 3000000;", tip: "BETWEEN includes both ends.", useCase: "Mid-tier budget review.", solution: "SELECT name, budget FROM departments WHERE budget BETWEEN 500000 AND 3000000;", orderMatters: false },
    { id: "B94", level: "beginner", title: "Departments with 'a'", tags: ["LIKE"], prompt: "Return department names containing the letter 'a'.", starter: "SELECT name FROM departments WHERE name LIKE '%a%';", tip: "%a% matches 'a' anywhere.", useCase: "Quick text filtering of teams.", solution: "SELECT name FROM departments WHERE name LIKE '%a%';", orderMatters: false },
    { id: "B95", level: "beginner", title: "Budget in thousands", tags: ["arithmetic"], prompt: "Return department name and budget divided by 1000 as budget_k.", starter: "SELECT name, budget / 1000 AS budget_k FROM departments;", tip: "Integer division here is fine since budgets are whole numbers.", useCase: "Compact budget display.", solution: "SELECT name, budget / 1000 AS budget_k FROM departments;", orderMatters: false },
    { id: "B96", level: "beginner", title: "Bought five", tags: ["WHERE"], prompt: "Return order_id and product_id of line items where quantity equals 5.", starter: "SELECT order_id, product_id FROM order_items WHERE quantity = 5;", tip: "Equality works on numbers too.", useCase: "Finding bulk line items.", solution: "SELECT order_id, product_id FROM order_items WHERE quantity = 5;", orderMatters: false },
    { id: "B97", level: "beginner", title: "Three or more", tags: ["WHERE", ">=", "LIMIT"], prompt: "Return order_id, product_id, quantity for the first 20 line items with quantity >= 3 (by id).", starter: "SELECT order_id, product_id, quantity FROM order_items WHERE quantity >= 3 ORDER BY id LIMIT 20;", tip: ">= includes the boundary (3).", useCase: "Reviewing multi-unit purchases.", solution: "SELECT order_id, product_id, quantity FROM order_items WHERE quantity >= 3 ORDER BY id LIMIT 20;", orderMatters: true },
    { id: "B98", level: "beginner", title: "Expensive line items", tags: ["WHERE", ">"], prompt: "Return order_id, product_id and unit_price for line items with unit_price over 500.", starter: "SELECT order_id, product_id, unit_price FROM order_items WHERE unit_price > 500;", tip: "Filter on the captured unit price.", useCase: "High-ticket line analysis.", solution: "SELECT order_id, product_id, unit_price FROM order_items WHERE unit_price > 500;", orderMatters: false },
    { id: "B99", level: "beginner", title: "Line totals", tags: ["arithmetic", "LIMIT"], prompt: "Return order_id and line total (quantity * unit_price, rounded 2) as line_total for the first 20 line items by id.", starter: "SELECT order_id, ROUND(quantity * unit_price, 2) AS line_total FROM order_items ORDER BY id LIMIT 20;", tip: "Compute the line value by multiplying the two columns.", useCase: "Itemised receipt lines.", solution: "SELECT order_id, ROUND(quantity * unit_price, 2) AS line_total FROM order_items ORDER BY id LIMIT 20;", orderMatters: true },
    { id: "B100", level: "beginner", title: "Priciest lines", tags: ["ORDER BY", "LIMIT"], prompt: "Return order_id, product_id and unit_price of the 10 line items with the highest unit_price. Break ties by id.", starter: "SELECT order_id, product_id, unit_price FROM order_items ORDER BY unit_price DESC, id LIMIT 10;", tip: "Top-N by unit price.", useCase: "Finding the most expensive items sold.", solution: "SELECT order_id, product_id, unit_price FROM order_items ORDER BY unit_price DESC, id LIMIT 10;", orderMatters: true }
  ];

  // ---------- INTERMEDIATE ----------
  const intermediate = [
    {
      id: "I01", level: "intermediate", title: "Revenue per status", tags: ["GROUP BY", "SUM"],
      prompt: "For each order status, return the status and the total revenue (sum of total).",
      starter: "SELECT status, SUM(total) AS revenue FROM orders GROUP BY ...;",
      tip: "Every non-aggregated column in SELECT must appear in GROUP BY.",
      useCase: "A finance breakdown of money by completed / pending / refunded.",
      solution: "SELECT status, SUM(total) AS revenue FROM orders GROUP BY status;",
      orderMatters: false
    },
    {
      id: "I02", level: "intermediate", title: "Busy customers", tags: ["GROUP BY", "HAVING", "COUNT"],
      prompt: "Return customer_id and order count for customers with MORE THAN 5 orders.",
      starter: "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING ...;",
      tip: "HAVING filters AFTER grouping; WHERE filters BEFORE. Use HAVING for COUNT/SUM conditions.",
      useCase: "Identifying loyal customers for a VIP rewards tier.",
      solution: "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;",
      orderMatters: false
    },
    {
      id: "I03", level: "intermediate", title: "Who works where", tags: ["INNER JOIN", "ON"],
      prompt: "Return each employee's name and their department name.",
      starter: "SELECT e.name, d.name FROM employees e JOIN departments d ON ...;",
      tip: "JOIN matches rows across tables using the ON condition (a key relationship).",
      useCase: "An org chart that needs readable department names, not numeric IDs.",
      solution: "SELECT e.name AS employee, d.name AS department FROM employees e INNER JOIN departments d ON e.department_id = d.id;",
      orderMatters: false
    },
    {
      id: "I04", level: "intermediate", title: "Every department, even empty", tags: ["LEFT JOIN", "COUNT"],
      prompt: "Return each department name and its employee count — include departments with ZERO employees (count 0).",
      starter: "SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON ... GROUP BY d.name;",
      tip: "LEFT JOIN keeps all left rows. Use COUNT(e.id) not COUNT(*) so empty departments score 0.",
      useCase: "Headcount report that must still list newly-created empty teams.",
      solution: "SELECT d.name AS department, COUNT(e.id) AS headcount FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.name;",
      orderMatters: false
    },
    {
      id: "I05", level: "intermediate", title: "Above-average earners", tags: ["subquery", "WHERE"],
      prompt: "Return name and salary of employees who earn MORE than the company average salary.",
      starter: "SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);",
      tip: "The subquery runs first and returns ONE number; the outer query then compares against it.",
      useCase: "Compensation review: who is paid above the company mean.",
      solution: "SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);",
      orderMatters: false,
      steps: [
        { clause: "subquery", title: "Inner query runs first", narration: "SQL evaluates the parenthesised subquery on its own. It scans all salaries and produces a single number — the company average.", sql: "SELECT AVG(salary) AS avg_salary FROM employees;" },
        { clause: "WHERE", title: "Outer query uses that number", narration: "That single value is substituted into the outer WHERE. Now SQL keeps only employees whose salary beats the average.", sql: "SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees) LIMIT 50;" }
      ]
    },
    {
      id: "I06", level: "intermediate", title: "Label the price tier", tags: ["CASE"],
      prompt: "Return product name and a tier: 'Premium' if price > 500, 'Standard' if price > 100, else 'Budget'.",
      starter: "SELECT name, CASE WHEN price > 500 THEN 'Premium' ... END AS tier FROM products;",
      tip: "CASE checks conditions top-to-bottom and stops at the first match — order them carefully.",
      useCase: "Tagging products into pricing tiers for merchandising.",
      solution: "SELECT name, CASE WHEN price > 500 THEN 'Premium' WHEN price > 100 THEN 'Standard' ELSE 'Budget' END AS tier FROM products;",
      orderMatters: false
    },
    {
      id: "I07", level: "intermediate", title: "Top categories by sales", tags: ["JOIN", "GROUP BY", "ORDER BY"],
      prompt: "Return product category and total units sold (sum of quantity), highest first.",
      starter: "SELECT p.category, SUM(oi.quantity) FROM order_items oi JOIN products p ON ... GROUP BY p.category ORDER BY ... DESC;",
      tip: "Join the fact table (order_items) to the dimension (products), then aggregate.",
      useCase: "Merchandising decides which categories to restock based on demand.",
      solution: "SELECT p.category AS category, SUM(oi.quantity) AS units_sold FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.category ORDER BY units_sold DESC;",
      orderMatters: true
    },
    {
      id: "I08", level: "intermediate", title: "Customers who never ordered", tags: ["LEFT JOIN", "IS NULL"],
      prompt: "Return the names of customers who have NO orders.",
      starter: "SELECT c.name FROM customers c LEFT JOIN orders o ON ... WHERE o.id IS NULL;",
      tip: "LEFT JOIN then 'WHERE right.key IS NULL' is the classic 'find the missing' pattern (anti-join).",
      useCase: "A win-back campaign targeting signed-up users who never purchased.",
      solution: "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
      orderMatters: false
    },
    {
      id: "I09", level: "intermediate", title: "Average order value by employee", tags: ["GROUP BY", "AVG", "ROUND"],
      prompt: "Return employee_id and their average order total, rounded to 2 decimals.",
      starter: "SELECT employee_id, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY ...;",
      tip: "ROUND(x, 2) keeps reports clean. Aggregates ignore NULLs automatically.",
      useCase: "Sales performance: average deal size handled by each rep.",
      solution: "SELECT employee_id, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY employee_id;",
      orderMatters: false
    },
    {
      id: "I10", level: "intermediate", title: "Orders in 2024", tags: ["WHERE", "strftime"],
      prompt: "Count how many orders were placed in the year 2024.",
      starter: "SELECT COUNT(*) FROM orders WHERE strftime('%Y', order_date) = '2024';",
      tip: "Dates are stored as text 'YYYY-MM-DD'; strftime('%Y', ...) extracts the year.",
      useCase: "Year-to-date order volume for an executive summary.",
      solution: "SELECT COUNT(*) AS orders_2024 FROM orders WHERE strftime('%Y', order_date) = '2024';",
      orderMatters: false
    },
    {
      id: "I11", level: "intermediate", title: "Order with names", tags: ["JOIN", "JOIN"],
      prompt: "For the first 50 orders by id, return order id, the customer's name, and the handling employee's name.",
      starter: "SELECT o.id, c.name, e.name FROM orders o JOIN customers c ON ... JOIN employees e ON ... ORDER BY o.id LIMIT 50;",
      tip: "You can chain several JOINs; each adds its own ON matching condition.",
      useCase: "An order-detail screen that shows people, not raw IDs.",
      solution: "SELECT o.id, c.name AS customer, e.name AS employee FROM orders o JOIN customers c ON o.customer_id = c.id JOIN employees e ON o.employee_id = e.id ORDER BY o.id LIMIT 50;",
      orderMatters: true
    },
    {
      id: "I12", level: "intermediate", title: "Products per category", tags: ["GROUP BY", "COUNT", "ORDER BY"],
      prompt: "Return each category and how many products it has (product_count), most first. Break ties by category.",
      starter: "SELECT category, COUNT(*) AS product_count FROM products GROUP BY category ORDER BY product_count DESC, category;",
      tip: "GROUP BY + COUNT(*) gives you a frequency table.",
      useCase: "Understanding catalog composition across categories.",
      solution: "SELECT category, COUNT(*) AS product_count FROM products GROUP BY category ORDER BY product_count DESC, category;",
      orderMatters: true
    },
    {
      id: "I13", level: "intermediate", title: "Top spenders", tags: ["GROUP BY", "HAVING", "SUM"],
      prompt: "Return customer_id and total spend (SUM of total) for customers whose spend exceeds 3000.",
      starter: "SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id HAVING SUM(total) > 3000;",
      tip: "HAVING filters on aggregate results; WHERE can't see SUM/COUNT.",
      useCase: "Qualifying customers for a high-value loyalty tier.",
      solution: "SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id HAVING SUM(total) > 3000;",
      orderMatters: false
    },
    {
      id: "I14", level: "intermediate", title: "Status summary in one row", tags: ["CASE", "SUM"],
      prompt: "Return one row with completed and cancelled order counts, using conditional aggregation. Columns: completed_orders, cancelled_orders.",
      starter: "SELECT SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed_orders, ... FROM orders;",
      tip: "SUM(CASE WHEN cond THEN 1 ELSE 0 END) turns rows into labelled counts (a mini pivot).",
      useCase: "A single KPI row feeding a dashboard tile.",
      solution: "SELECT SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders FROM orders;",
      orderMatters: false
    },
    {
      id: "I15", level: "intermediate", title: "Average of an average", tags: ["subquery", "derived table"],
      prompt: "Using a subquery in FROM, return the average number of orders per customer (rounded 2) as avg_orders_per_customer.",
      starter: "SELECT ROUND(AVG(cnt), 2) AS avg_orders_per_customer FROM (SELECT customer_id, COUNT(*) AS cnt FROM orders GROUP BY customer_id) t;",
      tip: "A subquery in FROM (a 'derived table') is computed first, then the outer query treats it like a normal table.",
      useCase: "Reporting an average that is itself based on per-customer aggregates.",
      solution: "SELECT ROUND(AVG(cnt), 2) AS avg_orders_per_customer FROM (SELECT customer_id, COUNT(*) AS cnt FROM orders GROUP BY customer_id) t;",
      orderMatters: false
    },
    {
      id: "I16", level: "intermediate", title: "Who cancelled?", tags: ["IN", "subquery"],
      prompt: "Return the names of customers who have placed at least one 'cancelled' order (use IN with a subquery).",
      starter: "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE status = 'cancelled');",
      tip: "The subquery produces a list of ids; IN checks membership against it.",
      useCase: "Targeting customers with a recent cancellation for a follow-up.",
      solution: "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE status = 'cancelled');",
      orderMatters: false,
      steps: [
        { clause: "subquery", title: "Inner query runs first", narration: "SQL evaluates the subquery alone: it scans orders and collects the customer_ids that have a cancelled order.", sql: "SELECT DISTINCT customer_id FROM orders WHERE status = 'cancelled' LIMIT 20;" },
        { clause: "WHERE", title: "Outer query filters by the list", narration: "Those ids become a list. The outer query keeps customers whose id is in that list.", sql: "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE status = 'cancelled') LIMIT 50;" }
      ]
    },
    {
      id: "I17", level: "intermediate", title: "Orders per month", tags: ["strftime", "GROUP BY"],
      prompt: "Return order month (YYYY-MM) and number of orders per month, earliest first.",
      starter: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders GROUP BY month ORDER BY month;",
      tip: "Group by a derived value (the month string) to roll daily data up to monthly.",
      useCase: "A monthly orders trend line.",
      solution: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders GROUP BY month ORDER BY month;",
      orderMatters: true
    },
    {
      id: "I18", level: "intermediate", title: "Well-paid departments", tags: ["GROUP BY", "HAVING", "AVG"],
      prompt: "Return department_id and average salary (rounded 2) for departments whose average salary is above 90000.",
      starter: "SELECT department_id, ROUND(AVG(salary), 2) AS avg_salary FROM employees GROUP BY department_id HAVING AVG(salary) > 90000;",
      tip: "HAVING can use an aggregate that isn't even in the SELECT list.",
      useCase: "Spotting departments with high average compensation.",
      solution: "SELECT department_id, ROUND(AVG(salary), 2) AS avg_salary FROM employees GROUP BY department_id HAVING AVG(salary) > 90000;",
      orderMatters: false
    },
    {
      id: "I19", level: "intermediate", title: "Revenue by category (completed)", tags: ["JOIN", "GROUP BY", "WHERE"],
      prompt: "Return product category and total revenue (SUM of quantity*unit_price) from items in COMPLETED orders only, highest first. Break ties by category.",
      starter: "SELECT p.category, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue FROM order_items oi JOIN products p ON ... JOIN orders o ON ... WHERE o.status='completed' GROUP BY p.category ORDER BY revenue DESC, p.category;",
      tip: "Join the line-items to both products (for category) and orders (for status), filter, then aggregate.",
      useCase: "Category revenue report that excludes cancelled/refunded sales.",
      solution: "SELECT p.category AS category, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM order_items oi JOIN products p ON oi.product_id = p.id JOIN orders o ON oi.order_id = o.id WHERE o.status = 'completed' GROUP BY p.category ORDER BY revenue DESC, p.category;",
      orderMatters: true
    },
    {
      id: "I20", level: "intermediate", title: "Active sales reps", tags: ["EXISTS", "correlated subquery"],
      prompt: "Return the names of employees who have handled at least one order (use EXISTS).",
      starter: "SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id);",
      tip: "EXISTS stops at the first match — often faster than IN for 'has any related row?' checks.",
      useCase: "Listing reps who are actually active in the system.",
      solution: "SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id);",
      orderMatters: false
    },
    {
      id: "I21", level: "intermediate", title: "Exclude two countries", tags: ["NOT IN"],
      prompt: "Return the names of customers who are NOT from 'UK' or 'USA' (use NOT IN).",
      starter: "SELECT name FROM customers WHERE country NOT IN ('UK', 'USA');",
      tip: "NOT IN excludes a set. Caution: if the list can contain NULLs, NOT IN returns nothing.",
      useCase: "Segmenting an audience by excluding home markets.",
      solution: "SELECT name FROM customers WHERE country NOT IN ('UK', 'USA');",
      orderMatters: false
    },
    {
      id: "I22", level: "intermediate", title: "All the cities", tags: ["UNION"],
      prompt: "Return one column 'city' listing every distinct city that appears in EITHER customers or employees (use UNION).",
      starter: "SELECT city FROM customers UNION SELECT city FROM employees;",
      tip: "UNION stacks two result sets and removes duplicates (UNION ALL keeps them). Both sides need matching columns.",
      useCase: "Merging location lists from two systems into one.",
      solution: "SELECT city FROM customers UNION SELECT city FROM employees;",
      orderMatters: false
    },
    {
      id: "I23", level: "intermediate", title: "Manager or none", tags: ["LEFT JOIN", "COALESCE"],
      prompt: "Return each employee's name and their manager's name, showing 'No manager' when there is none (use COALESCE).",
      starter: "SELECT e.name AS employee, COALESCE(m.name, 'No manager') AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;",
      tip: "COALESCE returns the first non-NULL argument — great for default labels.",
      useCase: "Rendering an org list without blank manager cells.",
      solution: "SELECT e.name AS employee, COALESCE(m.name, 'No manager') AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;",
      orderMatters: false
    },
    {
      id: "I24", level: "intermediate", title: "Top salary per department", tags: ["JOIN", "GROUP BY", "MAX"],
      prompt: "Return each department name and its highest salary (max_salary).",
      starter: "SELECT d.name, MAX(e.salary) AS max_salary FROM departments d JOIN employees e ON ... GROUP BY d.name;",
      tip: "Aggregate after joining the dimension table to get readable group labels.",
      useCase: "A pay-band overview by department.",
      solution: "SELECT d.name AS department, MAX(e.salary) AS max_salary FROM departments d JOIN employees e ON e.department_id = d.id GROUP BY d.name;",
      orderMatters: false
    },
    {
      id: "I25", level: "intermediate", title: "Email domains", tags: ["substr", "instr"],
      prompt: "Return customer name and the domain part of their email (the text after '@') as domain.",
      starter: "SELECT name, substr(email, instr(email, '@') + 1) AS domain FROM customers;",
      tip: "instr finds the position of a character; substr extracts from there to the end.",
      useCase: "Grouping users by email provider for analytics.",
      solution: "SELECT name, substr(email, instr(email, '@') + 1) AS domain FROM customers;",
      orderMatters: false
    },
    {
      id: "I26", level: "intermediate", title: "Best-selling product", tags: ["JOIN", "GROUP BY", "LIMIT"],
      prompt: "Return the single best-selling product by revenue: product name and revenue (SUM of quantity*unit_price).",
      starter: "SELECT p.name, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue FROM order_items oi JOIN products p ON ... GROUP BY p.id ORDER BY revenue DESC LIMIT 1;",
      tip: "Group by the product key, aggregate revenue, sort descending, LIMIT 1.",
      useCase: "Identifying the hero product for a homepage feature.",
      solution: "SELECT p.name, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.id, p.name ORDER BY revenue DESC LIMIT 1;",
      orderMatters: true
    },
    {
      id: "I27", level: "intermediate", title: "Unique customers per rep", tags: ["COUNT", "DISTINCT", "GROUP BY"],
      prompt: "Return employee_id and the number of DISTINCT customers they served (unique_customers), most first. Break ties by employee_id.",
      starter: "SELECT employee_id, COUNT(DISTINCT customer_id) AS unique_customers FROM orders GROUP BY employee_id ORDER BY unique_customers DESC, employee_id;",
      tip: "COUNT(DISTINCT x) within a group counts unique related values per group.",
      useCase: "Measuring how broad each rep's customer base is.",
      solution: "SELECT employee_id, COUNT(DISTINCT customer_id) AS unique_customers FROM orders GROUP BY employee_id ORDER BY unique_customers DESC, employee_id;",
      orderMatters: true
    },
    {
      id: "I28", level: "intermediate", title: "Bought a book", tags: ["JOIN", "DISTINCT"],
      prompt: "Return the distinct names of customers who have ever bought a product in the 'Books' category.",
      starter: "SELECT DISTINCT c.name FROM customers c JOIN orders o ON ... JOIN order_items oi ON ... JOIN products p ON ... WHERE p.category = 'Books';",
      tip: "Multi-table joins + DISTINCT answer 'who has ever done X' questions.",
      useCase: "Building an audience for a category-specific promotion.",
      solution: "SELECT DISTINCT c.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE p.category = 'Books';",
      orderMatters: false
    },
    {
      id: "I29", level: "intermediate", title: "Busy reps' deal size", tags: ["GROUP BY", "HAVING", "AVG"],
      prompt: "Return employee_id, order count, and average order total (rounded 2) for employees with more than 5 orders, busiest first. Break ties by employee_id.",
      starter: "SELECT employee_id, COUNT(*) AS orders, ROUND(AVG(total),2) AS avg_total FROM orders GROUP BY employee_id HAVING COUNT(*) > 5 ORDER BY orders DESC, employee_id;",
      tip: "You can SELECT several aggregates at once and still filter with HAVING.",
      useCase: "Comparing throughput vs deal size for active reps.",
      solution: "SELECT employee_id, COUNT(*) AS orders, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY employee_id HAVING COUNT(*) > 5 ORDER BY orders DESC, employee_id;",
      orderMatters: true
    },
    {
      id: "I30", level: "intermediate", title: "Status share %", tags: ["GROUP BY", "subquery"],
      prompt: "Return each status and its share of all orders as a percentage rounded to 1 decimal (as pct).",
      starter: "SELECT status, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct FROM orders GROUP BY status;",
      tip: "Divide the group count by a scalar subquery total. Use 100.0 (not 100) to force decimal division.",
      useCase: "A pie-chart-ready breakdown of order statuses.",
      solution: "SELECT status, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct FROM orders GROUP BY status;",
      orderMatters: false
    },
    {
      id: "I31", level: "intermediate", title: "Orders by country", tags: ["JOIN", "GROUP BY"],
      prompt: "Return country and number of orders placed by customers from that country, most first. Break ties by country.",
      starter: "SELECT c.country, COUNT(*) AS orders FROM orders o JOIN customers c ON o.customer_id = c.id GROUP BY c.country ORDER BY orders DESC, c.country;",
      tip: "Join orders to customers, then group by the customer attribute (country).",
      useCase: "A geographic breakdown of order volume.",
      solution: "SELECT c.country, COUNT(*) AS orders FROM orders o JOIN customers c ON o.customer_id = c.id GROUP BY c.country ORDER BY orders DESC, c.country;",
      orderMatters: true
    },
    {
      id: "I32", level: "intermediate", title: "Average pay by department", tags: ["JOIN", "AVG", "GROUP BY"],
      prompt: "Return department name and average salary (rounded 2), via a join + group by.",
      starter: "SELECT d.name, ROUND(AVG(e.salary),2) AS avg_salary FROM departments d JOIN employees e ON e.department_id = d.id GROUP BY d.name;",
      tip: "Group by the readable department name after joining.",
      useCase: "Comparing average compensation across teams.",
      solution: "SELECT d.name AS department, ROUND(AVG(e.salary), 2) AS avg_salary FROM departments d JOIN employees e ON e.department_id = d.id GROUP BY d.name;",
      orderMatters: false
    },
    {
      id: "I33", level: "intermediate", title: "Orders per customer (incl. zero)", tags: ["LEFT JOIN", "COUNT"],
      prompt: "Return customer name and their order count, including customers with 0 orders.",
      starter: "SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name;",
      tip: "COUNT(o.id) (not COUNT(*)) yields 0 for customers with no matching order.",
      useCase: "A customer activity report that doesn't hide inactive users.",
      solution: "SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name;",
      orderMatters: false
    },
    {
      id: "I34", level: "intermediate", title: "Pricier than average", tags: ["subquery", "WHERE"],
      prompt: "Return name and price of products priced above the average product price.",
      starter: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);",
      tip: "The scalar subquery yields one number; the outer query compares each row to it.",
      useCase: "Highlighting premium items relative to the catalog average.",
      solution: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);",
      orderMatters: false
    },
    {
      id: "I35", level: "intermediate", title: "Popular cities", tags: ["GROUP BY", "HAVING"],
      prompt: "Return city and customer count for cities with more than 3 customers.",
      starter: "SELECT city, COUNT(*) AS customers FROM customers GROUP BY city HAVING COUNT(*) > 3;",
      tip: "HAVING filters the grouped output by an aggregate condition.",
      useCase: "Choosing cities dense enough to justify a local event.",
      solution: "SELECT city, COUNT(*) AS customers FROM customers GROUP BY city HAVING COUNT(*) > 3;",
      orderMatters: false
    },
    {
      id: "I36", level: "intermediate", title: "Salary bands", tags: ["CASE", "GROUP BY"],
      prompt: "Bucket employees into a band ('High' if salary >= 120000 else 'Low') and return band and the count in each.",
      starter: "SELECT CASE WHEN salary >= 120000 THEN 'High' ELSE 'Low' END AS band, COUNT(*) AS employees FROM employees GROUP BY band;",
      tip: "You can GROUP BY a CASE expression (or its alias) to bucket rows.",
      useCase: "Summarising the workforce into pay tiers.",
      solution: "SELECT CASE WHEN salary >= 120000 THEN 'High' ELSE 'Low' END AS band, COUNT(*) AS employees FROM employees GROUP BY band;",
      orderMatters: false
    },
    {
      id: "I37", level: "intermediate", title: "Revenue by year", tags: ["strftime", "GROUP BY"],
      prompt: "Return order year and total revenue per year (SUM of total, rounded 2), earliest year first.",
      starter: "SELECT strftime('%Y', order_date) AS year, ROUND(SUM(total),2) AS revenue FROM orders GROUP BY year ORDER BY year;",
      tip: "strftime('%Y', date) extracts the year for grouping.",
      useCase: "A year-by-year revenue comparison.",
      solution: "SELECT strftime('%Y', order_date) AS year, ROUND(SUM(total), 2) AS revenue FROM orders GROUP BY year ORDER BY year;",
      orderMatters: true
    },
    {
      id: "I38", level: "intermediate", title: "Biggest buyers by units", tags: ["JOIN", "SUM", "LIMIT"],
      prompt: "Return customer_id and total units bought (sum of quantity) for the top 10 buyers. Break ties by customer_id.",
      starter: "SELECT o.customer_id, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id ORDER BY units DESC, o.customer_id LIMIT 10;",
      tip: "Join orders to their line items, then sum quantity per customer.",
      useCase: "Finding volume buyers for a wholesale offer.",
      solution: "SELECT o.customer_id, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id ORDER BY units DESC, o.customer_id LIMIT 10;",
      orderMatters: true
    },
    {
      id: "I39", level: "intermediate", title: "First order date", tags: ["MIN", "GROUP BY"],
      prompt: "Return customer_id and the date of their first order (MIN order_date) as first_order.",
      starter: "SELECT customer_id, MIN(order_date) AS first_order FROM orders GROUP BY customer_id;",
      tip: "MIN works on dates (text) too, returning the earliest.",
      useCase: "Calculating customer tenure / cohort start.",
      solution: "SELECT customer_id, MIN(order_date) AS first_order FROM orders GROUP BY customer_id;",
      orderMatters: false
    },
    {
      id: "I40", level: "intermediate", title: "Ever ordered", tags: ["IN", "subquery"],
      prompt: "Return product names that have been ordered at least once (appear in order_items) using IN.",
      starter: "SELECT name FROM products WHERE id IN (SELECT product_id FROM order_items);",
      tip: "IN against a subquery is a clean way to test 'has any related row'.",
      useCase: "Filtering the catalog to products with real demand.",
      solution: "SELECT name FROM products WHERE id IN (SELECT product_id FROM order_items);",
      orderMatters: false
    },
    {
      id: "I41", level: "intermediate", title: "No completed order", tags: ["NOT EXISTS"],
      prompt: "Return the names of customers who have NO completed order (use NOT EXISTS).",
      starter: "SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed');",
      tip: "NOT EXISTS is the safe way to express 'has none of' (handles NULLs better than NOT IN).",
      useCase: "A win-back list of customers who never successfully purchased.",
      solution: "SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed');",
      orderMatters: false
    },
    {
      id: "I42", level: "intermediate", title: "Average price by category", tags: ["GROUP BY", "AVG", "ORDER BY"],
      prompt: "Return category and average price (rounded 2) per category, most expensive average first. Break ties by category.",
      starter: "SELECT category, ROUND(AVG(price),2) AS avg_price FROM products GROUP BY category ORDER BY avg_price DESC, category;",
      tip: "Aggregate per group, then sort the groups.",
      useCase: "Spotting which categories skew premium.",
      solution: "SELECT category, ROUND(AVG(price), 2) AS avg_price FROM products GROUP BY category ORDER BY avg_price DESC, category;",
      orderMatters: true
    },
    {
      id: "I43", level: "intermediate", title: "Above their team average", tags: ["correlated subquery"],
      prompt: "Return name and salary of employees who earn more than the average salary in THEIR own department.",
      starter: "SELECT name, salary FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees x WHERE x.department_id = e.department_id);",
      tip: "The subquery uses e.department_id from the outer row, so it recomputes per department.",
      useCase: "Identifying top earners relative to their team, not the whole company.",
      solution: "SELECT name, salary FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees x WHERE x.department_id = e.department_id);",
      orderMatters: false
    },
    {
      id: "I44", level: "intermediate", title: "Stack two sources", tags: ["UNION ALL"],
      prompt: "Return a combined list of cities: each customer's city labelled 'customer' and each employee's city labelled 'employee'. Columns: city, kind. Keep duplicates (UNION ALL).",
      starter: "SELECT city, 'customer' AS kind FROM customers UNION ALL SELECT city, 'employee' AS kind FROM employees;",
      tip: "UNION ALL keeps duplicates and is faster than UNION (which de-duplicates).",
      useCase: "Combining records from two tables into one feed.",
      solution: "SELECT city, 'customer' AS kind FROM customers UNION ALL SELECT city, 'employee' AS kind FROM employees;",
      orderMatters: false
    },
    {
      id: "I45", level: "intermediate", title: "Names by first letter", tags: ["substr", "GROUP BY"],
      prompt: "Return the first letter of customer names and how many names start with each letter, most common first. Break ties by letter.",
      starter: "SELECT substr(name, 1, 1) AS letter, COUNT(*) AS cnt FROM customers GROUP BY letter ORDER BY cnt DESC, letter;",
      tip: "substr(name, 1, 1) takes the first character; you can group by it.",
      useCase: "Building an alphabetical index with counts.",
      solution: "SELECT substr(name, 1, 1) AS letter, COUNT(*) AS cnt FROM customers GROUP BY letter ORDER BY cnt DESC, letter;",
      orderMatters: true
    },
    {
      id: "I46", level: "intermediate", title: "Completed revenue only", tags: ["CASE", "SUM"],
      prompt: "Return total completed revenue (only 'completed' orders count) as completed_revenue, using SUM with CASE.",
      starter: "SELECT ROUND(SUM(CASE WHEN status='completed' THEN total ELSE 0 END),2) AS completed_revenue FROM orders;",
      tip: "Put the condition inside SUM(CASE …) to total only matching rows in one pass.",
      useCase: "Recognised revenue that excludes unfulfilled orders.",
      solution: "SELECT ROUND(SUM(CASE WHEN status = 'completed' THEN total ELSE 0 END), 2) AS completed_revenue FROM orders;",
      orderMatters: false
    },
    {
      id: "I47", level: "intermediate", title: "2024 monthly revenue", tags: ["WHERE", "GROUP BY"],
      prompt: "Return month (YYYY-MM) and completed revenue (rounded 2) for 2024 only, earliest month first.",
      starter: "SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(total),2) AS revenue FROM orders WHERE status='completed' AND strftime('%Y', order_date)='2024' GROUP BY month ORDER BY month;",
      tip: "Filter first (WHERE), then group — much less data to aggregate.",
      useCase: "A current-year monthly revenue chart.",
      solution: "SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(total), 2) AS revenue FROM orders WHERE status = 'completed' AND strftime('%Y', order_date) = '2024' GROUP BY month ORDER BY month;",
      orderMatters: true
    },
    {
      id: "I48", level: "intermediate", title: "Bulk-bought products", tags: ["GROUP BY", "HAVING", "AVG"],
      prompt: "Return product_id and average quantity per line (rounded 2) for products whose average line quantity is above 2.5.",
      starter: "SELECT product_id, ROUND(AVG(quantity),2) AS avg_qty FROM order_items GROUP BY product_id HAVING AVG(quantity) > 2.5;",
      tip: "HAVING compares the group's aggregate (here AVG) to a threshold.",
      useCase: "Finding products typically bought in bulk (bundle candidates).",
      solution: "SELECT product_id, ROUND(AVG(quantity), 2) AS avg_qty FROM order_items GROUP BY product_id HAVING AVG(quantity) > 2.5;",
      orderMatters: false
    },
    {
      id: "I49", level: "intermediate", title: "Largest baskets", tags: ["GROUP BY", "COUNT", "LIMIT"],
      prompt: "Return order_id and number of line items for the 10 orders with the most line items. Break ties by order_id.",
      starter: "SELECT order_id, COUNT(*) AS items FROM order_items GROUP BY order_id ORDER BY items DESC, order_id LIMIT 10;",
      tip: "Group the child rows by their parent key to size each parent.",
      useCase: "Spotting the biggest baskets for fulfilment planning.",
      solution: "SELECT order_id, COUNT(*) AS items FROM order_items GROUP BY order_id ORDER BY items DESC, order_id LIMIT 10;",
      orderMatters: true
    },
    {
      id: "I50", level: "intermediate", title: "Completion rate per rep", tags: ["CASE", "GROUP BY"],
      prompt: "Return employee_id and the percentage of their orders that are completed (rounded 1) as completed_pct.",
      starter: "SELECT employee_id, ROUND(100.0*SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END)/COUNT(*),1) AS completed_pct FROM orders GROUP BY employee_id;",
      tip: "Divide a conditional count by the total count for a rate; multiply by 100.0 for a percentage.",
      useCase: "A sales-quality metric per representative.",
      solution: "SELECT employee_id, ROUND(100.0 * SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS completed_pct FROM orders GROUP BY employee_id;",
      orderMatters: false
    },
    { id: "I51", level: "intermediate", title: "Revenue per rep", tags: ["GROUP BY", "SUM", "LIMIT"], prompt: "Return employee_id and total revenue (SUM of total) for the top 10 reps. Break ties by employee_id.", starter: "SELECT employee_id, ROUND(SUM(total),2) AS revenue FROM orders GROUP BY employee_id ORDER BY revenue DESC, employee_id LIMIT 10;", tip: "Group by the rep, sum revenue, sort, limit.", useCase: "A sales leaderboard.", solution: "SELECT employee_id, ROUND(SUM(total), 2) AS revenue FROM orders GROUP BY employee_id ORDER BY revenue DESC, employee_id LIMIT 10;", orderMatters: true },
    { id: "I52", level: "intermediate", title: "Orders by status", tags: ["GROUP BY", "COUNT"], prompt: "Return each status and the number of orders with it.", starter: "SELECT status, COUNT(*) AS orders FROM orders GROUP BY status;", tip: "GROUP BY status creates one row per status.", useCase: "An order pipeline breakdown.", solution: "SELECT status, COUNT(*) AS orders FROM orders GROUP BY status;", orderMatters: false },
    { id: "I53", level: "intermediate", title: "Average value by status", tags: ["GROUP BY", "AVG"], prompt: "Return each status and the average order total (rounded 2).", starter: "SELECT status, ROUND(AVG(total),2) AS avg_total FROM orders GROUP BY status;", tip: "AVG per group compares typical order sizes.", useCase: "Do cancelled orders skew large or small?", solution: "SELECT status, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY status;", orderMatters: false },
    { id: "I54", level: "intermediate", title: "Crowded categories", tags: ["GROUP BY", "HAVING"], prompt: "Return category and product count for categories with more than 4 products.", starter: "SELECT category, COUNT(*) AS products FROM products GROUP BY category HAVING COUNT(*) > 4;", tip: "HAVING filters groups by their aggregate.", useCase: "Finding well-populated categories.", solution: "SELECT category, COUNT(*) AS products FROM products GROUP BY category HAVING COUNT(*) > 4;", orderMatters: false },
    { id: "I55", level: "intermediate", title: "Customers per country", tags: ["GROUP BY", "ORDER BY"], prompt: "Return country and customer count, most first. Break ties by country.", starter: "SELECT country, COUNT(*) AS customers FROM customers GROUP BY country ORDER BY customers DESC, country;", tip: "Group then sort the groups.", useCase: "Where most customers are based.", solution: "SELECT country, COUNT(*) AS customers FROM customers GROUP BY country ORDER BY customers DESC, country;", orderMatters: true },
    { id: "I56", level: "intermediate", title: "Top products by revenue", tags: ["JOIN", "GROUP BY", "LIMIT"], prompt: "Return product name and revenue (SUM quantity*unit_price) for the top 10 products. Break ties by name.", starter: "SELECT p.name, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue FROM order_items oi JOIN products p ON oi.product_id=p.id GROUP BY p.id, p.name ORDER BY revenue DESC, p.name LIMIT 10;", tip: "Join line items to products, aggregate, rank.", useCase: "Bestseller report by revenue.", solution: "SELECT p.name, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.id, p.name ORDER BY revenue DESC, p.name LIMIT 10;", orderMatters: true },
    { id: "I57", level: "intermediate", title: "Indian orders", tags: ["JOIN", "WHERE"], prompt: "Return order id and total for orders placed by customers from 'India'.", starter: "SELECT o.id, o.total FROM orders o JOIN customers c ON o.customer_id=c.id WHERE c.country='India';", tip: "Join, then filter on the joined table's column.", useCase: "Region-specific order export.", solution: "SELECT o.id, o.total FROM orders o JOIN customers c ON o.customer_id = c.id WHERE c.country = 'India';", orderMatters: false },
    { id: "I58", level: "intermediate", title: "Headcount per department", tags: ["GROUP BY", "COUNT"], prompt: "Return department_id and employee count.", starter: "SELECT department_id, COUNT(*) AS headcount FROM employees GROUP BY department_id;", tip: "Simple per-group count.", useCase: "A team-size overview.", solution: "SELECT department_id, COUNT(*) AS headcount FROM employees GROUP BY department_id;", orderMatters: false },
    { id: "I59", level: "intermediate", title: "Top pay per department", tags: ["GROUP BY", "MAX"], prompt: "Return department_id and the maximum salary in it as max_salary.", starter: "SELECT department_id, MAX(salary) AS max_salary FROM employees GROUP BY department_id;", tip: "MAX per group finds each team's top pay.", useCase: "Department pay ceilings.", solution: "SELECT department_id, MAX(salary) AS max_salary FROM employees GROUP BY department_id;", orderMatters: false },
    { id: "I60", level: "intermediate", title: "Cheapest per category", tags: ["GROUP BY", "MIN"], prompt: "Return category and the minimum price in it as min_price.", starter: "SELECT category, MIN(price) AS min_price FROM products GROUP BY category;", tip: "MIN per group finds the entry price.", useCase: "Showing 'from' prices per category.", solution: "SELECT category, MIN(price) AS min_price FROM products GROUP BY category;", orderMatters: false },
    { id: "I61", level: "intermediate", title: "Units sold per product", tags: ["GROUP BY", "SUM", "LIMIT"], prompt: "Return product_id and total units sold (SUM quantity) for the top 10. Break ties by product_id.", starter: "SELECT product_id, SUM(quantity) AS units FROM order_items GROUP BY product_id ORDER BY units DESC, product_id LIMIT 10;", tip: "Aggregate quantity per product.", useCase: "Demand ranking for restocking.", solution: "SELECT product_id, SUM(quantity) AS units FROM order_items GROUP BY product_id ORDER BY units DESC, product_id LIMIT 10;", orderMatters: true },
    { id: "I62", level: "intermediate", title: "Frequent buyers' deal size", tags: ["GROUP BY", "HAVING", "AVG"], prompt: "Return customer_id and average order total (rounded 2) for customers with more than 3 orders.", starter: "SELECT customer_id, ROUND(AVG(total),2) AS avg_total FROM orders GROUP BY customer_id HAVING COUNT(*) > 3;", tip: "HAVING can use COUNT while you SELECT AVG.", useCase: "Deal size among repeat buyers.", solution: "SELECT customer_id, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY customer_id HAVING COUNT(*) > 3;", orderMatters: false },
    { id: "I63", level: "intermediate", title: "Variety per customer", tags: ["JOIN", "COUNT", "DISTINCT"], prompt: "Return customer_id and the number of distinct products they've bought for the top 10. Break ties by customer_id.", starter: "SELECT o.customer_id, COUNT(DISTINCT oi.product_id) AS products FROM orders o JOIN order_items oi ON oi.order_id=o.id GROUP BY o.customer_id ORDER BY products DESC, o.customer_id LIMIT 10;", tip: "COUNT(DISTINCT product_id) per customer measures variety.", useCase: "Cross-sell potential by product breadth.", solution: "SELECT o.customer_id, COUNT(DISTINCT oi.product_id) AS products FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id ORDER BY products DESC, o.customer_id LIMIT 10;", orderMatters: true },
    { id: "I64", level: "intermediate", title: "2022 by month", tags: ["WHERE", "GROUP BY"], prompt: "Return month (YYYY-MM) and order count for 2022 only, earliest first.", starter: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders WHERE strftime('%Y', order_date)='2022' GROUP BY month ORDER BY month;", tip: "Filter the year, then group by month.", useCase: "A single-year monthly trend.", solution: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders WHERE strftime('%Y', order_date) = '2022' GROUP BY month ORDER BY month;", orderMatters: true },
    { id: "I65", level: "intermediate", title: "Revenue by category", tags: ["JOIN", "GROUP BY", "ORDER BY"], prompt: "Return category and total revenue (SUM quantity*unit_price) across all orders, highest first. Break ties by category.", starter: "SELECT p.category, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue FROM order_items oi JOIN products p ON oi.product_id=p.id GROUP BY p.category ORDER BY revenue DESC, p.category;", tip: "Join to get category, aggregate revenue.", useCase: "Which categories drive sales.", solution: "SELECT p.category, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.category ORDER BY revenue DESC, p.category;", orderMatters: true },
    { id: "I66", level: "intermediate", title: "Repeat customers", tags: ["GROUP BY", "HAVING"], prompt: "Return customer_id and order count for customers with more than 5 orders.", starter: "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;", tip: "HAVING filters by the group's count.", useCase: "Loyalty / repeat-purchase analysis.", solution: "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;", orderMatters: false },
    { id: "I67", level: "intermediate", title: "Below-average earners", tags: ["subquery", "WHERE"], prompt: "Return name and salary of employees who earn LESS than the company average salary.", starter: "SELECT name, salary FROM employees WHERE salary < (SELECT AVG(salary) FROM employees);", tip: "Subquery yields the average; outer query compares.", useCase: "Identifying staff below the mean for review.", solution: "SELECT name, salary FROM employees WHERE salary < (SELECT AVG(salary) FROM employees);", orderMatters: false },
    { id: "I68", level: "intermediate", title: "Big-budget teams' staff", tags: ["JOIN", "WHERE"], prompt: "Return employee name and department name for employees in departments with a budget over 2,000,000.", starter: "SELECT e.name, d.name AS department FROM employees e JOIN departments d ON e.department_id=d.id WHERE d.budget > 2000000;", tip: "Join then filter on the parent table's column.", useCase: "Staffing in the best-funded teams.", solution: "SELECT e.name, d.name AS department FROM employees e JOIN departments d ON e.department_id = d.id WHERE d.budget > 2000000;", orderMatters: false },
    { id: "I69", level: "intermediate", title: "Price tiers count", tags: ["CASE", "GROUP BY"], prompt: "Bucket products as 'Premium' (price>500), 'Standard' (price>100) or 'Budget', and return tier and the count in each.", starter: "SELECT CASE WHEN price>500 THEN 'Premium' WHEN price>100 THEN 'Standard' ELSE 'Budget' END AS tier, COUNT(*) AS products FROM products GROUP BY tier;", tip: "Group by a CASE expression to bucket and count.", useCase: "Catalog composition by price tier.", solution: "SELECT CASE WHEN price > 500 THEN 'Premium' WHEN price > 100 THEN 'Standard' ELSE 'Budget' END AS tier, COUNT(*) AS products FROM products GROUP BY tier;", orderMatters: false },
    { id: "I70", level: "intermediate", title: "Revenue by country", tags: ["JOIN", "GROUP BY"], prompt: "Return country and total order revenue (SUM total) per country, highest first. Break ties by country.", starter: "SELECT c.country, ROUND(SUM(o.total),2) AS revenue FROM orders o JOIN customers c ON o.customer_id=c.id GROUP BY c.country ORDER BY revenue DESC, c.country;", tip: "Join orders to customers, sum by country.", useCase: "Geographic revenue ranking.", solution: "SELECT c.country, ROUND(SUM(o.total), 2) AS revenue FROM orders o JOIN customers c ON o.customer_id = c.id GROUP BY c.country ORDER BY revenue DESC, c.country;", orderMatters: true },
    { id: "I71", level: "intermediate", title: "Avg pay incl. empty teams", tags: ["LEFT JOIN", "AVG"], prompt: "Return each department name and the average salary of its employees (NULL if none).", starter: "SELECT d.name, ROUND(AVG(e.salary),2) AS avg_salary FROM departments d LEFT JOIN employees e ON e.department_id=d.id GROUP BY d.name;", tip: "LEFT JOIN keeps departments even with no staff (AVG is NULL there).", useCase: "Pay report that lists every team.", solution: "SELECT d.name, ROUND(AVG(e.salary), 2) AS avg_salary FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.name;", orderMatters: false },
    { id: "I72", level: "intermediate", title: "Hires per year", tags: ["strftime", "GROUP BY"], prompt: "Return hire year and number of employees hired that year, earliest first.", starter: "SELECT strftime('%Y', hire_date) AS year, COUNT(*) AS hires FROM employees GROUP BY year ORDER BY year;", tip: "Extract the year from hire_date and group.", useCase: "Hiring-trend analysis.", solution: "SELECT strftime('%Y', hire_date) AS year, COUNT(*) AS hires FROM employees GROUP BY year ORDER BY year;", orderMatters: true },
    { id: "I73", level: "intermediate", title: "Signups per year", tags: ["strftime", "GROUP BY"], prompt: "Return signup year and number of customers who joined that year, earliest first.", starter: "SELECT strftime('%Y', signup_date) AS year, COUNT(*) AS signups FROM customers GROUP BY year ORDER BY year;", tip: "Group by the year part of signup_date.", useCase: "Customer-acquisition trend.", solution: "SELECT strftime('%Y', signup_date) AS year, COUNT(*) AS signups FROM customers GROUP BY year ORDER BY year;", orderMatters: true },
    { id: "I74", level: "intermediate", title: "Avg quantity by category", tags: ["JOIN", "AVG", "GROUP BY"], prompt: "Return category and average line quantity (rounded 2) across all line items.", starter: "SELECT p.category, ROUND(AVG(oi.quantity),2) AS avg_qty FROM order_items oi JOIN products p ON oi.product_id=p.id GROUP BY p.category;", tip: "Join then average a child-table column per parent attribute.", useCase: "Which categories sell in larger quantities.", solution: "SELECT p.category, ROUND(AVG(oi.quantity), 2) AS avg_qty FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.category;", orderMatters: false },
    { id: "I75", level: "intermediate", title: "Completed revenue per rep", tags: ["WHERE", "GROUP BY", "SUM"], prompt: "Return employee_id and total revenue from completed orders only, highest first. Break ties by employee_id.", starter: "SELECT employee_id, ROUND(SUM(total),2) AS revenue FROM orders WHERE status='completed' GROUP BY employee_id ORDER BY revenue DESC, employee_id;", tip: "Filter to completed before summing.", useCase: "Realised revenue per salesperson.", solution: "SELECT employee_id, ROUND(SUM(total), 2) AS revenue FROM orders WHERE status = 'completed' GROUP BY employee_id ORDER BY revenue DESC, employee_id;", orderMatters: true },
    { id: "I76", level: "intermediate", title: "The single top customer", tags: ["GROUP BY", "LIMIT"], prompt: "Return the customer_id and total spend of the single highest-spending customer.", starter: "SELECT customer_id, ROUND(SUM(total),2) AS spend FROM orders GROUP BY customer_id ORDER BY spend DESC, customer_id LIMIT 1;", tip: "Aggregate, sort descending, LIMIT 1.", useCase: "Identifying your #1 account.", solution: "SELECT customer_id, ROUND(SUM(total), 2) AS spend FROM orders GROUP BY customer_id ORDER BY spend DESC, customer_id LIMIT 1;", orderMatters: true },
    { id: "I77", level: "intermediate", title: "Low-stock list", tags: ["WHERE", "ORDER BY"], prompt: "Return name and stock of products with stock under 100, lowest first. Break ties by id.", starter: "SELECT name, stock FROM products WHERE stock < 100 ORDER BY stock, id;", tip: "Combine a filter with a sort.", useCase: "An urgent restock report.", solution: "SELECT name, stock FROM products WHERE stock < 100 ORDER BY stock ASC, id;", orderMatters: true },
    { id: "I78", level: "intermediate", title: "Above-average orders", tags: ["subquery", "WHERE"], prompt: "Return id and total of orders whose total is above the average order total.", starter: "SELECT id, total FROM orders WHERE total > (SELECT AVG(total) FROM orders);", tip: "Compare each order to the global average from a subquery.", useCase: "Flagging larger-than-typical orders.", solution: "SELECT id, total FROM orders WHERE total > (SELECT AVG(total) FROM orders);", orderMatters: false },
    { id: "I79", level: "intermediate", title: "Completed vs total per rep", tags: ["CASE", "GROUP BY"], prompt: "Return employee_id, total orders, and completed orders (via conditional sum). Columns: employee_id, total_orders, completed_orders.", starter: "SELECT employee_id, COUNT(*) AS total_orders, SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed_orders FROM orders GROUP BY employee_id;", tip: "Mix a plain COUNT with a conditional SUM.", useCase: "Throughput vs success per rep.", solution: "SELECT employee_id, COUNT(*) AS total_orders, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders FROM orders GROUP BY employee_id;", orderMatters: false },
    { id: "I80", level: "intermediate", title: "Same products as customer 1", tags: ["IN", "subquery"], prompt: "Return distinct product_id values that appear in orders placed by customer 1 (use IN with a subquery on orders).", starter: "SELECT DISTINCT product_id FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1);", tip: "Inner query lists that customer's order ids; outer finds their products.", useCase: "Recommendations seeded from one customer's basket.", solution: "SELECT DISTINCT product_id FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1);", orderMatters: false },
    { id: "I81", level: "intermediate", title: "Active in 2024", tags: ["EXISTS"], prompt: "Return names of employees who handled at least one order in 2024 (use EXISTS).", starter: "SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id=e.id AND strftime('%Y', o.order_date)='2024');", tip: "EXISTS short-circuits on the first matching row.", useCase: "Who's been active this year.", solution: "SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id AND strftime('%Y', o.order_date) = '2024');", orderMatters: false },
    { id: "I82", level: "intermediate", title: "Never ordered (NOT IN)", tags: ["NOT IN", "subquery"], prompt: "Return names of customers who have never placed an order (use NOT IN).", starter: "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);", tip: "customer_id here is never NULL, so NOT IN is safe.", useCase: "A re-engagement list of inactive signups.", solution: "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);", orderMatters: false },
    { id: "I83", level: "intermediate", title: "All people's names", tags: ["UNION"], prompt: "Return one 'name' column of every distinct name across customers and employees (use UNION).", starter: "SELECT name FROM customers UNION SELECT name FROM employees;", tip: "UNION de-duplicates; both queries must return the same columns.", useCase: "A combined people directory.", solution: "SELECT name FROM customers UNION SELECT name FROM employees;", orderMatters: false },
    { id: "I84", level: "intermediate", title: "Emails by domain", tags: ["substr", "GROUP BY"], prompt: "Return email domain (text after '@') and the number of customers with it, most first. Break ties by domain.", starter: "SELECT substr(email, instr(email,'@')+1) AS domain, COUNT(*) AS cnt FROM customers GROUP BY domain ORDER BY cnt DESC, domain;", tip: "Group by a derived domain string.", useCase: "Email-provider distribution.", solution: "SELECT substr(email, instr(email, '@') + 1) AS domain, COUNT(*) AS cnt FROM customers GROUP BY domain ORDER BY cnt DESC, domain;", orderMatters: true },
    { id: "I85", level: "intermediate", title: "Premium-average categories", tags: ["GROUP BY", "HAVING", "AVG"], prompt: "Return category and average price (rounded 2) for categories whose average price exceeds 200.", starter: "SELECT category, ROUND(AVG(price),2) AS avg_price FROM products GROUP BY category HAVING AVG(price) > 200;", tip: "HAVING uses the group's AVG.", useCase: "Spotting premium-leaning categories.", solution: "SELECT category, ROUND(AVG(price), 2) AS avg_price FROM products GROUP BY category HAVING AVG(price) > 200;", orderMatters: false },
    { id: "I86", level: "intermediate", title: "2023 monthly revenue", tags: ["WHERE", "GROUP BY"], prompt: "Return month (YYYY-MM) and revenue (rounded 2) for 2023, earliest first.", starter: "SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(total),2) AS revenue FROM orders WHERE strftime('%Y', order_date)='2023' GROUP BY month ORDER BY month;", tip: "Filter the year, group by month.", useCase: "A prior-year monthly revenue series.", solution: "SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(total), 2) AS revenue FROM orders WHERE strftime('%Y', order_date) = '2023' GROUP BY month ORDER BY month;", orderMatters: true },
    { id: "I87", level: "intermediate", title: "Biggest single order per customer", tags: ["GROUP BY", "MAX", "LIMIT"], prompt: "Return customer_id and their largest single order total as biggest_order, for the top 10. Break ties by customer_id.", starter: "SELECT customer_id, ROUND(MAX(total),2) AS biggest_order FROM orders GROUP BY customer_id ORDER BY biggest_order DESC, customer_id LIMIT 10;", tip: "MAX(total) per customer is their biggest order.", useCase: "Identifying customers capable of big purchases.", solution: "SELECT customer_id, ROUND(MAX(total), 2) AS biggest_order FROM orders GROUP BY customer_id ORDER BY biggest_order DESC, customer_id LIMIT 10;", orderMatters: true },
    { id: "I88", level: "intermediate", title: "Cities per country", tags: ["GROUP BY", "COUNT", "DISTINCT"], prompt: "Return country and the number of distinct customer cities in it, most first. Break ties by country.", starter: "SELECT country, COUNT(DISTINCT city) AS cities FROM customers GROUP BY country ORDER BY cities DESC, country;", tip: "COUNT(DISTINCT city) per country.", useCase: "Understanding geographic spread within countries.", solution: "SELECT country, COUNT(DISTINCT city) AS cities FROM customers GROUP BY country ORDER BY cities DESC, country;", orderMatters: true },
    { id: "I89", level: "intermediate", title: "Employees per title", tags: ["GROUP BY", "COUNT"], prompt: "Return each job title and the number of employees with it, most first. Break ties by title.", starter: "SELECT title, COUNT(*) AS employees FROM employees GROUP BY title ORDER BY employees DESC, title;", tip: "Group by title to size each role.", useCase: "Org composition by role.", solution: "SELECT title, COUNT(*) AS employees FROM employees GROUP BY title ORDER BY employees DESC, title;", orderMatters: true },
    { id: "I90", level: "intermediate", title: "Average pay by title", tags: ["GROUP BY", "AVG"], prompt: "Return each title and average salary (rounded 2).", starter: "SELECT title, ROUND(AVG(salary),2) AS avg_salary FROM employees GROUP BY title;", tip: "AVG per title.", useCase: "Benchmarking pay by role.", solution: "SELECT title, ROUND(AVG(salary), 2) AS avg_salary FROM employees GROUP BY title;", orderMatters: false },
    { id: "I91", level: "intermediate", title: "Revenue by department", tags: ["JOIN", "GROUP BY"], prompt: "Return department name and total order revenue handled by its employees, highest first. Break ties by name.", starter: "SELECT d.name, ROUND(SUM(o.total),2) AS revenue FROM orders o JOIN employees e ON o.employee_id=e.id JOIN departments d ON e.department_id=d.id GROUP BY d.name ORDER BY revenue DESC, d.name;", tip: "Chain orders→employees→departments, then aggregate.", useCase: "Which departments drive the most sales.", solution: "SELECT d.name, ROUND(SUM(o.total), 2) AS revenue FROM orders o JOIN employees e ON o.employee_id = e.id JOIN departments d ON e.department_id = d.id GROUP BY d.name ORDER BY revenue DESC, d.name;", orderMatters: true },
    { id: "I92", level: "intermediate", title: "Mixed-status customers", tags: ["GROUP BY", "HAVING", "DISTINCT"], prompt: "Return customer_id values that have orders in more than one distinct status.", starter: "SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(DISTINCT status) > 1;", tip: "COUNT(DISTINCT status) > 1 means varied outcomes.", useCase: "Customers with inconsistent order outcomes.", solution: "SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(DISTINCT status) > 1;", orderMatters: false },
    { id: "I93", level: "intermediate", title: "Popular products", tags: ["GROUP BY", "HAVING", "SUM"], prompt: "Return product_id and total units sold for products that sold more than 20 units in total.", starter: "SELECT product_id, SUM(quantity) AS units FROM order_items GROUP BY product_id HAVING SUM(quantity) > 20;", tip: "HAVING on the summed quantity.", useCase: "Identifying genuinely popular SKUs.", solution: "SELECT product_id, SUM(quantity) AS units FROM order_items GROUP BY product_id HAVING SUM(quantity) > 20;", orderMatters: false },
    { id: "I94", level: "intermediate", title: "Revenue share by status", tags: ["GROUP BY", "subquery"], prompt: "Return status and its share of total revenue as pct (rounded 1).", starter: "SELECT status, ROUND(100.0*SUM(total)/(SELECT SUM(total) FROM orders),1) AS pct FROM orders GROUP BY status;", tip: "Divide each group's revenue by the grand total from a subquery.", useCase: "Revenue contribution by order status.", solution: "SELECT status, ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM orders), 1) AS pct FROM orders GROUP BY status;", orderMatters: false },
    { id: "I95", level: "intermediate", title: "Orders by weekday", tags: ["strftime", "GROUP BY"], prompt: "Return weekday number (0=Sunday) and order count, ordered by weekday.", starter: "SELECT strftime('%w', order_date) AS weekday, COUNT(*) AS orders FROM orders GROUP BY weekday ORDER BY weekday;", tip: "strftime('%w', date) returns 0–6 for the day of week.", useCase: "Finding the busiest days of the week.", solution: "SELECT strftime('%w', order_date) AS weekday, COUNT(*) AS orders FROM orders GROUP BY weekday ORDER BY weekday;", orderMatters: true },
    { id: "I96", level: "intermediate", title: "Average order by year", tags: ["strftime", "AVG", "GROUP BY"], prompt: "Return order year and average order total (rounded 2), earliest first.", starter: "SELECT strftime('%Y', order_date) AS year, ROUND(AVG(total),2) AS avg_total FROM orders GROUP BY year ORDER BY year;", tip: "Group by year, average the total.", useCase: "Tracking average order value over years.", solution: "SELECT strftime('%Y', order_date) AS year, ROUND(AVG(total), 2) AS avg_total FROM orders GROUP BY year ORDER BY year;", orderMatters: true },
    { id: "I97", level: "intermediate", title: "Customers in busy cities", tags: ["subquery", "IN"], prompt: "Return names of customers who live in a city that has more than 5 customers (use a subquery with GROUP BY/HAVING).", starter: "SELECT name FROM customers WHERE city IN (SELECT city FROM customers GROUP BY city HAVING COUNT(*) > 5);", tip: "The subquery finds qualifying cities; the outer query picks customers in them.", useCase: "Targeting customers in dense markets.", solution: "SELECT name FROM customers WHERE city IN (SELECT city FROM customers GROUP BY city HAVING COUNT(*) > 5);", orderMatters: false },
    { id: "I98", level: "intermediate", title: "Top 3 categories", tags: ["JOIN", "GROUP BY", "LIMIT"], prompt: "Return the top 3 categories by revenue (SUM quantity*unit_price): category, revenue (rounded 2). Break ties by category.", starter: "SELECT p.category, ROUND(SUM(oi.quantity*oi.unit_price),2) AS revenue FROM order_items oi JOIN products p ON oi.product_id=p.id GROUP BY p.category ORDER BY revenue DESC, p.category LIMIT 3;", tip: "Aggregate, sort, LIMIT 3.", useCase: "Highlighting the leading categories.", solution: "SELECT p.category, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.category ORDER BY revenue DESC, p.category LIMIT 3;", orderMatters: true },
    { id: "I99", level: "intermediate", title: "Below their team average", tags: ["correlated subquery"], prompt: "Return name and salary of employees who earn LESS than their department's average salary.", starter: "SELECT name, salary FROM employees e WHERE salary < (SELECT AVG(salary) FROM employees x WHERE x.department_id=e.department_id);", tip: "Correlated subquery recomputes per department.", useCase: "Finding under-the-team-average staff.", solution: "SELECT name, salary FROM employees e WHERE salary < (SELECT AVG(salary) FROM employees x WHERE x.department_id = e.department_id);", orderMatters: false },
    { id: "I100", level: "intermediate", title: "2024 monthly orders", tags: ["WHERE", "GROUP BY"], prompt: "Return month (YYYY-MM) and order count for 2024 only, earliest first.", starter: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders WHERE strftime('%Y', order_date)='2024' GROUP BY month ORDER BY month;", tip: "Filter the year, group by month.", useCase: "Current-year monthly order trend.", solution: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders WHERE strftime('%Y', order_date) = '2024' GROUP BY month ORDER BY month;", orderMatters: true }
  ];

  // ---------- ADVANCED ----------
  const advanced = [
    {
      id: "A01", level: "advanced", title: "Rank salaries per department", tags: ["RANK()", "OVER", "PARTITION BY"],
      prompt: "For each employee return name, department_id, salary, and their salary RANK within their department (1 = highest).",
      starter: "SELECT name, department_id, salary, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk FROM employees;",
      tip: "Window functions keep every row (unlike GROUP BY) while computing across a 'window' of related rows.",
      useCase: "Compensation reviews comparing each person against their own team.",
      solution: "SELECT name, department_id, salary, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk FROM employees;",
      orderMatters: false
    },
    {
      id: "A02", level: "advanced", title: "Top earner in each department", tags: ["WITH", "ROW_NUMBER()", "CTE"],
      prompt: "Return the name and salary of the single highest-paid employee in each department.",
      starter: "WITH ranked AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) rn FROM employees) SELECT name, salary FROM ranked WHERE rn = 1;",
      tip: "ROW_NUMBER gives a unique 1,2,3… per partition; filter rn = 1 to grab the top of each group.",
      useCase: "Finding department MVPs / top performers for awards.",
      solution: "WITH ranked AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees) SELECT name, salary FROM ranked WHERE rn = 1;",
      orderMatters: false,
      steps: [
        { clause: "WITH", title: "Build the CTE first", narration: "The WITH block runs first. It numbers employees inside each department from highest to lowest salary using ROW_NUMBER().", sql: "SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees ORDER BY department_id, rn LIMIT 30;" },
        { clause: "WHERE", title: "Keep only rn = 1", narration: "The outer query reads from that temporary result and keeps just the #1 ranked person per department.", sql: "WITH ranked AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees) SELECT name, salary FROM ranked WHERE rn = 1;" }
      ]
    },
    {
      id: "A03", level: "advanced", title: "Running revenue total", tags: ["SUM() OVER", "window frame"],
      prompt: "For the first 50 orders by date, return order_date, total, and a running cumulative total ordered by date.",
      starter: "SELECT order_date, total, SUM(total) OVER (ORDER BY order_date) AS running_total FROM orders ORDER BY order_date LIMIT 50;",
      tip: "SUM(...) OVER (ORDER BY ...) creates a running total without collapsing rows.",
      useCase: "Cash-flow charts that show revenue accumulating day by day.",
      solution: "SELECT order_date, total, SUM(total) OVER (ORDER BY order_date) AS running_total FROM orders ORDER BY order_date LIMIT 50;",
      orderMatters: true
    },
    {
      id: "A04", level: "advanced", title: "Each order vs customer average", tags: ["correlated subquery"],
      prompt: "Return order id, customer_id, total, and that customer's average order total (correlated subquery).",
      starter: "SELECT o.id, o.customer_id, o.total, (SELECT AVG(total) FROM orders x WHERE x.customer_id = o.customer_id) AS cust_avg FROM orders o LIMIT 100;",
      tip: "A correlated subquery references the outer row (o.customer_id) so it re-evaluates per row — powerful but watch performance.",
      useCase: "Spotting orders that are unusually large for that specific customer.",
      solution: "SELECT o.id, o.customer_id, o.total, (SELECT AVG(x.total) FROM orders x WHERE x.customer_id = o.customer_id) AS cust_avg FROM orders o LIMIT 100;",
      orderMatters: false
    },
    {
      id: "A05", level: "advanced", title: "Who reports to whom", tags: ["self-join"],
      prompt: "Return each employee's name and their manager's name (self-join employees to itself).",
      starter: "SELECT e.name AS employee, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;",
      tip: "A self-join uses two aliases for the SAME table to relate a row to another row in it.",
      useCase: "Rendering a reporting hierarchy / org tree.",
      solution: "SELECT e.name AS employee, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;",
      orderMatters: false
    },
    {
      id: "A06", level: "advanced", title: "Customer lifetime value", tags: ["JOIN", "GROUP BY", "WITH"],
      prompt: "Return the top 10 customers by lifetime spend: customer name and total spent on completed orders.",
      starter: "SELECT c.name, SUM(o.total) AS lifetime FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status='completed' GROUP BY c.id ORDER BY lifetime DESC LIMIT 10;",
      tip: "Filter with WHERE before aggregating, group by the customer key, then sort & limit.",
      useCase: "Identifying the most valuable customers (CLV) for retention spend.",
      solution: "SELECT c.name AS customer, SUM(o.total) AS lifetime FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status = 'completed' GROUP BY c.id, c.name ORDER BY lifetime DESC LIMIT 10;",
      orderMatters: true
    },
    {
      id: "A07", level: "advanced", title: "Split customers into quartiles", tags: ["NTILE"],
      prompt: "Bucket the first 100 customers (by id) into 4 spend quartiles. Return customer_id, total spend, and quartile (1-4).",
      starter: "WITH spend AS (SELECT customer_id, SUM(total) s FROM orders GROUP BY customer_id) SELECT customer_id, s, NTILE(4) OVER (ORDER BY s DESC) q FROM spend LIMIT 100;",
      tip: "NTILE(4) divides ordered rows into 4 roughly equal buckets — great for segmentation.",
      useCase: "Segmenting customers into spend tiers for tiered marketing.",
      solution: "WITH spend AS (SELECT customer_id, SUM(total) AS s FROM orders GROUP BY customer_id) SELECT customer_id, s, NTILE(4) OVER (ORDER BY s DESC) AS quartile FROM spend LIMIT 100;",
      orderMatters: false
    },
    {
      id: "A08", level: "advanced", title: "Month-over-month growth", tags: ["WITH", "LAG()"],
      prompt: "Return monthly completed-order revenue and the previous month's revenue using LAG. Columns: month, revenue, prev_revenue.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) revenue FROM orders WHERE status='completed' GROUP BY month) SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue FROM m;",
      tip: "LAG() peeks at the previous row's value — perfect for period-over-period comparisons.",
      useCase: "Finance dashboards showing MoM revenue trend and growth.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue FROM m;",
      orderMatters: true
    },
    {
      id: "A09", level: "advanced", title: "Dense salary ranking", tags: ["DENSE_RANK()", "OVER"],
      prompt: "Return name, salary, and a company-wide DENSE_RANK by salary descending (1 = highest) as drank.",
      starter: "SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS drank FROM employees;",
      tip: "DENSE_RANK leaves no gaps after ties (1,1,2). RANK would skip (1,1,3).",
      useCase: "Leaderboards where tied scores share a place but the next isn't skipped.",
      solution: "SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS drank FROM employees;",
      orderMatters: false
    },
    {
      id: "A10", level: "advanced", title: "Salary vs department average", tags: ["AVG() OVER", "PARTITION BY"],
      prompt: "Return name, department_id, salary, and the department's average salary (rounded 2) as dept_avg, keeping every row.",
      starter: "SELECT name, department_id, salary, ROUND(AVG(salary) OVER (PARTITION BY department_id), 2) AS dept_avg FROM employees;",
      tip: "A windowed AVG keeps all rows (unlike GROUP BY) while showing each row its group's average.",
      useCase: "Letting every employee see how they compare to their team average.",
      solution: "SELECT name, department_id, salary, ROUND(AVG(salary) OVER (PARTITION BY department_id), 2) AS dept_avg FROM employees;",
      orderMatters: false
    },
    {
      id: "A11", level: "advanced", title: "Each status' share of revenue", tags: ["SUM() OVER", "GROUP BY"],
      prompt: "Return status, its revenue (SUM total, rounded 2), and its percent of overall revenue (rounded 1) as pct_of_total.",
      starter: "SELECT status, ROUND(SUM(total),2) AS revenue, ROUND(100.0*SUM(total)/SUM(SUM(total)) OVER (),1) AS pct_of_total FROM orders GROUP BY status;",
      tip: "SUM(SUM(total)) OVER () sums the grouped totals across all groups — a windowed aggregate of an aggregate.",
      useCase: "Showing how much each status contributes to total revenue.",
      solution: "SELECT status, ROUND(SUM(total), 2) AS revenue, ROUND(100.0 * SUM(total) / SUM(SUM(total)) OVER (), 1) AS pct_of_total FROM orders GROUP BY status;",
      orderMatters: false
    },
    {
      id: "A12", level: "advanced", title: "Top 3 earners per department", tags: ["WITH", "ROW_NUMBER()"],
      prompt: "Return the top 3 highest-paid employees in EACH department: name, department_id, salary.",
      starter: "WITH r AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees) SELECT name, department_id, salary FROM r WHERE rn <= 3;",
      tip: "Number rows per partition, then keep rn <= N — the classic 'top-N-per-group' recipe.",
      useCase: "Shortlisting the leading performers in each team.",
      solution: "WITH r AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees) SELECT name, department_id, salary FROM r WHERE rn <= 3;",
      orderMatters: false,
      steps: [
        { clause: "WITH", title: "Number rows per department", narration: "The CTE assigns 1,2,3… to employees inside each department, ordered by salary descending.", sql: "SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees ORDER BY department_id, rn LIMIT 30;" },
        { clause: "WHERE", title: "Keep the top 3", narration: "The outer query keeps only rows where rn is 3 or less — the top three per department.", sql: "WITH r AS (SELECT name, department_id, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees) SELECT name, department_id, salary FROM r WHERE rn <= 3;" }
      ]
    },
    {
      id: "A13", level: "advanced", title: "Month-over-month change", tags: ["WITH", "LAG()"],
      prompt: "For monthly completed revenue, return month, revenue (rounded 2), and the change vs the previous month as mom_change (rounded 2). Earliest first.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status='completed' GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(revenue - LAG(revenue) OVER (ORDER BY month),2) AS mom_change FROM m ORDER BY month;",
      tip: "Subtract LAG(value) from value to get the period-over-period delta.",
      useCase: "A revenue-growth column on a finance dashboard.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(revenue - LAG(revenue) OVER (ORDER BY month), 2) AS mom_change FROM m ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A14", level: "advanced", title: "Running order count", tags: ["COUNT() OVER", "running total"],
      prompt: "For the first 40 orders by (order_date, id), return order_date and a running count of orders so far as orders_so_far.",
      starter: "SELECT order_date, COUNT(*) OVER (ORDER BY order_date, id) AS orders_so_far FROM orders ORDER BY order_date, id LIMIT 40;",
      tip: "A window function with ORDER BY computes cumulatively as you move down the rows.",
      useCase: "A cumulative orders-over-time chart.",
      solution: "SELECT order_date, COUNT(*) OVER (ORDER BY order_date, id) AS orders_so_far FROM orders ORDER BY order_date, id LIMIT 40;",
      orderMatters: true
    },
    {
      id: "A15", level: "advanced", title: "3-order moving average", tags: ["AVG() OVER", "ROWS BETWEEN"],
      prompt: "For the first 30 orders by id, return id, total, and the moving average of total over the current and 2 preceding orders (rounded 2) as moving_avg.",
      starter: "SELECT id, total, ROUND(AVG(total) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),2) AS moving_avg FROM orders ORDER BY id LIMIT 30;",
      tip: "ROWS BETWEEN n PRECEDING AND CURRENT ROW defines a sliding window frame.",
      useCase: "Smoothing noisy daily metrics into a trend.",
      solution: "SELECT id, total, ROUND(AVG(total) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg FROM orders ORDER BY id LIMIT 30;",
      orderMatters: true
    },
    {
      id: "A16", level: "advanced", title: "Price quartiles", tags: ["NTILE"],
      prompt: "Split products into 4 price quartiles. Return name, price, and quartile (1 = most expensive).",
      starter: "SELECT name, price, NTILE(4) OVER (ORDER BY price DESC) AS quartile FROM products;",
      tip: "NTILE(4) divides the ordered rows into 4 roughly equal buckets.",
      useCase: "Tiering products into price bands for analysis.",
      solution: "SELECT name, price, NTILE(4) OVER (ORDER BY price DESC) AS quartile FROM products;",
      orderMatters: false
    },
    {
      id: "A17", level: "advanced", title: "Recursive number list", tags: ["WITH RECURSIVE"],
      prompt: "Use a recursive CTE to return the numbers 1 through 10 in a column n.",
      starter: "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 10) SELECT n FROM nums;",
      tip: "A recursive CTE has an anchor (SELECT 1) plus a recursive step (n+1) that repeats until the WHERE stops it.",
      useCase: "Generating date/number series, or walking a hierarchy.",
      solution: "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 10) SELECT n FROM nums;",
      orderMatters: true
    },
    {
      id: "A18", level: "advanced", title: "#1 product per category", tags: ["WITH", "RANK()"],
      prompt: "For each category, return the top product by revenue. Columns: category, name, revenue (rounded 2), rank_in_category (always 1).",
      starter: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity*oi.unit_price) AS revenue, RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity*oi.unit_price) DESC) AS rnk FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue,2) AS revenue, rnk AS rank_in_category FROM s WHERE rnk = 1;",
      tip: "You can use an aggregate (SUM) inside a window's ORDER BY when you've grouped first.",
      useCase: "Finding the flagship product in every category.",
      solution: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity * oi.unit_price) AS revenue, RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue, 2) AS revenue, rnk AS rank_in_category FROM s WHERE rnk = 1;",
      orderMatters: false
    },
    {
      id: "A19", level: "advanced", title: "3rd highest salary", tags: ["DISTINCT", "OFFSET"],
      prompt: "Return the 3rd highest DISTINCT salary in the company as third_highest.",
      starter: "SELECT DISTINCT salary AS third_highest FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2;",
      tip: "DISTINCT + ORDER BY DESC + OFFSET n-1 gives the n-th highest distinct value.",
      useCase: "The classic interview question: find the N-th highest salary.",
      solution: "SELECT DISTINCT salary AS third_highest FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2;",
      orderMatters: true
    },
    {
      id: "A20", level: "advanced", title: "Orders above customer average", tags: ["correlated subquery"],
      prompt: "Return id, customer_id, total for orders whose total is greater than that customer's average order total. First 100 by id.",
      starter: "SELECT id, customer_id, total FROM orders o WHERE total > (SELECT AVG(total) FROM orders x WHERE x.customer_id = o.customer_id) ORDER BY id LIMIT 100;",
      tip: "The subquery references o.customer_id from the outer row, so it re-computes per customer.",
      useCase: "Flagging unusually large orders relative to each customer's norm.",
      solution: "SELECT id, customer_id, total FROM orders o WHERE total > (SELECT AVG(total) FROM orders x WHERE x.customer_id = o.customer_id) ORDER BY id LIMIT 100;",
      orderMatters: true
    },
    {
      id: "A21", level: "advanced", title: "Salary percentile", tags: ["CUME_DIST()"],
      prompt: "Return name, salary, and the cumulative distribution of salary (rounded 3) as cume (higher salaries approach 1).",
      starter: "SELECT name, salary, ROUND(CUME_DIST() OVER (ORDER BY salary), 3) AS cume FROM employees;",
      tip: "CUME_DIST gives the fraction of rows with a value <= the current row — a percentile.",
      useCase: "Telling someone they're in the top X% of earners.",
      solution: "SELECT name, salary, ROUND(CUME_DIST() OVER (ORDER BY salary), 3) AS cume FROM employees;",
      orderMatters: false
    },
    {
      id: "A22", level: "advanced", title: "Monthly status pivot", tags: ["CASE", "GROUP BY"],
      prompt: "For each month (YYYY-MM), return completed and cancelled order counts as completed, cancelled. Earliest month first.",
      starter: "SELECT strftime('%Y-%m', order_date) AS month, SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed, SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled FROM orders GROUP BY month ORDER BY month;",
      tip: "Conditional aggregation pivots row values into side-by-side columns.",
      useCase: "A monthly report comparing fulfilled vs cancelled orders.",
      solution: "SELECT strftime('%Y-%m', order_date) AS month, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled FROM orders GROUP BY month ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A23", level: "advanced", title: "Colleague pairs", tags: ["self-join"],
      prompt: "Return pairs of employees in the SAME department for department_id = 1, as emp_a and emp_b, with a.id < b.id, ordered by a.id then b.id.",
      starter: "SELECT a.name AS emp_a, b.name AS emp_b FROM employees a JOIN employees b ON a.department_id = b.department_id AND a.id < b.id WHERE a.department_id = 1 ORDER BY a.id, b.id;",
      tip: "The a.id < b.id condition produces each unordered pair exactly once (no duplicates, no self-pairs).",
      useCase: "Generating all unique pairings within a team (e.g. for buddy matching).",
      solution: "SELECT a.name AS emp_a, b.name AS emp_b FROM employees a JOIN employees b ON a.department_id = b.department_id AND a.id < b.id WHERE a.department_id = 1 ORDER BY a.id, b.id;",
      orderMatters: true
    },
    {
      id: "A24", level: "advanced", title: "Peek at the next row", tags: ["LEAD()"],
      prompt: "For the first 20 employees by id, return id, salary, and the next employee's salary (by id) as next_salary.",
      starter: "SELECT id, salary, LEAD(salary) OVER (ORDER BY id) AS next_salary FROM employees ORDER BY id LIMIT 20;",
      tip: "LEAD looks ahead to a following row; the last row's LEAD is NULL.",
      useCase: "Comparing each record to the one that comes after it.",
      solution: "SELECT id, salary, LEAD(salary) OVER (ORDER BY id) AS next_salary FROM employees ORDER BY id LIMIT 20;",
      orderMatters: true
    },
    {
      id: "A25", level: "advanced", title: "Above-average buyers", tags: ["WITH", "subquery"],
      prompt: "Return customer_id and order_count for customers whose order count is above the average order count per customer.",
      starter: "WITH c AS (SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id) SELECT customer_id, order_count FROM c WHERE order_count > (SELECT AVG(order_count) FROM c);",
      tip: "Reuse a CTE twice: once for the rows, once inside a scalar subquery for the average.",
      useCase: "Identifying more-active-than-typical customers.",
      solution: "WITH c AS (SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id) SELECT customer_id, order_count FROM c WHERE order_count > (SELECT AVG(order_count) FROM c);",
      orderMatters: false
    },
    {
      id: "A26", level: "advanced", title: "Name the top earner", tags: ["FIRST_VALUE", "OVER"],
      prompt: "Return name, department_id, salary, and the highest-paid colleague's name in the same department as top_earner.",
      starter: "SELECT name, department_id, salary, FIRST_VALUE(name) OVER (PARTITION BY department_id ORDER BY salary DESC) AS top_earner FROM employees;",
      tip: "FIRST_VALUE returns a column from the first row of the (ordered) window.",
      useCase: "Annotating every employee with their department's top earner.",
      solution: "SELECT name, department_id, salary, FIRST_VALUE(name) OVER (PARTITION BY department_id ORDER BY salary DESC) AS top_earner FROM employees;",
      orderMatters: false
    },
    {
      id: "A27", level: "advanced", title: "Team rosters in one cell", tags: ["GROUP_CONCAT"],
      prompt: "For each department_id, return a comma-separated list of employee names as members.",
      starter: "SELECT department_id, GROUP_CONCAT(name, ', ') AS members FROM employees GROUP BY department_id;",
      tip: "GROUP_CONCAT flattens a group of values into one delimited string.",
      useCase: "Producing a quick 'who is on this team' summary line.",
      solution: "SELECT department_id, GROUP_CONCAT(name, ', ') AS members FROM employees GROUP BY department_id;",
      orderMatters: false
    },
    {
      id: "A28", level: "advanced", title: "Share of department payroll", tags: ["SUM() OVER", "PARTITION BY"],
      prompt: "Return name, department_id, salary, and salary as a percent of the department's total salary (rounded 1) as pct_of_dept.",
      starter: "SELECT name, department_id, salary, ROUND(100.0*salary/SUM(salary) OVER (PARTITION BY department_id),1) AS pct_of_dept FROM employees;",
      tip: "Divide a row's value by a windowed SUM over its partition to get its share.",
      useCase: "Showing how much of a team's payroll each person represents.",
      solution: "SELECT name, department_id, salary, ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY department_id), 1) AS pct_of_dept FROM employees;",
      orderMatters: false
    },
    {
      id: "A29", level: "advanced", title: "Top 10 leaderboard", tags: ["ROW_NUMBER()", "OVER"],
      prompt: "Return the 10 highest-paid employees with a rank: rnk, name, salary (highest first). Break ties by id.",
      starter: "SELECT ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS rnk, name, salary FROM employees ORDER BY rnk LIMIT 10;",
      tip: "ROW_NUMBER always gives unique 1,2,3… even on ties (the tie-break decides order).",
      useCase: "A salary leaderboard with positions.",
      solution: "SELECT ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS rnk, name, salary FROM employees ORDER BY rnk LIMIT 10;",
      orderMatters: true
    },
    {
      id: "A30", level: "advanced", title: "Price rank in category", tags: ["RANK()", "PARTITION BY"],
      prompt: "Rank products by price within their category (1 = most expensive). Return category, name, price, price_rank.",
      starter: "SELECT category, name, price, RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank FROM products;",
      tip: "PARTITION BY restarts the ranking for each category.",
      useCase: "Showing where a product sits price-wise within its category.",
      solution: "SELECT category, name, price, RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank FROM products;",
      orderMatters: false
    },
    {
      id: "A31", level: "advanced", title: "Previous month (default 0)", tags: ["LAG()", "WITH"],
      prompt: "For monthly completed revenue, return month, revenue (rounded 2), and previous month's revenue defaulting to 0 as prev_revenue. Earliest first.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status='completed' GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(LAG(revenue,1,0) OVER (ORDER BY month),2) AS prev_revenue FROM m ORDER BY month;",
      tip: "LAG(col, 1, default) supplies a fallback (here 0) for the first row instead of NULL.",
      useCase: "MoM comparisons where the first month should show 0, not blank.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(LAG(revenue, 1, 0) OVER (ORDER BY month), 2) AS prev_revenue FROM m ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A32", level: "advanced", title: "Running total within team", tags: ["SUM() OVER", "PARTITION BY"],
      prompt: "Return department_id, name, salary, and a running total of salary within each department ordered by salary descending as dept_running. Break ties by id.",
      starter: "SELECT department_id, name, salary, SUM(salary) OVER (PARTITION BY department_id ORDER BY salary DESC, id) AS dept_running FROM employees;",
      tip: "PARTITION BY + ORDER BY inside OVER makes the running total restart per department.",
      useCase: "Cumulative payroll as you go down each team's pay list.",
      solution: "SELECT department_id, name, salary, SUM(salary) OVER (PARTITION BY department_id ORDER BY salary DESC, id) AS dept_running FROM employees;",
      orderMatters: false
    },
    {
      id: "A33", level: "advanced", title: "Spend tiers", tags: ["NTILE", "WITH"],
      prompt: "Bucket customers into 4 spend tiers (1 = highest spend). Return customer_id, spend (rounded 2), tier.",
      starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend,2) AS spend, NTILE(4) OVER (ORDER BY spend DESC) AS tier FROM s;",
      tip: "Aggregate first in a CTE, then NTILE over the aggregated spend.",
      useCase: "Segmenting customers into spend quartiles for targeting.",
      solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend, 2) AS spend, NTILE(4) OVER (ORDER BY spend DESC) AS tier FROM s;",
      orderMatters: false
    },
    {
      id: "A34", level: "advanced", title: "Salary percentile rank", tags: ["PERCENT_RANK()"],
      prompt: "Return name, salary, and PERCENT_RANK by salary ascending (rounded 3) as pr.",
      starter: "SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary), 3) AS pr FROM employees;",
      tip: "PERCENT_RANK ranges 0..1 — the relative standing of each row.",
      useCase: "Telling an employee what percentile their pay falls in.",
      solution: "SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary), 3) AS pr FROM employees;",
      orderMatters: false
    },
    {
      id: "A35", level: "advanced", title: "Gap to top earner", tags: ["MAX() OVER", "PARTITION BY"],
      prompt: "Return name, department_id, salary, the department's max salary as dept_max, and the gap (dept_max - salary).",
      starter: "SELECT name, department_id, salary, MAX(salary) OVER (PARTITION BY department_id) AS dept_max, MAX(salary) OVER (PARTITION BY department_id) - salary AS gap FROM employees;",
      tip: "A windowed MAX gives every row its group's maximum without collapsing rows.",
      useCase: "Showing each employee how far they are from the top of their team.",
      solution: "SELECT name, department_id, salary, MAX(salary) OVER (PARTITION BY department_id) AS dept_max, MAX(salary) OVER (PARTITION BY department_id) - salary AS gap FROM employees;",
      orderMatters: false
    },
    {
      id: "A36", level: "advanced", title: "Above-average categories", tags: ["WITH", "subquery"],
      prompt: "Using CTEs, return categories whose total revenue exceeds the average category revenue. Columns: category, revenue (rounded 2). Highest first, break ties by category.",
      starter: "WITH cat AS (SELECT p.category, SUM(oi.quantity*oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.category) SELECT category, ROUND(revenue,2) AS revenue FROM cat WHERE revenue > (SELECT AVG(revenue) FROM cat) ORDER BY revenue DESC, category;",
      tip: "A CTE can be referenced multiple times — including inside a scalar subquery.",
      useCase: "Identifying categories pulling above their weight in revenue.",
      solution: "WITH cat AS (SELECT p.category, SUM(oi.quantity * oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.category) SELECT category, ROUND(revenue, 2) AS revenue FROM cat WHERE revenue > (SELECT AVG(revenue) FROM cat) ORDER BY revenue DESC, category;",
      orderMatters: true
    },
    {
      id: "A37", level: "advanced", title: "Org hierarchy levels", tags: ["WITH RECURSIVE"],
      prompt: "Use a recursive CTE to return each employee with their level in the hierarchy (top managers = level 1): id, name, lvl. Order by lvl then id.",
      starter: "WITH RECURSIVE chain AS (SELECT id, name, manager_id, 1 AS lvl FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, e.manager_id, c.lvl+1 FROM employees e JOIN chain c ON e.manager_id = c.id) SELECT id, name, lvl FROM chain ORDER BY lvl, id;",
      tip: "The anchor selects the roots (no manager); the recursive part walks down one level at a time.",
      useCase: "Computing reporting depth for an org chart.",
      solution: "WITH RECURSIVE chain AS (SELECT id, name, manager_id, 1 AS lvl FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, e.manager_id, c.lvl + 1 FROM employees e JOIN chain c ON e.manager_id = c.id) SELECT id, name, lvl FROM chain ORDER BY lvl, id;",
      orderMatters: true
    },
    {
      id: "A38", level: "advanced", title: "Each customer's first order", tags: ["WITH", "ROW_NUMBER()"],
      prompt: "Return each customer's first order id (earliest by order_date, then id). Columns: customer_id, first_order_id.",
      starter: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id, id AS first_order_id FROM r WHERE rn = 1;",
      tip: "ROW_NUMBER = 1 after ordering ascending gives the earliest row per group.",
      useCase: "Linking customers to their acquisition order.",
      solution: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id, id AS first_order_id FROM r WHERE rn = 1;",
      orderMatters: false
    },
    {
      id: "A39", level: "advanced", title: "Cumulative revenue", tags: ["SUM() OVER", "WITH"],
      prompt: "Return month, monthly completed revenue (rounded 2), and cumulative revenue to date as cumulative (rounded 2). Earliest first.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status='completed' GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(SUM(revenue) OVER (ORDER BY month),2) AS cumulative FROM m ORDER BY month;",
      tip: "SUM(...) OVER (ORDER BY month) accumulates totals month by month.",
      useCase: "A cumulative revenue (run-rate) chart.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS cumulative FROM m ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A40", level: "advanced", title: "Top 5 customers ranked", tags: ["WITH", "RANK()"],
      prompt: "Return the top 5 customers by total spend with their rank: rnk, customer_id, spend (rounded 2). Break ties by customer_id.",
      starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT RANK() OVER (ORDER BY spend DESC) AS rnk, customer_id, ROUND(spend,2) AS spend FROM s ORDER BY rnk, customer_id LIMIT 5;",
      tip: "Aggregate in a CTE, then RANK the aggregated rows.",
      useCase: "A 'top customers' panel for an account team.",
      solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT RANK() OVER (ORDER BY spend DESC) AS rnk, customer_id, ROUND(spend, 2) AS spend FROM s ORDER BY rnk, customer_id LIMIT 5;",
      orderMatters: true
    },
    {
      id: "A41", level: "advanced", title: "Days since last order", tags: ["LAG()", "julianday"],
      prompt: "For the first 100 rows by (customer_id, order_date), return customer_id, order_date, and whole days since that customer's previous order as days_gap.",
      starter: "SELECT customer_id, order_date, CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS INTEGER) AS days_gap FROM orders ORDER BY customer_id, order_date LIMIT 100;",
      tip: "julianday() turns dates into numbers you can subtract; LAG fetches the previous order's date.",
      useCase: "Measuring purchase frequency / gaps between orders.",
      solution: "SELECT customer_id, order_date, CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS INTEGER) AS days_gap FROM orders ORDER BY customer_id, order_date LIMIT 100;",
      orderMatters: true
    },
    {
      id: "A42", level: "advanced", title: "Each customer's latest order", tags: ["WITH", "ROW_NUMBER()"],
      prompt: "Return each customer's most recent order id (latest by order_date, then id). Columns: customer_id, last_order_id.",
      starter: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn FROM orders) SELECT customer_id, id AS last_order_id FROM r WHERE rn = 1;",
      tip: "Order DESC and take rn = 1 to get the most recent row per group.",
      useCase: "Showing each customer's latest activity.",
      solution: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn FROM orders) SELECT customer_id, id AS last_order_id FROM r WHERE rn = 1;",
      orderMatters: false
    },
    {
      id: "A43", level: "advanced", title: "Earns more than manager", tags: ["self-join"],
      prompt: "Return employees who earn more than their manager. Columns: employee, emp_salary, manager, mgr_salary.",
      starter: "SELECT e.name AS employee, e.salary AS emp_salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;",
      tip: "Join the table to itself, aliasing one copy as the manager, then compare salaries.",
      useCase: "Flagging pay-compression issues between staff and managers.",
      solution: "SELECT e.name AS employee, e.salary AS emp_salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;",
      orderMatters: false
    },
    {
      id: "A44", level: "advanced", title: "Order share per rep", tags: ["SUM() OVER", "GROUP BY"],
      prompt: "Return employee_id and their share of all orders as a percentage (rounded 2) as order_share, using a windowed total.",
      starter: "SELECT employee_id, ROUND(100.0*COUNT(*)/SUM(COUNT(*)) OVER (),2) AS order_share FROM orders GROUP BY employee_id;",
      tip: "SUM(COUNT(*)) OVER () totals the per-group counts — an aggregate of an aggregate.",
      useCase: "What fraction of orders each rep handles.",
      solution: "SELECT employee_id, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS order_share FROM orders GROUP BY employee_id;",
      orderMatters: false
    },
    {
      id: "A45", level: "advanced", title: "Cumulative revenue %", tags: ["SUM() OVER", "WITH"],
      prompt: "Return month, monthly revenue (rounded 2), and cumulative percent of total revenue to date (rounded 1) as cumulative_pct. Earliest first.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(100.0*SUM(revenue) OVER (ORDER BY month)/SUM(revenue) OVER (),1) AS cumulative_pct FROM m ORDER BY month;",
      tip: "Divide a running SUM by the grand total SUM() OVER () to get cumulative share.",
      useCase: "A Pareto / cumulative-contribution chart.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(100.0 * SUM(revenue) OVER (ORDER BY month) / SUM(revenue) OVER (), 1) AS cumulative_pct FROM m ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A46", level: "advanced", title: "Second highest per team", tags: ["WITH", "DENSE_RANK()"],
      prompt: "Return the second highest-paid employee in each department: department_id, name, salary (use DENSE_RANK = 2).",
      starter: "WITH r AS (SELECT department_id, name, salary, DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dr FROM employees) SELECT department_id, name, salary FROM r WHERE dr = 2;",
      tip: "DENSE_RANK = 2 finds the runner-up even when several people tie for #1.",
      useCase: "Succession planning: who's next after the top earner.",
      solution: "WITH r AS (SELECT department_id, name, salary, DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dr FROM employees) SELECT department_id, name, salary FROM r WHERE dr = 2;",
      orderMatters: false
    },
    {
      id: "A47", level: "advanced", title: "Top 2 products per category", tags: ["WITH", "ROW_NUMBER()"],
      prompt: "Return the top 2 products by revenue in each category: category, name, revenue (rounded 2).",
      starter: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity*oi.unit_price) AS revenue, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity*oi.unit_price) DESC) AS rn FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue,2) AS revenue FROM s WHERE rn <= 2;",
      tip: "Top-N-per-group: number within each partition, then keep rn <= N.",
      useCase: "A 'bestsellers in each category' module.",
      solution: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity * oi.unit_price) AS revenue, ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rn FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue, 2) AS revenue FROM s WHERE rn <= 2;",
      orderMatters: false
    },
    {
      id: "A48", level: "advanced", title: "Monthly growth %", tags: ["WITH", "LAG()"],
      prompt: "For monthly completed revenue, return month, revenue (rounded 2), and growth percent vs previous month (rounded 1) as growth_pct. Earliest first.",
      starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status='completed' GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(100.0*(revenue - LAG(revenue) OVER (ORDER BY month))/LAG(revenue) OVER (ORDER BY month),1) AS growth_pct FROM m ORDER BY month;",
      tip: "Growth % = (current - prev) / prev * 100. The first month's growth is NULL (no prior).",
      useCase: "A month-over-month growth-rate column.",
      solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders WHERE status = 'completed' GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct FROM m ORDER BY month;",
      orderMatters: true
    },
    {
      id: "A49", level: "advanced", title: "Latest order cancelled", tags: ["WITH", "ROW_NUMBER()"],
      prompt: "Return customer_id of customers whose MOST RECENT order is 'cancelled' (latest by order_date, then id).",
      starter: "WITH r AS (SELECT customer_id, status, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn FROM orders) SELECT customer_id FROM r WHERE rn = 1 AND status = 'cancelled';",
      tip: "Find each customer's latest row (rn = 1), then filter on that row's status.",
      useCase: "Detecting customers who just churned via a cancellation.",
      solution: "WITH r AS (SELECT customer_id, status, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn FROM orders) SELECT customer_id FROM r WHERE rn = 1 AND status = 'cancelled';",
      orderMatters: false
    },
    {
      id: "A50", level: "advanced", title: "Label salary quartiles", tags: ["NTILE", "CASE"],
      prompt: "Return name, salary, and a quartile label 'Q1'..'Q4' (Q1 = highest) using NTILE(4) inside a CASE.",
      starter: "SELECT name, salary, CASE NTILE(4) OVER (ORDER BY salary DESC) WHEN 1 THEN 'Q1' WHEN 2 THEN 'Q2' WHEN 3 THEN 'Q3' ELSE 'Q4' END AS quartile FROM employees;",
      tip: "A window function can be the subject of a CASE to turn bucket numbers into labels.",
      useCase: "Human-readable pay-quartile tags for an HR report.",
      solution: "SELECT name, salary, CASE NTILE(4) OVER (ORDER BY salary DESC) WHEN 1 THEN 'Q1' WHEN 2 THEN 'Q2' WHEN 3 THEN 'Q3' ELSE 'Q4' END AS quartile FROM employees;",
      orderMatters: false
    },
    { id: "A51", level: "advanced", title: "Number a customer's orders", tags: ["ROW_NUMBER()", "PARTITION BY"], prompt: "For the first 100 orders by (customer_id, order_date, id), return customer_id, id, and the order's sequence number for that customer as seq.", starter: "SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS seq FROM orders ORDER BY customer_id, order_date, id LIMIT 100;", tip: "ROW_NUMBER restarts at 1 for each partition.", useCase: "Labelling 1st, 2nd, 3rd… order per customer.", solution: "SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS seq FROM orders ORDER BY customer_id, order_date, id LIMIT 100;", orderMatters: true },
    { id: "A52", level: "advanced", title: "Rank customers by spend", tags: ["WITH", "RANK()"], prompt: "Return customer_id, spend (rounded 2), and their RANK by spend descending as rnk.", starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend,2) AS spend, RANK() OVER (ORDER BY spend DESC) AS rnk FROM s;", tip: "RANK leaves gaps after ties.", useCase: "A full spend ranking of customers.", solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend, 2) AS spend, RANK() OVER (ORDER BY spend DESC) AS rnk FROM s;", orderMatters: false },
    { id: "A53", level: "advanced", title: "Dense rank by price", tags: ["DENSE_RANK()"], prompt: "Return name, price, and DENSE_RANK by price descending as drank.", starter: "SELECT name, price, DENSE_RANK() OVER (ORDER BY price DESC) AS drank FROM products;", tip: "DENSE_RANK never skips numbers after ties.", useCase: "Tied-price products share a rank, no gaps.", solution: "SELECT name, price, DENSE_RANK() OVER (ORDER BY price DESC) AS drank FROM products;", orderMatters: false },
    { id: "A54", level: "advanced", title: "Previous employee's salary", tags: ["LAG()"], prompt: "For the first 20 employees by id, return id, salary, and the previous employee's salary as prev_salary.", starter: "SELECT id, salary, LAG(salary) OVER (ORDER BY id) AS prev_salary FROM employees ORDER BY id LIMIT 20;", tip: "LAG looks back one row; the first row's LAG is NULL.", useCase: "Comparing each row to the one before.", solution: "SELECT id, salary, LAG(salary) OVER (ORDER BY id) AS prev_salary FROM employees ORDER BY id LIMIT 20;", orderMatters: true },
    { id: "A55", level: "advanced", title: "Next order date", tags: ["LEAD()", "PARTITION BY"], prompt: "For the first 100 rows by (customer_id, order_date, id), return customer_id, order_date, and the customer's next order_date as next_order.", starter: "SELECT customer_id, order_date, LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, id) AS next_order FROM orders ORDER BY customer_id, order_date, id LIMIT 100;", tip: "LEAD with PARTITION BY peeks at the next row within each customer.", useCase: "Predicting/measuring time to the next purchase.", solution: "SELECT customer_id, order_date, LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, id) AS next_order FROM orders ORDER BY customer_id, order_date, id LIMIT 100;", orderMatters: true },
    { id: "A56", level: "advanced", title: "Price terciles", tags: ["NTILE"], prompt: "Split products into 3 price bands (1 = most expensive). Return name, price, band.", starter: "SELECT name, price, NTILE(3) OVER (ORDER BY price DESC) AS band FROM products;", tip: "NTILE(3) makes three roughly equal buckets.", useCase: "High/medium/low price segmentation.", solution: "SELECT name, price, NTILE(3) OVER (ORDER BY price DESC) AS band FROM products;", orderMatters: false },
    { id: "A57", level: "advanced", title: "Running units sold", tags: ["SUM() OVER"], prompt: "For the first 40 line items by id, return id, quantity, and a running total of quantity as running_units.", starter: "SELECT id, quantity, SUM(quantity) OVER (ORDER BY id) AS running_units FROM order_items ORDER BY id LIMIT 40;", tip: "SUM OVER (ORDER BY id) accumulates as you go.", useCase: "A cumulative units-sold curve.", solution: "SELECT id, quantity, SUM(quantity) OVER (ORDER BY id) AS running_units FROM order_items ORDER BY id LIMIT 40;", orderMatters: true },
    { id: "A58", level: "advanced", title: "Category average alongside", tags: ["AVG() OVER", "PARTITION BY"], prompt: "Return name, category, price, and the category's average price (rounded 2) as cat_avg.", starter: "SELECT name, category, price, ROUND(AVG(price) OVER (PARTITION BY category),2) AS cat_avg FROM products;", tip: "Windowed AVG keeps every product row.", useCase: "Comparing each product to its category average.", solution: "SELECT name, category, price, ROUND(AVG(price) OVER (PARTITION BY category), 2) AS cat_avg FROM products;", orderMatters: false },
    { id: "A59", level: "advanced", title: "Category top price alongside", tags: ["MAX() OVER", "PARTITION BY"], prompt: "Return name, category, price, and the category's maximum price as cat_max.", starter: "SELECT name, category, price, MAX(price) OVER (PARTITION BY category) AS cat_max FROM products;", tip: "Windowed MAX annotates each row with its group's top.", useCase: "Show the priciest item in each item's category.", solution: "SELECT name, category, price, MAX(price) OVER (PARTITION BY category) AS cat_max FROM products;", orderMatters: false },
    { id: "A60", level: "advanced", title: "Category entry price alongside", tags: ["MIN() OVER", "PARTITION BY"], prompt: "Return name, category, price, and the category's minimum price as cat_min.", starter: "SELECT name, category, price, MIN(price) OVER (PARTITION BY category) AS cat_min FROM products;", tip: "Windowed MIN per partition.", useCase: "Display the 'from' price for each item's category.", solution: "SELECT name, category, price, MIN(price) OVER (PARTITION BY category) AS cat_min FROM products;", orderMatters: false },
    { id: "A61", level: "advanced", title: "Priciest in category (name)", tags: ["FIRST_VALUE", "OVER"], prompt: "Return name, category, price, and the name of the priciest product in the same category as top_product.", starter: "SELECT name, category, price, FIRST_VALUE(name) OVER (PARTITION BY category ORDER BY price DESC) AS top_product FROM products;", tip: "FIRST_VALUE reads from the first row of the ordered window.", useCase: "Tagging each product with its category leader.", solution: "SELECT name, category, price, FIRST_VALUE(name) OVER (PARTITION BY category ORDER BY price DESC) AS top_product FROM products;", orderMatters: false },
    { id: "A62", level: "advanced", title: "Cheapest in category (name)", tags: ["LAST_VALUE", "frame"], prompt: "Return name, category, price, and the name of the cheapest product in the same category as cheapest (use LAST_VALUE with a full frame).", starter: "SELECT name, category, price, LAST_VALUE(name) OVER (PARTITION BY category ORDER BY price DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS cheapest FROM products;", tip: "LAST_VALUE needs an explicit full frame, or it only sees up to the current row.", useCase: "Tagging each product with its category's cheapest.", solution: "SELECT name, category, price, LAST_VALUE(name) OVER (PARTITION BY category ORDER BY price DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS cheapest FROM products;", orderMatters: false },
    { id: "A63", level: "advanced", title: "Salary percentile rank", tags: ["PERCENT_RANK()"], prompt: "Return name, salary, and PERCENT_RANK by salary ascending (rounded 3) as pr.", starter: "SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary),3) AS pr FROM employees;", tip: "PERCENT_RANK is 0 for the lowest and 1 for the highest.", useCase: "Relative pay standing as a fraction.", solution: "SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary), 3) AS pr FROM employees;", orderMatters: false },
    { id: "A64", level: "advanced", title: "Price cumulative distribution", tags: ["CUME_DIST()"], prompt: "Return name, price, and CUME_DIST by price ascending (rounded 3) as cd.", starter: "SELECT name, price, ROUND(CUME_DIST() OVER (ORDER BY price),3) AS cd FROM products;", tip: "CUME_DIST = fraction of rows with a value ≤ this one.", useCase: "Percentile placement of each product price.", solution: "SELECT name, price, ROUND(CUME_DIST() OVER (ORDER BY price), 3) AS cd FROM products;", orderMatters: false },
    { id: "A65", level: "advanced", title: "Customer spend quartiles", tags: ["WITH", "NTILE"], prompt: "Bucket customers into 4 spend quartiles (1 = highest). Return customer_id, spend (rounded 2), q.", starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend,2) AS spend, NTILE(4) OVER (ORDER BY spend DESC) AS q FROM s;", tip: "Aggregate first, then NTILE over the spend.", useCase: "Quartile-based customer segmentation.", solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend, 2) AS spend, NTILE(4) OVER (ORDER BY spend DESC) AS q FROM s;", orderMatters: false },
    { id: "A66", level: "advanced", title: "Single top per category", tags: ["WITH", "ROW_NUMBER()"], prompt: "Return the most expensive product in each category: category, name, price.", starter: "WITH r AS (SELECT category, name, price, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, id) AS rn FROM products) SELECT category, name, price FROM r WHERE rn = 1;", tip: "rn = 1 after a descending order gives the top per group.", useCase: "The flagship item per category.", solution: "WITH r AS (SELECT category, name, price, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, id) AS rn FROM products) SELECT category, name, price FROM r WHERE rn = 1;", orderMatters: false },
    { id: "A67", level: "advanced", title: "Lowest paid per team", tags: ["WITH", "ROW_NUMBER()"], prompt: "Return the lowest-paid employee in each department: department_id, name, salary.", starter: "WITH r AS (SELECT department_id, name, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary ASC, id) AS rn FROM employees) SELECT department_id, name, salary FROM r WHERE rn = 1;", tip: "Order ascending and take rn = 1 for the minimum per group.", useCase: "Spotting each team's entry-level pay.", solution: "WITH r AS (SELECT department_id, name, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary ASC, id) AS rn FROM employees) SELECT department_id, name, salary FROM r WHERE rn = 1;", orderMatters: false },
    { id: "A68", level: "advanced", title: "Cumulative signups", tags: ["WITH", "SUM() OVER"], prompt: "Return signup year, that year's signups, and cumulative signups to date as cumulative. Earliest first.", starter: "WITH y AS (SELECT strftime('%Y', signup_date) AS year, COUNT(*) AS signups FROM customers GROUP BY year) SELECT year, signups, SUM(signups) OVER (ORDER BY year) AS cumulative FROM y ORDER BY year;", tip: "Running SUM over the yearly counts.", useCase: "Total customer base growth over time.", solution: "WITH y AS (SELECT strftime('%Y', signup_date) AS year, COUNT(*) AS signups FROM customers GROUP BY year) SELECT year, signups, SUM(signups) OVER (ORDER BY year) AS cumulative FROM y ORDER BY year;", orderMatters: true },
    { id: "A69", level: "advanced", title: "5-order moving average", tags: ["AVG() OVER", "ROWS BETWEEN"], prompt: "For the first 30 orders by id, return id, total, and the moving average over the current and 4 preceding orders (rounded 2) as ma5.", starter: "SELECT id, total, ROUND(AVG(total) OVER (ORDER BY id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW),2) AS ma5 FROM orders ORDER BY id LIMIT 30;", tip: "A 5-row frame smooths more than a 3-row frame.", useCase: "Trend smoothing of order values.", solution: "SELECT id, total, ROUND(AVG(total) OVER (ORDER BY id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW), 2) AS ma5 FROM orders ORDER BY id LIMIT 30;", orderMatters: true },
    { id: "A70", level: "advanced", title: "Running revenue within category", tags: ["SUM() OVER", "PARTITION BY"], prompt: "For each product (joined to its category) return category, name, revenue (rounded 2), and a running revenue total within the category ordered by revenue descending as cat_running. Limit 60.", starter: "WITH s AS (SELECT p.category, p.name, p.id, SUM(oi.quantity*oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue,2) AS revenue, ROUND(SUM(revenue) OVER (PARTITION BY category ORDER BY revenue DESC, id),2) AS cat_running FROM s LIMIT 60;", tip: "Aggregate to product level, then a partitioned running total.", useCase: "Cumulative revenue contribution within a category.", solution: "WITH s AS (SELECT p.category, p.name, p.id, SUM(oi.quantity * oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue, 2) AS revenue, ROUND(SUM(revenue) OVER (PARTITION BY category ORDER BY revenue DESC, id), 2) AS cat_running FROM s LIMIT 60;", orderMatters: false },
    { id: "A71", level: "advanced", title: "Numbers 1 to 20", tags: ["WITH RECURSIVE"], prompt: "Use a recursive CTE to return numbers 1 through 20 in a column n.", starter: "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM nums WHERE n < 20) SELECT n FROM nums;", tip: "Anchor (1) plus recursive step (n+1) until WHERE stops it.", useCase: "Generating a sequence with no source table.", solution: "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 20) SELECT n FROM nums;", orderMatters: true },
    { id: "A72", level: "advanced", title: "Running sum 1..10", tags: ["WITH RECURSIVE"], prompt: "Use a recursive CTE to return n and the running sum of 1..n for n from 1 to 10. Columns: n, running.", starter: "WITH RECURSIVE t(n, running) AS (SELECT 1, 1 UNION ALL SELECT n+1, running+n+1 FROM t WHERE n < 10) SELECT n, running FROM t;", tip: "Carry an accumulator column through the recursion.", useCase: "Demonstrating accumulation in recursion.", solution: "WITH RECURSIVE t(n, running) AS (SELECT 1, 1 UNION ALL SELECT n + 1, running + n + 1 FROM t WHERE n < 10) SELECT n, running FROM t;", orderMatters: true },
    { id: "A73", level: "advanced", title: "Order count beside each customer", tags: ["correlated subquery"], prompt: "Return id, name, and that customer's total number of orders as order_count, for the first 60 customers by id.", starter: "SELECT id, name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id) AS order_count FROM customers c ORDER BY id LIMIT 60;", tip: "A correlated subquery in SELECT computes per outer row.", useCase: "Annotating a customer list with their activity.", solution: "SELECT id, name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count FROM customers c ORDER BY id LIMIT 60;", orderMatters: true },
    { id: "A74", level: "advanced", title: "Biggest order beside each customer", tags: ["correlated subquery"], prompt: "Return id, name, and that customer's largest order total as biggest, for the first 60 customers by id (NULL if none).", starter: "SELECT id, name, (SELECT MAX(total) FROM orders o WHERE o.customer_id=c.id) AS biggest FROM customers c ORDER BY id LIMIT 60;", tip: "Correlated MAX per customer.", useCase: "Showing each customer's peak order.", solution: "SELECT id, name, (SELECT MAX(total) FROM orders o WHERE o.customer_id = c.id) AS biggest FROM customers c ORDER BY id LIMIT 60;", orderMatters: true },
    { id: "A75", level: "advanced", title: "Same-city colleague pairs", tags: ["self-join"], prompt: "Return pairs of employees in the same city as emp_a, emp_b with a.id < b.id, ordered by a.id then b.id. Limit 50.", starter: "SELECT a.name AS emp_a, b.name AS emp_b FROM employees a JOIN employees b ON a.city=b.city AND a.id<b.id ORDER BY a.id, b.id LIMIT 50;", tip: "a.id < b.id yields each unordered pair once.", useCase: "Suggesting in-office meetups by city.", solution: "SELECT a.name AS emp_a, b.name AS emp_b FROM employees a JOIN employees b ON a.city = b.city AND a.id < b.id ORDER BY a.id, b.id LIMIT 50;", orderMatters: true },
    { id: "A76", level: "advanced", title: "Same-country customer pairs", tags: ["self-join", "LIMIT"], prompt: "Return pairs of customers from the same country as cust_a, cust_b with a.id < b.id, ordered by a.id then b.id. Limit 30.", starter: "SELECT a.name AS cust_a, b.name AS cust_b FROM customers a JOIN customers b ON a.country=b.country AND a.id<b.id ORDER BY a.id, b.id LIMIT 30;", tip: "Self-join with an inequality to avoid duplicate/self pairs.", useCase: "Matching customers in the same market.", solution: "SELECT a.name AS cust_a, b.name AS cust_b FROM customers a JOIN customers b ON a.country = b.country AND a.id < b.id ORDER BY a.id, b.id LIMIT 30;", orderMatters: true },
    { id: "A77", level: "advanced", title: "Departments above company avg", tags: ["WITH", "subquery"], prompt: "Return department_id and average salary (rounded 2) for departments whose average salary exceeds the overall company average.", starter: "WITH d AS (SELECT department_id, AVG(salary) AS a FROM employees GROUP BY department_id) SELECT department_id, ROUND(a,2) AS avg_salary FROM d WHERE a > (SELECT AVG(salary) FROM employees);", tip: "Compare each department's average to the global average.", useCase: "Which teams pay above the company mean.", solution: "WITH d AS (SELECT department_id, AVG(salary) AS a FROM employees GROUP BY department_id) SELECT department_id, ROUND(a, 2) AS avg_salary FROM d WHERE a > (SELECT AVG(salary) FROM employees);", orderMatters: false },
    { id: "A78", level: "advanced", title: "Rank products within category", tags: ["WITH", "RANK()"], prompt: "Return category, name, revenue (rounded 2), and RANK within category by revenue as rnk, for ranks 1–3 only.", starter: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity*oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id, p.category, p.name), r AS (SELECT category, name, revenue, RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk FROM s) SELECT category, name, ROUND(revenue,2) AS revenue, rnk FROM r WHERE rnk <= 3;", tip: "Chain CTEs: aggregate, then rank, then filter.", useCase: "Top-3 products per category by revenue.", solution: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity * oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.category, p.name), r AS (SELECT category, name, revenue, RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk FROM s) SELECT category, name, ROUND(revenue, 2) AS revenue, rnk FROM r WHERE rnk <= 3;", orderMatters: false },
    { id: "A79", level: "advanced", title: "Price gap to next cheaper", tags: ["LAG()", "PARTITION BY"], prompt: "Within each category ordered by price descending, return category, name, price, and the difference to the previous (more expensive) product as gap_to_prev. Limit 60.", starter: "SELECT category, name, price, price - LAG(price) OVER (PARTITION BY category ORDER BY price DESC) AS gap_to_prev FROM products LIMIT 60;", tip: "LAG within a partition compares neighbours in the ordering.", useCase: "Analysing price spacing within a category.", solution: "SELECT category, name, price, price - LAG(price) OVER (PARTITION BY category ORDER BY price DESC) AS gap_to_prev FROM products LIMIT 60;", orderMatters: false },
    { id: "A80", level: "advanced", title: "Product share of category revenue", tags: ["WITH", "SUM() OVER"], prompt: "Return category, name, revenue (rounded 2), and the product's percent of its category revenue (rounded 1) as pct_of_cat. Limit 60.", starter: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity*oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue,2) AS revenue, ROUND(100.0*revenue/SUM(revenue) OVER (PARTITION BY category),1) AS pct_of_cat FROM s LIMIT 60;", tip: "Divide each product's revenue by a windowed category total.", useCase: "How concentrated category revenue is per product.", solution: "WITH s AS (SELECT p.category, p.name, SUM(oi.quantity * oi.unit_price) AS revenue FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.category, p.name) SELECT category, name, ROUND(revenue, 2) AS revenue, ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY category), 1) AS pct_of_cat FROM s LIMIT 60;", orderMatters: false },
    { id: "A81", level: "advanced", title: "Salary share within title", tags: ["SUM() OVER", "PARTITION BY"], prompt: "Return name, title, salary, and salary as a percent of the title's total salary (rounded 1) as pct_of_title.", starter: "SELECT name, title, salary, ROUND(100.0*salary/SUM(salary) OVER (PARTITION BY title),1) AS pct_of_title FROM employees;", tip: "Partition the windowed SUM by title.", useCase: "Pay concentration within each role.", solution: "SELECT name, title, salary, ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY title), 1) AS pct_of_title FROM employees;", orderMatters: false },
    { id: "A82", level: "advanced", title: "Rank months by revenue", tags: ["WITH", "RANK()"], prompt: "Return month (YYYY-MM), revenue (rounded 2), and the RANK of the month by revenue descending as rnk.", starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, RANK() OVER (ORDER BY revenue DESC) AS rnk FROM m;", tip: "Rank aggregated monthly rows.", useCase: "Identifying the best and worst months.", solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, RANK() OVER (ORDER BY revenue DESC) AS rnk FROM m;", orderMatters: false },
    { id: "A83", level: "advanced", title: "Top spend decile", tags: ["WITH", "NTILE"], prompt: "Using NTILE(10) on customer spend (1 = highest), return customer_id and spend (rounded 2) for customers in decile 1.", starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id), d AS (SELECT customer_id, spend, NTILE(10) OVER (ORDER BY spend DESC) AS dec FROM s) SELECT customer_id, ROUND(spend,2) AS spend FROM d WHERE dec = 1;", tip: "NTILE(10) makes deciles; filter dec = 1 for the top 10%.", useCase: "Your highest-value customer decile.", solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id), d AS (SELECT customer_id, spend, NTILE(10) OVER (ORDER BY spend DESC) AS dec FROM s) SELECT customer_id, ROUND(spend, 2) AS spend FROM d WHERE dec = 1;", orderMatters: false },
    { id: "A84", level: "advanced", title: "Customers acquired in 2024", tags: ["WITH", "ROW_NUMBER()"], prompt: "Return customer_id values whose FIRST order (earliest by order_date, id) was placed in 2024.", starter: "WITH r AS (SELECT customer_id, order_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id FROM r WHERE rn = 1 AND strftime('%Y', order_date) = '2024';", tip: "Find the first order per customer, then test its year.", useCase: "Cohort of customers acquired this year.", solution: "WITH r AS (SELECT customer_id, order_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id FROM r WHERE rn = 1 AND strftime('%Y', order_date) = '2024';", orderMatters: false },
    { id: "A85", level: "advanced", title: "Each customer's second order", tags: ["WITH", "ROW_NUMBER()"], prompt: "Return customer_id and the id of their second order (by order_date, id) as second_order_id.", starter: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id, id AS second_order_id FROM r WHERE rn = 2;", tip: "rn = 2 selects the second row per group.", useCase: "Measuring the second-purchase behaviour.", solution: "WITH r AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders) SELECT customer_id, id AS second_order_id FROM r WHERE rn = 2;", orderMatters: false },
    { id: "A86", level: "advanced", title: "Average gap between orders", tags: ["WITH", "LAG()", "julianday"], prompt: "For each customer, return customer_id and their average gap in days between consecutive orders (rounded 1) as avg_gap, for the top 15 by avg_gap. Break ties by customer_id.", starter: "WITH g AS (SELECT customer_id, julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS gap FROM orders) SELECT customer_id, ROUND(AVG(gap),1) AS avg_gap FROM g WHERE gap IS NOT NULL GROUP BY customer_id ORDER BY avg_gap DESC, customer_id LIMIT 15;", tip: "Compute per-row gaps with LAG, then average them per customer.", useCase: "Purchase cadence per customer.", solution: "WITH g AS (SELECT customer_id, julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS gap FROM orders) SELECT customer_id, ROUND(AVG(gap), 1) AS avg_gap FROM g WHERE gap IS NOT NULL GROUP BY customer_id ORDER BY avg_gap DESC, customer_id LIMIT 15;", orderMatters: true },
    { id: "A87", level: "advanced", title: "Units sold MoM", tags: ["WITH", "LAG()"], prompt: "Return month (YYYY-MM), units sold that month, and the previous month's units as prev_units. Earliest first.", starter: "WITH m AS (SELECT strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id=o.id GROUP BY month) SELECT month, units, LAG(units) OVER (ORDER BY month) AS prev_units FROM m ORDER BY month;", tip: "Join to line items, aggregate by month, then LAG.", useCase: "Tracking monthly unit-sales momentum.", solution: "WITH m AS (SELECT strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY month) SELECT month, units, LAG(units) OVER (ORDER BY month) AS prev_units FROM m ORDER BY month;", orderMatters: true },
    { id: "A88", level: "advanced", title: "Top product each month", tags: ["WITH", "ROW_NUMBER()"], prompt: "Return month (YYYY-MM), product_id, and units, for the single best-selling product (by units) in each month. Earliest month first, break ties by product_id.", starter: "WITH m AS (SELECT strftime('%Y-%m', o.order_date) AS month, oi.product_id, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id=o.id GROUP BY month, oi.product_id), r AS (SELECT month, product_id, units, ROW_NUMBER() OVER (PARTITION BY month ORDER BY units DESC, product_id) AS rn FROM m) SELECT month, product_id, units FROM r WHERE rn = 1 ORDER BY month;", tip: "Aggregate per month+product, rank within month, keep rn = 1.", useCase: "The hero product for each month.", solution: "WITH m AS (SELECT strftime('%Y-%m', o.order_date) AS month, oi.product_id, SUM(oi.quantity) AS units FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY month, oi.product_id), r AS (SELECT month, product_id, units, ROW_NUMBER() OVER (PARTITION BY month ORDER BY units DESC, product_id) AS rn FROM m) SELECT month, product_id, units FROM r WHERE rn = 1 ORDER BY month;", orderMatters: true },
    { id: "A89", level: "advanced", title: "Running revenue (all orders)", tags: ["WITH", "SUM() OVER"], prompt: "Return month (YYYY-MM), revenue (rounded 2), and cumulative revenue to date as cumulative. Earliest first.", starter: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue,2) AS revenue, ROUND(SUM(revenue) OVER (ORDER BY month),2) AS cumulative FROM m ORDER BY month;", tip: "Running SUM over all monthly revenue.", useCase: "Cumulative revenue across all statuses.", solution: "WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, ROUND(revenue, 2) AS revenue, ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS cumulative FROM m ORDER BY month;", orderMatters: true },
    { id: "A90", level: "advanced", title: "Rank departments by avg pay", tags: ["WITH", "RANK()"], prompt: "Return department_id, average salary (rounded 2), and RANK by average salary descending as rnk.", starter: "WITH d AS (SELECT department_id, AVG(salary) AS a FROM employees GROUP BY department_id) SELECT department_id, ROUND(a,2) AS avg_salary, RANK() OVER (ORDER BY a DESC) AS rnk FROM d;", tip: "Aggregate to department, then rank.", useCase: "Ranking teams by pay.", solution: "WITH d AS (SELECT department_id, AVG(salary) AS a FROM employees GROUP BY department_id) SELECT department_id, ROUND(a, 2) AS avg_salary, RANK() OVER (ORDER BY a DESC) AS rnk FROM d;", orderMatters: false },
    { id: "A91", level: "advanced", title: "Salary deciles", tags: ["NTILE"], prompt: "Return name, salary, and the salary decile (1 = highest) as dec using NTILE(10).", starter: "SELECT name, salary, NTILE(10) OVER (ORDER BY salary DESC) AS dec FROM employees;", tip: "NTILE(10) splits rows into ten buckets.", useCase: "Fine-grained pay banding.", solution: "SELECT name, salary, NTILE(10) OVER (ORDER BY salary DESC) AS dec FROM employees;", orderMatters: false },
    { id: "A92", level: "advanced", title: "Next salary difference", tags: ["LEAD()"], prompt: "For the first 20 employees by salary descending (then id), return name, salary, and salary minus the next row's salary as step_down.", starter: "SELECT name, salary, salary - LEAD(salary) OVER (ORDER BY salary DESC, id) AS step_down FROM employees ORDER BY salary DESC, id LIMIT 20;", tip: "LEAD fetches the following row's value to compute a step-down. (Avoid reserved words like 'drop' as aliases.)", useCase: "Seeing pay gaps between adjacent earners.", solution: "SELECT name, salary, salary - LEAD(salary) OVER (ORDER BY salary DESC, id) AS step_down FROM employees ORDER BY salary DESC, id LIMIT 20;", orderMatters: true },
    { id: "A93", level: "advanced", title: "First & last order date", tags: ["GROUP BY", "MIN", "MAX"], prompt: "Return customer_id, first order date (MIN) as first_order, and last order date (MAX) as last_order.", starter: "SELECT customer_id, MIN(order_date) AS first_order, MAX(order_date) AS last_order FROM orders GROUP BY customer_id;", tip: "MIN and MAX on dates give the span of activity.", useCase: "Customer activity window.", solution: "SELECT customer_id, MIN(order_date) AS first_order, MAX(order_date) AS last_order FROM orders GROUP BY customer_id;", orderMatters: false },
    { id: "A94", level: "advanced", title: "Rank customers by order count", tags: ["WITH", "RANK()"], prompt: "Return customer_id, order count, and RANK by order count descending as rnk.", starter: "WITH c AS (SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id) SELECT customer_id, orders, RANK() OVER (ORDER BY orders DESC) AS rnk FROM c;", tip: "Rank the aggregated order counts.", useCase: "Ranking customers by activity.", solution: "WITH c AS (SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id) SELECT customer_id, orders, RANK() OVER (ORDER BY orders DESC) AS rnk FROM c;", orderMatters: false },
    { id: "A95", level: "advanced", title: "Above team average flag", tags: ["AVG() OVER", "CASE"], prompt: "Return name, department_id, salary, and a flag 'above' or 'below' comparing salary to the department average as standing.", starter: "SELECT name, department_id, salary, CASE WHEN salary >= AVG(salary) OVER (PARTITION BY department_id) THEN 'above' ELSE 'below' END AS standing FROM employees;", tip: "Compare a row to a windowed average inside a CASE.", useCase: "Quick above/below-team-average labelling.", solution: "SELECT name, department_id, salary, CASE WHEN salary >= AVG(salary) OVER (PARTITION BY department_id) THEN 'above' ELSE 'below' END AS standing FROM employees;", orderMatters: false },
    { id: "A96", level: "advanced", title: "Month series for 2024", tags: ["WITH RECURSIVE"], prompt: "Use a recursive CTE to return the 12 months of 2024 as 'YYYY-MM' text in a column month (2024-01 … 2024-12).", starter: "WITH RECURSIVE m(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM m WHERE n < 12) SELECT '2024-' || substr('0' || n, -2) AS month FROM m;", tip: "Generate numbers, then format them into month strings.", useCase: "A complete month axis even where data is missing.", solution: "WITH RECURSIVE m(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM m WHERE n < 12) SELECT '2024-' || substr('0' || n, -2) AS month FROM m;", orderMatters: true },
    { id: "A97", level: "advanced", title: "Lowest earner name per team", tags: ["FIRST_VALUE", "OVER"], prompt: "Return name, department_id, salary, and the name of the lowest-paid colleague in the same department as bottom_earner.", starter: "SELECT name, department_id, salary, FIRST_VALUE(name) OVER (PARTITION BY department_id ORDER BY salary ASC) AS bottom_earner FROM employees;", tip: "Order ascending so FIRST_VALUE returns the minimum.", useCase: "Annotating each row with the team's lowest earner.", solution: "SELECT name, department_id, salary, FIRST_VALUE(name) OVER (PARTITION BY department_id ORDER BY salary ASC) AS bottom_earner FROM employees;", orderMatters: false },
    { id: "A98", level: "advanced", title: "Dense price ranking", tags: ["DENSE_RANK()", "PARTITION BY"], prompt: "Return category, name, price, and DENSE_RANK within category by price descending as drank.", starter: "SELECT category, name, price, DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drank FROM products;", tip: "Dense ranking restarts per category with no gaps.", useCase: "Tied prices share a rank within their category.", solution: "SELECT category, name, price, DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drank FROM products;", orderMatters: false },
    { id: "A99", level: "advanced", title: "Pareto of customer spend", tags: ["WITH", "SUM() OVER"], prompt: "Return customer_id, spend (rounded 2), and cumulative percent of total spend (rounded 1) as cum_pct, ordered by spend descending. Limit 30.", starter: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend,2) AS spend, ROUND(100.0*SUM(spend) OVER (ORDER BY spend DESC, customer_id)/SUM(spend) OVER (),1) AS cum_pct FROM s ORDER BY spend DESC, customer_id LIMIT 30;", tip: "Running SUM divided by grand total gives the Pareto curve.", useCase: "Do 20% of customers drive 80% of revenue?", solution: "WITH s AS (SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id) SELECT customer_id, ROUND(spend, 2) AS spend, ROUND(100.0 * SUM(spend) OVER (ORDER BY spend DESC, customer_id) / SUM(spend) OVER (), 1) AS cum_pct FROM s ORDER BY spend DESC, customer_id LIMIT 30;", orderMatters: true },
    { id: "A100", level: "advanced", title: "Tenure leaderboard", tags: ["ROW_NUMBER()", "OVER"], prompt: "Return a tenure rank (1 = earliest hire), name, and hire_date for the 15 longest-serving employees. Break ties by id.", starter: "SELECT ROW_NUMBER() OVER (ORDER BY hire_date ASC, id) AS tenure_rank, name, hire_date FROM employees ORDER BY tenure_rank LIMIT 15;", tip: "Order by hire_date ascending to rank veterans first.", useCase: "A tenure / length-of-service leaderboard.", solution: "SELECT ROW_NUMBER() OVER (ORDER BY hire_date ASC, id) AS tenure_rank, name, hire_date FROM employees ORDER BY tenure_rank LIMIT 15;", orderMatters: true }
  ];

  const levels = {
    beginner: { key: "beginner", name: "Beginner", emoji: "🌱", blurb: "SELECT, WHERE, ORDER BY, basic filters & counts.", questions: beginner },
    intermediate: { key: "intermediate", name: "Intermediate", emoji: "⚔️", blurb: "JOINs, GROUP BY, HAVING, subqueries, CASE.", questions: intermediate },
    advanced: { key: "advanced", name: "Advanced", emoji: "🐉", blurb: "Window functions, CTEs, correlated & self-joins.", questions: advanced }
  };

  function byId(id) {
    for (const k in levels) {
      const q = levels[k].questions.find((x) => x.id === id);
      if (q) return q;
    }
    return null;
  }

  SQLQuest.questions = { levels, byId, GLOSSARY };
})();
