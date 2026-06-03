/* SQL Quest — dataset definition & deterministic generator.
   Theme: a small e-commerce + HR company ("Nimbus Retail").
   Tables let us teach SELECT, JOIN, GROUP BY, subqueries, window functions, etc. */
window.SQLQuest = window.SQLQuest || {};

(function () {
  // Seeded PRNG so the same dataset size always generates the same data.
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const randInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const pad = (n, w) => String(n).padStart(w, "0");
  function dateStr(rng, startYear, endYear) {
    const y = randInt(rng, startYear, endYear);
    const m = randInt(rng, 1, 12);
    const d = randInt(rng, 1, 28);
    return `${y}-${pad(m, 2)}-${pad(d, 2)}`;
  }

  const SCHEMA = [
    { name: "departments", columns: ["id INTEGER PRIMARY KEY", "name TEXT", "location TEXT", "budget INTEGER"] },
    { name: "employees", columns: ["id INTEGER PRIMARY KEY", "name TEXT", "department_id INTEGER", "manager_id INTEGER", "title TEXT", "salary INTEGER", "hire_date TEXT", "city TEXT"] },
    { name: "customers", columns: ["id INTEGER PRIMARY KEY", "name TEXT", "email TEXT", "city TEXT", "country TEXT", "signup_date TEXT"] },
    { name: "products", columns: ["id INTEGER PRIMARY KEY", "name TEXT", "category TEXT", "price REAL", "stock INTEGER"] },
    { name: "orders", columns: ["id INTEGER PRIMARY KEY", "customer_id INTEGER", "employee_id INTEGER", "order_date TEXT", "status TEXT", "total REAL"] },
    { name: "order_items", columns: ["id INTEGER PRIMARY KEY", "order_id INTEGER", "product_id INTEGER", "quantity INTEGER", "unit_price REAL"] }
  ];

  // Friendly descriptions for the schema browser.
  const SCHEMA_DOC = {
    departments: "Company departments and their budgets.",
    employees: "Staff, who they report to (manager_id), salary, and department.",
    customers: "People who buy from the store.",
    products: "Catalog of items for sale, with price and stock.",
    orders: "An order placed by a customer, handled by an employee.",
    order_items: "Line items inside each order (which products, how many)."
  };

  const SIZES = {
    small: { departments: 6, employees: 25, customers: 60, products: 40, orders: 220 },
    big: { departments: 10, employees: 200, customers: 2500, products: 250, orders: 12000 },
    large: { departments: 14, employees: 1200, customers: 22000, products: 600, orders: 60000 }
  };

  const FIRST = ["Ava", "Liam", "Noah", "Mia", "Ethan", "Zoe", "Raj", "Priya", "Wei", "Mei", "Omar", "Sara", "Luca", "Nina", "Kofi", "Aisha", "Diego", "Elena", "Hiro", "Yuki", "Tom", "Grace", "Ivan", "Olga", "Sam", "Lena"];
  const LAST = ["Smith", "Patel", "Chen", "Kim", "Garcia", "Khan", "Singh", "Rossi", "Müller", "Tanaka", "Okafor", "Silva", "Novak", "Haddad", "Cohen", "Park", "Lopez", "Ivanov", "Costa", "Reddy"];
  const CITIES = ["London", "Mumbai", "Berlin", "Austin", "Tokyo", "Toronto", "Dubai", "Sydney", "Lagos", "São Paulo", "Paris", "Madrid"];
  const COUNTRIES = ["UK", "India", "Germany", "USA", "Japan", "Canada", "UAE", "Australia", "Nigeria", "Brazil", "France", "Spain"];
  const DEPTS = ["Sales", "Engineering", "Marketing", "Support", "Finance", "HR", "Logistics", "Product", "Legal", "Operations", "Data", "Design", "Research", "Procurement"];
  const TITLES = ["Associate", "Senior Associate", "Manager", "Lead", "Director", "Analyst", "Specialist", "Coordinator"];
  const CATEGORIES = ["Electronics", "Books", "Home", "Toys", "Clothing", "Sports", "Grocery", "Beauty"];
  const PRODUCT_WORDS = ["Pro", "Max", "Mini", "Ultra", "Lite", "Plus", "Air", "Edge", "Nova", "Prime"];
  const PRODUCT_NOUNS = ["Headphones", "Notebook", "Lamp", "Bottle", "Backpack", "Mouse", "Keyboard", "Chair", "Mug", "Charger", "Speaker", "Camera"];
  const STATUSES = ["completed", "completed", "completed", "pending", "cancelled", "refunded"];

  // Generates plain JS arrays of rows for the chosen size.
  function generate(size) {
    const cfg = SIZES[size] || SIZES.small;
    const rng = mulberry32(1337 + Object.keys(SIZES).indexOf(size));
    const data = { departments: [], employees: [], customers: [], products: [], orders: [], order_items: [] };

    for (let i = 1; i <= cfg.departments; i++) {
      data.departments.push([i, DEPTS[(i - 1) % DEPTS.length], pick(rng, CITIES), randInt(rng, 200000, 5000000)]);
    }
    for (let i = 1; i <= cfg.employees; i++) {
      const name = `${pick(rng, FIRST)} ${pick(rng, LAST)}`;
      const dept = randInt(rng, 1, cfg.departments);
      // first ~15% are managers (no manager); others report to a manager id within range.
      const isManager = i <= Math.max(1, Math.floor(cfg.employees * 0.15));
      const mgr = isManager ? null : randInt(rng, 1, Math.max(1, Math.floor(cfg.employees * 0.15)));
      data.employees.push([i, name, dept, mgr, isManager ? "Manager" : pick(rng, TITLES),
        randInt(rng, 38000, 180000), dateStr(rng, 2015, 2024), pick(rng, CITIES)]);
    }
    for (let i = 1; i <= cfg.customers; i++) {
      const ci = randInt(rng, 0, CITIES.length - 1);
      const fn = pick(rng, FIRST), ln = pick(rng, LAST);
      data.customers.push([i, `${fn} ${ln}`, `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@mail.com`,
        CITIES[ci], COUNTRIES[ci], dateStr(rng, 2018, 2024)]);
    }
    for (let i = 1; i <= cfg.products; i++) {
      data.products.push([i, `${pick(rng, PRODUCT_NOUNS)} ${pick(rng, PRODUCT_WORDS)}`, pick(rng, CATEGORIES),
        +(randInt(rng, 300, 80000) / 100).toFixed(2), randInt(rng, 0, 500)]);
    }
    let itemId = 1;
    for (let i = 1; i <= cfg.orders; i++) {
      const cust = randInt(rng, 1, cfg.customers);
      const emp = randInt(rng, 1, cfg.employees);
      const status = pick(rng, STATUSES);
      const nItems = randInt(rng, 1, 4);
      let total = 0;
      const items = [];
      for (let k = 0; k < nItems; k++) {
        const pid = randInt(rng, 1, cfg.products);
        const qty = randInt(rng, 1, 5);
        const price = data.products[pid - 1][3];
        total += qty * price;
        items.push([itemId++, i, pid, qty, price]);
      }
      data.orders.push([i, cust, emp, dateStr(rng, 2022, 2024), status, +total.toFixed(2)]);
      for (const it of items) data.order_items.push(it);
    }
    return data;
  }

  SQLQuest.data = { SCHEMA, SCHEMA_DOC, SIZES, generate };
})();
