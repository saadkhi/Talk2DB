"use client";
/**
 * /demo  — No-login interactive demo
 *
 * Shows all major Talk2DB tools running against the hardcoded e-commerce
 * demo dataset (customers · products · orders · employees).
 * Zero auth required. Calls /api/guest/* which has no session check.
 */
import React, { useState } from "react";
import Link from "next/link";
import { BarChart3, Braces, GitBranch, LockKeyhole, Search } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type Row = Record<string, unknown>;

// ─────────────────────────────────────────────────────────────────────────────
// Hardcoded demo dataset  (mirrors demoData.ts so page works without any API)
// ─────────────────────────────────────────────────────────────────────────────
const DEMO: Record<string, { columns: string[]; rows: Row[] }> = {
    customers: {
        columns: ["id","name","email","country","created_at","is_premium"],
        rows: [
            {id:1,  name:"Alice Martin",    email:"alice@example.com",  country:"USA",     created_at:"2024-01-05", is_premium:true},
            {id:2,  name:"Bob Chen",        email:"bob@example.com",    country:"Canada",  created_at:"2024-01-18", is_premium:false},
            {id:3,  name:"Clara Diaz",      email:"clara@example.com",  country:"Mexico",  created_at:"2024-02-03", is_premium:true},
            {id:4,  name:"David Kim",       email:"david@example.com",  country:"Korea",   created_at:"2024-02-14", is_premium:false},
            {id:5,  name:"Eva Rossi",       email:"eva@example.com",    country:"Italy",   created_at:"2024-03-01", is_premium:true},
            {id:6,  name:"Frank Müller",    email:"frank@example.com",  country:"Germany", created_at:"2024-03-20", is_premium:false},
            {id:7,  name:"Grace Li",        email:"grace@example.com",  country:"China",   created_at:"2024-04-07", is_premium:true},
            {id:8,  name:"Hiro Tanaka",     email:"hiro@example.com",   country:"Japan",   created_at:"2024-04-22", is_premium:false},
            {id:9,  name:"Isla Brown",      email:"isla@example.com",   country:"UK",      created_at:"2024-05-10", is_premium:true},
            {id:10, name:"James Osei",      email:"james@example.com",  country:"Ghana",   created_at:"2024-05-28", is_premium:false},
            {id:11, name:"Karen Patel",     email:"karen@example.com",  country:"India",   created_at:"2024-06-05", is_premium:true},
            {id:12, name:"Luis García",     email:"luis@example.com",   country:"Spain",   created_at:"2024-06-19", is_premium:false},
            {id:13, name:"Mia Johansson",   email:"mia@example.com",    country:"Sweden",  created_at:"2024-07-02", is_premium:true},
            {id:14, name:"Noah Williams",   email:"noah@example.com",   country:"USA",     created_at:"2024-07-15", is_premium:false},
            {id:15, name:"Olivia Tremblay", email:"olivia@example.com", country:"Canada",  created_at:"2024-08-01", is_premium:true},
        ],
    },
    products: {
        columns: ["id","name","category","price","stock"],
        rows: [
            {id:1,  name:"Wireless Headphones", category:"Electronics", price:89.99,  stock:142},
            {id:2,  name:"USB-C Hub",           category:"Electronics", price:34.50,  stock:310},
            {id:3,  name:"Mechanical Keyboard", category:"Electronics", price:124.00, stock:87},
            {id:4,  name:"Desk Lamp",           category:"Home Office", price:45.00,  stock:200},
            {id:5,  name:"Ergonomic Chair",     category:"Furniture",   price:349.99, stock:42},
            {id:6,  name:"Standing Desk",       category:"Furniture",   price:499.00, stock:28},
            {id:7,  name:"Notebook (A5)",       category:"Stationery",  price:7.99,   stock:500},
            {id:8,  name:"Premium Pen Set",     category:"Stationery",  price:19.50,  stock:280},
            {id:9,  name:"Webcam HD",           category:"Electronics", price:69.00,  stock:156},
            {id:10, name:"Monitor 27\"",        category:"Electronics", price:329.00, stock:63},
            {id:11, name:"Mouse Pad XL",        category:"Accessories", price:24.99,  stock:400},
            {id:12, name:"Cable Organizer",     category:"Accessories", price:12.50,  stock:600},
            {id:13, name:"Bookshelf",           category:"Furniture",   price:189.00, stock:55},
            {id:14, name:"Whiteboard",          category:"Home Office", price:75.00,  stock:110},
            {id:15, name:"Laptop Stand",        category:"Accessories", price:38.00,  stock:240},
        ],
    },
    employees: {
        columns: ["id","name","department","salary","hire_date"],
        rows: [
            {id:1,  name:"Sam Rivera",   department:"Engineering", salary:110000, hire_date:"2022-03-01"},
            {id:2,  name:"Lee Park",     department:"Engineering", salary:105000, hire_date:"2021-07-15"},
            {id:3,  name:"Maya Patel",   department:"Engineering", salary:98000,  hire_date:"2023-01-10"},
            {id:4,  name:"Alex Johnson", department:"Engineering", salary:92000,  hire_date:"2023-06-20"},
            {id:5,  name:"Jordan Smith", department:"Marketing",   salary:75000,  hire_date:"2022-09-05"},
            {id:6,  name:"Casey Brown",  department:"Marketing",   salary:70000,  hire_date:"2021-11-15"},
            {id:7,  name:"Morgan Davis", department:"HR",          salary:68000,  hire_date:"2022-02-28"},
            {id:8,  name:"Riley Wilson", department:"HR",          salary:63000,  hire_date:"2023-04-12"},
            {id:9,  name:"Taylor Moore", department:"Finance",     salary:88000,  hire_date:"2021-08-20"},
            {id:10, name:"Drew Garcia",  department:"Finance",     salary:82000,  hire_date:"2022-12-01"},
        ],
    },
    orders: {
        columns: ["id","customer_id","total","status","created_at"],
        rows: [
            {id:1,  customer_id:1,  total:249.99, status:"completed", created_at:"2024-01-15"},
            {id:2,  customer_id:3,  total:89.50,  status:"shipped",   created_at:"2024-01-22"},
            {id:3,  customer_id:5,  total:499.00, status:"completed", created_at:"2024-02-08"},
            {id:4,  customer_id:2,  total:34.50,  status:"pending",   created_at:"2024-02-14"},
            {id:5,  customer_id:7,  total:124.00, status:"completed", created_at:"2024-02-28"},
            {id:6,  customer_id:9,  total:45.00,  status:"shipped",   created_at:"2024-03-05"},
            {id:7,  customer_id:11, total:189.00, status:"cancelled", created_at:"2024-03-12"},
            {id:8,  customer_id:1,  total:349.99, status:"completed", created_at:"2024-03-20"},
            {id:9,  customer_id:4,  total:69.00,  status:"shipped",   created_at:"2024-04-02"},
            {id:10, customer_id:6,  total:38.00,  status:"completed", created_at:"2024-04-10"},
            {id:11, customer_id:8,  total:329.00, status:"completed", created_at:"2024-04-18"},
            {id:12, customer_id:13, total:24.99,  status:"pending",   created_at:"2024-04-25"},
            {id:13, customer_id:15, total:124.00, status:"completed", created_at:"2024-05-03"},
            {id:14, customer_id:2,  total:75.00,  status:"shipped",   created_at:"2024-05-11"},
            {id:15, customer_id:10, total:499.00, status:"completed", created_at:"2024-05-19"},
        ],
    },
};

// ─────────────────────────────────────────────────────────────────────────────
// Pre-built query presets
// ─────────────────────────────────────────────────────────────────────────────
const PRESETS = [
    {
        label: "All Customers",
        table: "customers",
        sql: "SELECT * FROM customers LIMIT 15",
        description: "Browse all 15 customers",
    },
    {
        label: "Products by Category",
        table: "products",
        sql: "SELECT category, COUNT(*) as products, ROUND(AVG(price),2) as avg_price, SUM(stock) as total_stock FROM products GROUP BY category ORDER BY avg_price DESC",
        description: "Category breakdown with average prices and stock totals",
    },
    {
        label: "Salary by Department",
        table: "employees",
        sql: "SELECT department, COUNT(*) as headcount, MAX(salary) as max_salary, ROUND(AVG(salary),0) as avg_salary FROM employees GROUP BY department ORDER BY avg_salary DESC",
        description: "Team breakdown with compensation stats",
    },
    {
        label: "Recent Orders",
        table: "orders",
        sql: "SELECT id, customer_id, total, status, created_at FROM orders ORDER BY created_at DESC",
        description: "Latest orders sorted by date",
    },
    {
        label: "Premium Customers",
        table: "customers",
        sql: "SELECT name, email, country FROM customers WHERE is_premium = true ORDER BY name",
        description: "Filter by premium tier",
    },
    {
        label: "Low Stock Alert",
        table: "products",
        sql: "SELECT name, category, price, stock FROM products WHERE stock < 100 ORDER BY stock ASC",
        description: "Products running low on inventory",
    },
    {
        label: "Order Status Summary",
        table: "orders",
        sql: "SELECT status, COUNT(*) as count, ROUND(SUM(total),2) as total_revenue FROM orders GROUP BY status ORDER BY count DESC",
        description: "Orders grouped by fulfillment status",
    },
    {
        label: "High Earners",
        table: "employees",
        sql: "SELECT name, department, salary FROM employees WHERE salary > 90000 ORDER BY salary DESC",
        description: "Employees with salary above $90k",
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Natural-language → SQL converter (no API needed, pattern-based)
// ─────────────────────────────────────────────────────────────────────────────
function naturalLanguageToSQL(input: string): string | null {
    const q = input.trim().toLowerCase();

    // If it already looks like pure SQL (starts with SELECT/WITH/DESCRIBE — NOT "show me")
    // "show me..." is natural language; "SELECT..." is SQL
    if (/^\s*(select|with|describe)\b/i.test(input)) return null;
    // Only treat "show" as SQL if it's directly followed by table-like syntax (e.g. SHOW TABLES)
    if (/^\s*show\s+(tables|databases|columns|create|index)/i.test(input)) return null;

    // Detect which table the user is asking about
    let table = "customers";
    if (/\b(product|item|stock|inventory|price|category)\b/i.test(q)) table = "products";
    else if (/\b(employee|staff|salary|department|hire|worker|engineer)\b/i.test(q)) table = "employees";
    else if (/\b(order|purchase|total|status|shipped|pending|completed|cancelled|revenue)\b/i.test(q)) table = "orders";
    // customers is the default — also matches "people", "those", "who", "person", "users"

    // ── Column selection hints ───────────────────────────────────────────────
    let selectCols = "*";
    if (/\bemail\b/i.test(q) && table === "customers") selectCols = "name, email, country";
    else if (/name only|only (?:the )?name/i.test(q)) selectCols = "name";
    else if (/salary/i.test(q)) selectCols = "name, department, salary";
    else if (/price/i.test(q) && table === "products") selectCols = "name, category, price, stock";

    // ── WHERE conditions ─────────────────────────────────────────────────────
    let where = "";

    // initial / starts with / first letter
    const initialMatch = q.match(/initial\s+(?:is\s+)?['"]?([a-z])['"]?/i) ||
                         q.match(/(?:name\s+)?starts?\s+with\s+['"]?([a-z])['"]?/i) ||
                         q.match(/(?:first|starting)\s+letter\s+(?:is\s+)?['"]?([a-z])['"]?/i) ||
                         q.match(/whose\s+initial\s+is\s+['"]?([a-z])['"]?/i);
    if (initialMatch) {
        const letter = initialMatch[1].toUpperCase();
        where = `WHERE name LIKE '${letter}%'`;
    }

    // contains / includes
    const containsMatch = q.match(/(?:name\s+)?contains?\s+['"]?(\w+)['"]?/i) ||
                          q.match(/(?:name\s+)?includes?\s+['"]?(\w+)['"]?/i);
    if (!where && containsMatch) {
        where = `WHERE name LIKE '%${containsMatch[1]}%'`;
    }

    // country matching — scan anywhere in the sentence for a country name
    const COUNTRIES: Record<string, string> = {
        "usa": "USA", "united states": "USA", "us": "USA", "america": "USA",
        "canada": "Canada", "canadian": "Canada",
        "uk": "UK", "united kingdom": "UK", "britain": "UK", "england": "UK",
        "germany": "Germany", "german": "Germany",
        "china": "China", "chinese": "China",
        "japan": "Japan", "japanese": "Japan",
        "india": "India", "indian": "India",
        "italy": "Italy", "italian": "Italy",
        "spain": "Spain", "spanish": "Spain",
        "france": "France", "french": "France",
        "brazil": "Brazil", "brazilian": "Brazil",
        "mexico": "Mexico", "mexican": "Mexico",
        "korea": "Korea", "korean": "Korea",
        "ghana": "Ghana", "ghanaian": "Ghana",
        "sweden": "Sweden", "swedish": "Sweden",
        "poland": "Poland", "polish": "Poland",
        "vietnam": "Vietnam", "vietnamese": "Vietnam",
    };

    if (!where && table === "customers") {
        // Try explicit "in/from/live in/based in X" pattern first
        const inMatch = q.match(/(?:live[sd]?\s+in|from|in|based\s+in|located\s+in|country\s+(?:is\s+)?)\s+['"]?([a-z\s]+?)['"]?(?:\s|$|,|\.|and|or|who|that)/i);
        if (inMatch) {
            const candidate = inMatch[1].trim().toLowerCase();
            // Try multi-word first, then single word
            const mapped = COUNTRIES[candidate] || COUNTRIES[candidate.split(/\s+/)[0]];
            if (mapped) where = `WHERE country = '${mapped}'`;
        }
        // Fallback: scan whole sentence for any country name
        if (!where) {
            for (const [key, val] of Object.entries(COUNTRIES)) {
                // Word boundary match
                if (new RegExp(`\\b${key}\\b`, "i").test(q)) {
                    where = `WHERE country = '${val}'`;
                    break;
                }
            }
        }
    }

    // premium customers
    if (!where && /\bpremium\b/i.test(q) && !/non.?premium|not premium/i.test(q) && table === "customers") {
        where = `WHERE is_premium = true`;
    }
    // non-premium / not premium / regular customers
    if (!where && (/non.?premium|not premium|\bregular\b/i.test(q)) && table === "customers") {
        where = `WHERE is_premium = false`;
    }

    // salary > / < / above / below
    const salaryAbove = q.match(/salary\s+(?:above|over|greater\s+than|more\s+than|>)\s+(\d+)/i);
    const salaryBelow = q.match(/salary\s+(?:below|under|less\s+than|<)\s+(\d+)/i);
    if (!where && salaryAbove) where = `WHERE salary > ${salaryAbove[1]}`;
    if (!where && salaryBelow) where = `WHERE salary < ${salaryBelow[1]}`;

    // price > / < 
    const priceAbove = q.match(/price\s+(?:above|over|greater\s+than|more\s+than|>)\s+(\d+)/i);
    const priceBelow = q.match(/price\s+(?:below|under|less\s+than|<)\s+(\d+)/i);
    if (!where && priceAbove) where = `WHERE price > ${priceAbove[1]}`;
    if (!where && priceBelow) where = `WHERE price < ${priceBelow[1]}`;

    // stock low / out of stock
    if (!where && /low stock|out of stock|running low/i.test(q) && table === "products") {
        where = `WHERE stock < 100`;
    }

    // order status
    const statusMatch = q.match(/(?:status\s+(?:is\s+)?['"]?)(completed|pending|shipped|cancelled)['"]?/i) ||
                        q.match(/\b(completed|pending|shipped|cancelled)\s+orders?\b/i);
    if (!where && statusMatch && table === "orders") {
        where = `WHERE status = '${statusMatch[1].toLowerCase()}'`;
    }

    // department
    const deptMatch = q.match(/(?:in|from|department\s+(?:is\s+)?['"]?)(engineering|marketing|hr|finance)['"]?/i);
    if (!where && deptMatch && table === "employees") {
        const dept = deptMatch[1].charAt(0).toUpperCase() + deptMatch[1].slice(1);
        where = `WHERE department = '${dept}'`;
    }

    // ── Aggregation hints ────────────────────────────────────────────────────
    let groupBy = "";
    let aggSelect = selectCols;

    if (/by country/i.test(q) && table === "customers") {
        aggSelect = "country, COUNT(*) as customer_count";
        groupBy = "GROUP BY country";
        where = "";
    } else if (/by category/i.test(q) && table === "products") {
        aggSelect = "category, COUNT(*) as products, ROUND(AVG(price),2) as avg_price";
        groupBy = "GROUP BY category";
        where = "";
    } else if (/by department/i.test(q) && table === "employees") {
        aggSelect = "department, COUNT(*) as headcount, ROUND(AVG(salary),0) as avg_salary";
        groupBy = "GROUP BY department";
        where = "";
    } else if (/by status/i.test(q) && table === "orders") {
        aggSelect = "status, COUNT(*) as count, ROUND(SUM(total),2) as total_revenue";
        groupBy = "GROUP BY status";
        where = "";
    }

    // ── count / how many ─────────────────────────────────────────────────────
    if (/how many|count of|total number/i.test(q) && !groupBy) {
        aggSelect = "COUNT(*) as total_count";
    }

    // ── ORDER BY hints ───────────────────────────────────────────────────────
    let orderBy = "";
    if (/highest|most expensive|top|best/i.test(q)) {
        if (table === "products") orderBy = "ORDER BY price DESC";
        else if (table === "employees") orderBy = "ORDER BY salary DESC";
        else if (table === "orders") orderBy = "ORDER BY total DESC";
    }
    if (/lowest|cheapest|least|bottom/i.test(q)) {
        if (table === "products") orderBy = "ORDER BY price ASC";
        else if (table === "employees") orderBy = "ORDER BY salary ASC";
    }
    if (/latest|recent|newest/i.test(q)) orderBy = "ORDER BY created_at DESC";
    if (/oldest|first/i.test(q)) orderBy = "ORDER BY created_at ASC";
    if (/alphabetical|a.?z/i.test(q)) orderBy = "ORDER BY name ASC";

    // LIMIT hints
    let limit = "";
    const topN = q.match(/top\s+(\d+)|first\s+(\d+)|limit\s+(\d+)/i);
    if (topN) limit = `LIMIT ${topN[1] || topN[2] || topN[3]}`;

    const parts = [
        `SELECT ${groupBy ? aggSelect : (aggSelect !== "*" ? aggSelect : "*")}`,
        `FROM ${table}`,
        where,
        groupBy,
        orderBy,
        limit,
    ].filter(Boolean);

    return parts.join("\n");
}

// ─────────────────────────────────────────────────────────────────────────────
// Local SQL executor — supports SELECT, WHERE (=,!=,>,<,>=,<=,LIKE), GROUP BY,
// ORDER BY, LIMIT against the hardcoded DEMO dataset
// ─────────────────────────────────────────────────────────────────────────────
function runLocalQuery(sql: string): { columns: string[]; rows: Row[]; error?: string } {
    try {
        const s = sql.trim().toLowerCase();

        // Determine which table to use
        let tableKey = "customers";
        for (const key of Object.keys(DEMO)) {
            if (s.includes(`from ${key}`) || new RegExp(`\\b${key}\\b`).test(s)) {
                tableKey = key; break;
            }
        }
        const source = DEMO[tableKey];
        let rows = [...source.rows];

        // ── WHERE ─────────────────────────────────────────────────────────────
        const whereMatch = s.match(/where\s+(.+?)(?:\s+group\s+by|\s+order\s+by|\s+limit|$)/);
        if (whereMatch) {
            const cond = whereMatch[1].trim();

            const likeMatch  = cond.match(/(\w+)\s+i?like\s+['"]([^'"]+)['"]/i);
            const eqBool     = cond.match(/(\w+)\s*=\s*(true|false)/i);
            const eqStr      = cond.match(/(\w+)\s*=\s*'([^']+)'/i);
            const eqNum      = cond.match(/(\w+)\s*=\s*(\d+(?:\.\d+)?)/);
            const neq        = cond.match(/(\w+)\s*(?:!=|<>)\s*'([^']+)'/i);
            const gte        = cond.match(/(\w+)\s*>=\s*(\d+(?:\.\d+)?)/);
            const lte        = cond.match(/(\w+)\s*<=\s*(\d+(?:\.\d+)?)/);
            const gt         = cond.match(/(\w+)\s*>\s*(\d+(?:\.\d+)?)/);
            const lt         = cond.match(/(\w+)\s*<\s*(\d+(?:\.\d+)?)/);

            if (likeMatch) {
                const [, col, pattern] = likeMatch;
                const re = new RegExp("^" + pattern.replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
                rows = rows.filter(r => re.test(String(r[col] ?? "")));
            } else if (eqBool) {
                const [, col, val] = eqBool;
                rows = rows.filter(r => String(r[col]).toLowerCase() === val.toLowerCase());
            } else if (eqStr) {
                const [, col, val] = eqStr;
                rows = rows.filter(r => String(r[col]).toLowerCase() === val.toLowerCase());
            } else if (eqNum) {
                const [, col, val] = eqNum;
                rows = rows.filter(r => Number(r[col]) === Number(val));
            } else if (neq) {
                const [, col, val] = neq;
                rows = rows.filter(r => String(r[col]).toLowerCase() !== val.toLowerCase());
            } else if (gte) {
                const [, col, val] = gte;
                rows = rows.filter(r => Number(r[col]) >= Number(val));
            } else if (lte) {
                const [, col, val] = lte;
                rows = rows.filter(r => Number(r[col]) <= Number(val));
            } else if (gt) {
                const [, col, val] = gt;
                rows = rows.filter(r => Number(r[col]) > Number(val));
            } else if (lt) {
                const [, col, val] = lt;
                rows = rows.filter(r => Number(r[col]) < Number(val));
            }
        }

        // GROUP BY aggregation
        const groupMatch = s.match(/group\s+by\s+(\w+)/);
        if (groupMatch) {
            const groupCol = groupMatch[1];
            const groups = new Map<unknown, Row[]>();
            for (const row of rows) {
                const key = row[groupCol];
                if (!groups.has(key)) groups.set(key, []);
                groups.get(key)!.push(row);
            }

            rows = Array.from(groups.entries()).map(([gVal, gRows]) => {
                const out: Row = { [groupCol]: gVal };

                // Extract SELECT expressions
                const selectPart = sql.replace(/\n/g, " ").match(/select\s+(.+?)\s+from/i)?.[1] ?? "*";
                const exprs = selectPart.split(",").map(e => e.trim());

                for (const expr of exprs) {
                    const countMatch = expr.match(/count\(\s*\*?\s*\)(?:\s+as\s+(\w+))?/i);
                    const sumMatch   = expr.match(/sum\((\w+)\)(?:\s+as\s+(\w+))?/i);
                    const avgMatch   = expr.match(/(?:round\()?avg\((\w+)\)(?:,\s*\d+\))?\s*(?:as\s+(\w+))?/i);
                    const maxMatch   = expr.match(/max\((\w+)\)(?:\s+as\s+(\w+))?/i);
                    const minMatch   = expr.match(/min\((\w+)\)(?:\s+as\s+(\w+))?/i);

                    if (countMatch) out[countMatch[1] ?? "count"] = gRows.length;
                    else if (sumMatch) {
                        const col = sumMatch[1]; const alias = sumMatch[2] ?? `sum_${col}`;
                        out[alias] = gRows.reduce((a, r) => a + (Number(r[col]) || 0), 0);
                    } else if (avgMatch) {
                        const col = avgMatch[1]; const alias = avgMatch[2] ?? `avg_${col}`;
                        const avg = gRows.reduce((a, r) => a + (Number(r[col]) || 0), 0) / gRows.length;
                        out[alias] = Math.round(avg);
                    } else if (maxMatch) {
                        const col = maxMatch[1]; const alias = maxMatch[2] ?? `max_${col}`;
                        out[alias] = Math.max(...gRows.map(r => Number(r[col])));
                    } else if (minMatch) {
                        const col = minMatch[1]; const alias = minMatch[2] ?? `min_${col}`;
                        out[alias] = Math.min(...gRows.map(r => Number(r[col])));
                    }
                }
                return out;
            });
        }

        // ORDER BY
        const orderMatch = s.match(/order\s+by\s+(\w+)(?:\s+(asc|desc))?/);
        if (orderMatch) {
            const col = orderMatch[1]; const dir = orderMatch[2] === "desc" ? -1 : 1;
            rows.sort((a, b) => {
                const av = a[col]; const bv = b[col];
                if (av === undefined || bv === undefined) return 0;
                if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
                return String(av).localeCompare(String(bv)) * dir;
            });
        }

        // LIMIT
        const limitMatch = s.match(/limit\s+(\d+)/);
        if (limitMatch) rows = rows.slice(0, parseInt(limitMatch[1]));

        // SELECT columns
        const selectPart = sql.replace(/\n/g," ").match(/SELECT\s+(.+?)\s+FROM/i)?.[1];
        let columns = source.columns;

        if (selectPart && selectPart.trim() !== "*") {
            // For grouped results, derive columns from result keys
            if (groupMatch) {
                columns = rows.length > 0 ? Object.keys(rows[0]) : [];
            } else {
                const rawCols = selectPart.split(",").map(c => {
                    const alias = c.match(/(?:as\s+)?(\w+)\s*$/i)?.[1] ?? c.trim().split(/\s+/).pop() ?? c.trim();
                    return alias.replace(/["'`]/g, "");
                });
                columns = rawCols.filter(c => c.length > 0);
                // Filter rows to only selected columns
                rows = rows.map(r => {
                    const out: Row = {};
                    rawCols.forEach(col => { if (r[col] !== undefined) out[col] = r[col]; });
                    if (Object.keys(out).length === 0) return r;
                    return out;
                });
            }
        }

        if (rows.length > 0) columns = Object.keys(rows[0]);

        return { columns, rows };
    } catch (e: unknown) {
        return { columns: [], rows: [], error: e instanceof Error ? e.message : String(e) };
    }
}

// Simple bar chart using plain divs
function BarChart({ rows, labelCol, valueCol, color = "#dafa9c" }: {
    rows: Row[]; labelCol: string; valueCol: string; color?: string;
}) {
    const max = Math.max(...rows.map(r => Number(r[valueCol]) || 0));
    if (max === 0) return null;
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {rows.slice(0, 8).map((row, i) => {
                const val = Number(row[valueCol]) || 0;
                const pct = Math.round((val / max) * 100);
                return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "11px", color: "#b9beb4", width: "110px", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {String(row[labelCol])}
                        </span>
                        <div style={{ flex: 1, height: "22px", background: "rgba(255,255,255,0.04)", borderRadius: "4px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "4px", transition: "width 0.5s ease", display: "flex", alignItems: "center", paddingLeft: "8px" }}>
                                <span style={{ fontSize: "10px", fontWeight: 700, color: "#fff", whiteSpace: "nowrap" }}>{val.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ── DataTable component ───────────────────────────────────────────────────────
function DataTable({ columns, rows }: { columns: string[]; rows: Row[] }) {
    const visibleCols = columns.slice(0, 8);
    return (
        <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.07)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                    <tr style={{ background: "rgba(255,255,255,0.04)" }}>
                        {visibleCols.map(c => (
                            <th key={c} style={{ padding: "9px 14px", textAlign: "left", color: "#c1dc8d", fontWeight: 700, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap" }}>{c}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                            {visibleCols.map(c => (
                                <td key={c} style={{ padding: "9px 14px", color: "#e5e7df", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {row[c] === true ? <span style={{ color: "#dafa9c", fontWeight: 700 }}>✓ Yes</span>
                                        : row[c] === false ? <span style={{ color: "#8f8f8f" }}>No</span>
                                        : String(row[c] ?? "—")}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ── Query Studio tab ──────────────────────────────────────────────────────────
function QueryTab() {
    const [sql, setSql] = useState(PRESETS[0].sql);
    const [result, setResult] = useState<{ columns: string[]; rows: Row[] } | null>(() => runLocalQuery(PRESETS[0].sql));
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [aiPrompt, setAiPrompt] = useState("");
    const [generating, setGenerating] = useState(false);
    const [activePreset, setActivePreset] = useState(0);
    const [nlFeedback, setNlFeedback] = useState<string | null>(null);

    const runQuery = (q: string) => {
        setLoading(true); setError(null); setNlFeedback(null);
        setTimeout(() => {
            const r = runLocalQuery(q);
            if (r.error) setError(r.error);
            else setResult(r);
            setLoading(false);
        }, 200);
    };

    const handlePreset = (i: number) => {
        setActivePreset(i);
        setSql(PRESETS[i].sql);
        setAiPrompt("");
        setNlFeedback(null);
        runQuery(PRESETS[i].sql);
    };

    const handleNaturalLanguage = () => {
        if (!aiPrompt.trim()) return;
        setGenerating(true); setNlFeedback(null); setError(null);

        // Try NL → SQL conversion first
        const generated = naturalLanguageToSQL(aiPrompt);

        setTimeout(() => {
            if (generated) {
                // Successfully converted to SQL
                setSql(generated);
                runQuery(generated);
                // runQuery clears stale feedback; set the new confirmation after it.
                setNlFeedback(`Converted to SQL: "${aiPrompt}"`);
            } else {
                // Input was already SQL-like — run it directly
                setSql(aiPrompt);
                runQuery(aiPrompt);
            }
            setGenerating(false);
        }, 300);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* AI prompt bar */}
            <div style={{ background: "#151715", border: "1px solid rgba(218,250,156,0.25)", borderRadius: "14px", padding: "18px 20px" }}>
                <p style={{ fontSize: "11px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 10px" }}>Ask in plain English or write SQL directly</p>
                <div style={{ display: "flex", gap: "8px" }}>
                    <input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)}
                        placeholder="e.g. customers whose name starts with J  OR  SELECT * FROM products WHERE price > 100"
                        onKeyDown={e => e.key === "Enter" && !generating && handleNaturalLanguage()}
                        style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "9px", color: "#fff", padding: "10px 14px", fontSize: "13px", fontFamily: "inherit", outline: "none" }}
                        onFocus={e => (e.currentTarget.style.borderColor = "#dafa9c")}
                        onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")} />
                    <button onClick={handleNaturalLanguage} disabled={generating || !aiPrompt.trim()}
                        style={{ padding: "10px 20px", borderRadius: "999px", fontSize: "13px", fontWeight: 600, background: generating ? "rgba(218,250,156,0.4)" : "#dafa9c", border: "none", color: "#0f0f0f", cursor: generating ? "not-allowed" : "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "7px" }}>
                        {generating && <div style={{ width: "12px", height: "12px", border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />}
                        {generating ? "Running…" : "Run"}
                    </button>
                </div>
            </div>

            {/* NL → SQL feedback */}
            {nlFeedback && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", background: "rgba(218,250,156,0.06)", border: "1px solid rgba(218,250,156,0.2)", borderRadius: "9px", fontSize: "11px", color: "#c1d2ab" }}>
                    <svg width="13" height="13" fill="none" stroke="#dafa9c" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
                    <span>✓ Natural language converted to SQL and executed</span>
                    <button onClick={() => setNlFeedback(null)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#8f8f8f", cursor: "pointer", fontSize: "13px" }}>×</button>
                </div>
            )}

            {/* Preset chips */}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {PRESETS.map((p, i) => (
                    <button key={i} onClick={() => handlePreset(i)}
                        style={{ padding: "5px 14px", borderRadius: "20px", fontSize: "11px", fontWeight: 600, cursor: "pointer", border: "1px solid", borderColor: activePreset === i ? "rgba(218,250,156,0.5)" : "rgba(255,255,255,0.08)", background: activePreset === i ? "rgba(218,250,156,0.15)" : "rgba(255,255,255,0.03)", color: activePreset === i ? "#c1d2ab" : "#b9beb4", transition: "all 0.15s" }}>
                        {p.label}
                    </button>
                ))}
            </div>

            {/* SQL editor */}
            <div style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "#dafa9c", textTransform: "uppercase", letterSpacing: "0.08em" }}>SQL</span>
                    <button onClick={() => runQuery(sql)} style={{ padding: "4px 14px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, background: "rgba(218,250,156,0.15)", border: "1px solid rgba(218,250,156,0.3)", color: "#c1dc8d", cursor: "pointer" }}>
                        Run Query ▶
                    </button>
                </div>
                <textarea value={sql} onChange={e => setSql(e.target.value)}
                    style={{ width: "100%", minHeight: "100px", background: "transparent", border: "none", color: "#8f968b", padding: "14px 16px", fontSize: "12px", fontFamily: "monospace", lineHeight: 1.7, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
            </div>

            {/* Results */}
            {error && <div style={{ background: "rgba(237,158,152,0.08)", border: "1px solid rgba(237,158,152,0.2)", borderRadius: "10px", padding: "12px 16px", fontSize: "12px", color: "#ed9e98" }}>⚠ {error}</div>}
            {loading && <div style={{ display: "flex", gap: "10px", alignItems: "center", color: "#8f8f8f", fontSize: "13px", padding: "16px 0" }}><div style={{ width: "16px", height: "16px", border: "2px solid rgba(218,250,156,0.2)", borderTop: "2px solid #dafa9c", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Running query…</div>}
            {result && !loading && (
                <div style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", overflow: "hidden" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                        <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#a8d5b9" }} />
                        <span style={{ fontSize: "10px", fontWeight: 700, color: "#a8d5b9", textTransform: "uppercase", letterSpacing: "0.08em" }}>Results — {result.rows.length} rows</span>
                    </div>
                    <div style={{ padding: "12px 16px" }}><DataTable columns={result.columns} rows={result.rows} /></div>
                </div>
            )}
        </div>
    );
}

// ── Schema Explorer tab ───────────────────────────────────────────────────────
function SchemaTab() {
    const [selected, setSelected] = useState("customers");
    const table = DEMO[selected];
    return (
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            {/* Table list */}
            <div style={{ minWidth: "160px", display: "flex", flexDirection: "column", gap: "4px" }}>
                <p style={{ fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 8px" }}>Tables</p>
                {Object.keys(DEMO).map(t => (
                    <button key={t} onClick={() => setSelected(t)} style={{ padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: "pointer", textAlign: "left", border: "1px solid", borderColor: selected === t ? "rgba(218,250,156,0.4)" : "rgba(255,255,255,0.06)", background: selected === t ? "rgba(218,250,156,0.12)" : "rgba(255,255,255,0.02)", color: selected === t ? "#c1d2ab" : "#b9beb4", transition: "all 0.15s", display: "flex", alignItems: "center", gap: "8px" }}>
                        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ opacity: 0.6 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                        </svg>
                        {t}
                        <span style={{ marginLeft: "auto", fontSize: "10px", color: "#70766d", background: "rgba(255,255,255,0.05)", borderRadius: "20px", padding: "1px 7px" }}>{DEMO[t].rows.length}</span>
                    </button>
                ))}
            </div>
            {/* Column details */}
            <div style={{ flex: 1, minWidth: "300px", background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontFamily: "monospace", fontSize: "14px", fontWeight: 700, color: "#c1d2ab" }}>{selected}</span>
                    <span style={{ fontSize: "11px", color: "#8f8f8f", marginLeft: "10px" }}>{table.rows.length} rows · {table.columns.length} columns</span>
                </div>
                <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {table.columns.map((col, i) => {
                        const sampleRow = table.rows[0];
                        const val = sampleRow?.[col];
                        const type = typeof val === "number" ? "integer/numeric" : typeof val === "boolean" ? "boolean" : "varchar";
                        const isPK = col === "id";
                        return (
                            <div key={col} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "8px", background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
                                <span style={{ fontFamily: "monospace", fontSize: "12px", fontWeight: 700, color: isPK ? "#e6bd76" : "#e5e7df", minWidth: "120px" }}>{col}{isPK ? " (PK)" : ""}</span>
                                <span style={{ fontSize: "10px", fontWeight: 600, color: "#c6e2d4", background: "rgba(198,226,212,0.08)", border: "1px solid rgba(198,226,212,0.15)", borderRadius: "20px", padding: "1px 8px" }}>{type}</span>
                                <span style={{ fontSize: "11px", color: "#70766d", marginLeft: "auto", fontFamily: "monospace" }}>{String(val ?? "null").slice(0, 20)}</span>
                            </div>
                        );
                    })}
                </div>
                {/* Sample preview */}
                <div style={{ padding: "0 16px 16px" }}>
                    <p style={{ fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em", margin: "8px 0" }}>Sample Data (first 5 rows)</p>
                    <DataTable columns={table.columns} rows={table.rows.slice(0, 5)} />
                </div>
            </div>
        </div>
    );
}

// ── Data Profiler tab ─────────────────────────────────────────────────────────
function ProfilerTab() {
    const [selected, setSelected] = useState("products");
    const table = DEMO[selected];

    const stats = table.columns.map(col => {
        const vals = table.rows.map(r => r[col]);
        const nonNull = vals.filter(v => v !== null && v !== undefined && v !== "");
        const nullCount = vals.length - nonNull.length;
        const distinct = new Set(nonNull.map(String)).size;
        const nums = nonNull.map(Number).filter(n => !isNaN(n));
        const isNum = nums.length === nonNull.length && nonNull.length > 0;
        return {
            col, nullCount,
            nullPct: vals.length > 0 ? Math.round((nullCount / vals.length) * 100) : 0,
            distinct,
            type: isNum ? "number" : typeof vals[0] === "boolean" ? "boolean" : "text",
            min: isNum ? Math.min(...nums) : null,
            max: isNum ? Math.max(...nums) : null,
            avg: isNum ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null,
            samples: Array.from(new Set(nonNull.map(String))).slice(0, 3),
        };
    });

    const TYPE_CLR: Record<string, string> = { number: "#dafa9c", boolean: "#e6bd76", text: "#b8cf9b" };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {Object.keys(DEMO).map(t => (
                    <button key={t} onClick={() => setSelected(t)} style={{ padding: "6px 16px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, cursor: "pointer", border: "1px solid", borderColor: selected === t ? "rgba(218,250,156,0.5)" : "rgba(255,255,255,0.08)", background: selected === t ? "rgba(218,250,156,0.15)" : "rgba(255,255,255,0.03)", color: selected === t ? "#c1d2ab" : "#b9beb4", transition: "all 0.15s" }}>
                        {t}
                    </button>
                ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: "10px" }}>
                {[
                    { label: "Rows",     val: table.rows.length,   color: "#dafa9c" },
                    { label: "Columns",  val: table.columns.length, color: "#b8cf9b" },
                    { label: "Nulls",    val: stats.filter(s => s.nullCount > 0).length, color: "#ed9e98" },
                    { label: "Num Cols", val: stats.filter(s => s.type === "number").length, color: "#dafa9c" },
                ].map(item => (
                    <div key={item.label} style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "14px 16px" }}>
                        <p style={{ fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>{item.label}</p>
                        <p style={{ fontSize: "22px", fontWeight: 800, color: item.color, margin: 0 }}>{item.val}</p>
                    </div>
                ))}
            </div>

            <div style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em" }}>Column Analysis — {selected}</span>
                </div>
                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                        <thead>
                            <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                                {["Column","Type","Nulls %","Distinct","Range / Samples","Quality"].map(h => (
                                    <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {stats.map(s => (
                                <tr key={s.col} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontWeight: 700, color: "#e5e7df" }}>{s.col}</td>
                                    <td style={{ padding: "9px 14px" }}>
                                        <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "20px", background: `${TYPE_CLR[s.type] ?? "#8f8f8f"}18`, color: TYPE_CLR[s.type] ?? "#8f8f8f", border: `1px solid ${TYPE_CLR[s.type] ?? "#8f8f8f"}30` }}>{s.type}</span>
                                    </td>
                                    <td style={{ padding: "9px 14px" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                            <span style={{ fontWeight: 700, color: s.nullPct > 30 ? "#ed9e98" : "#e5e7df" }}>{s.nullPct}%</span>
                                            <div style={{ width: "50px", height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px" }}>
                                                <div style={{ height: "100%", width: `${s.nullPct}%`, background: s.nullPct > 30 ? "#ed9e98" : "#a8d5b9", borderRadius: "2px" }} />
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: "9px 14px", color: "#b9beb4", fontFamily: "monospace" }}>{s.distinct}</td>
                                    <td style={{ padding: "9px 14px", fontSize: "11px", color: "#8f8f8f" }}>
                                        {s.min !== null ? <span style={{ color: "#b8cf9b", fontFamily: "monospace" }}>{s.min.toLocaleString()} – {s.max?.toLocaleString()} (avg {s.avg?.toLocaleString()})</span> : s.samples.join(", ")}
                                    </td>
                                    <td style={{ padding: "9px 14px" }}>
                                        {s.nullPct === 0
                                            ? <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "4px", background: "rgba(168,213,185,0.1)", border: "1px solid rgba(168,213,185,0.2)", color: "#dafa9c" }}>✓ Clean</span>
                                            : <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "4px", background: "rgba(230,189,118,0.1)", border: "1px solid rgba(230,189,118,0.2)", color: "#e6bd76" }}>Has Nulls</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// ── Visualizer tab ────────────────────────────────────────────────────────────
function VisualizerTab() {
    const charts = [
        {
            title: "Revenue by Product Category",
            labelCol: "name", valueCol: "price", color: "#dafa9c",
            data: [
                { name: "Electronics", price: 746 },
                { name: "Furniture",   price: 1038 },
                { name: "Home Office", price: 120 },
                { name: "Stationery",  price: 27 },
                { name: "Accessories", price: 75 },
            ],
        },
        {
            title: "Avg Salary by Department",
            labelCol: "name", valueCol: "price", color: "#b5d7c1",
            data: [
                { name: "Engineering", price: 101250 },
                { name: "Finance",     price: 85000 },
                { name: "Marketing",   price: 72500 },
                { name: "HR",          price: 65500 },
            ],
        },
        {
            title: "Customer Count by Country (Top 5)",
            labelCol: "name", valueCol: "price", color: "#a8d5b9",
            data: [
                { name: "USA",     price: 3 },
                { name: "Canada",  price: 2 },
                { name: "UK",      price: 2 },
                { name: "Germany", price: 2 },
                { name: "Japan",   price: 1 },
            ],
        },
        {
            title: "Order Status Distribution",
            labelCol: "name", valueCol: "price", color: "#e6bd76",
            data: [
                { name: "completed", price: 8 },
                { name: "shipped",   price: 4 },
                { name: "pending",   price: 2 },
                { name: "cancelled", price: 1 },
            ],
        },
    ];

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <p style={{ fontSize: "13px", color: "#b9beb4", margin: 0 }}>
                Bar charts summarize the built-in demo dataset. Connect your database to visualize your own results.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%, 340px),1fr))", gap: "16px" }}>
                {charts.map(chart => (
                    <div key={chart.title} style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "14px", padding: "18px 20px" }}>
                        <p style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary, #fff)", margin: "0 0 16px" }}>{chart.title}</p>
                        <BarChart rows={chart.data} labelCol="name" valueCol="price" color={chart.color} />
                    </div>
                ))}
            </div>

            {/* Metrics row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: "12px" }}>
                {[
                    { label: "Total Customers",   val: "15",      color: "#dafa9c" },
                    { label: "Total Products",    val: "15",      color: "#b8cf9b" },
                    { label: "Total Orders",      val: "15",      color: "#a8d5b9" },
                    { label: "Total Employees",   val: "10",      color: "#b5d7c1" },
                    { label: "Avg Product Price", val: "$138.49", color: "#e6bd76" },
                    { label: "Premium Customers", val: "8 (53%)", color: "#dafa9c" },
                ].map(m => (
                    <div key={m.label} style={{ background: "#151715", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "14px 16px" }}>
                        <p style={{ fontSize: "10px", fontWeight: 700, color: "#8f8f8f", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 6px" }}>{m.label}</p>
                        <p style={{ fontSize: "20px", fontWeight: 800, color: m.color, margin: 0, letterSpacing: "-0.02em" }}>{m.val}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Main Demo Page ─────────────────────────────────────────────────────────────
type DemoTab = "query" | "schema" | "profiler" | "visualizer";

const DEMO_TABS: { id: DemoTab; label: string; icon: typeof Braces; desc: string }[] = [
    { id: "query",      label: "Query Studio",    icon: Braces,    desc: "Write SQL or ask in plain English" },
    { id: "visualizer", label: "Data Visualizer", icon: BarChart3, desc: "Charts & metrics from demo data"    },
    { id: "schema",     label: "Schema Explorer", icon: GitBranch, desc: "Browse tables, columns & types"    },
    { id: "profiler",   label: "Data Profiler",   icon: Search,    desc: "Quality analysis & null rates"     },
];

export default function DemoPage() {
    const [activeTab, setActiveTab] = useState<DemoTab>("query");

    return (
        <div className="demoExperience" style={{ minHeight: "100vh", background: "#0f0f0f", color: "#fff", fontFamily: '"Chivo", system-ui, sans-serif' }}>
            <style>{`
                .demoExperience * { box-sizing: border-box; }
                .demoExperience button, .demoExperience a { font-family: inherit; }
                .demoExperience button:focus-visible, .demoExperience a:focus-visible { outline: 2px solid #dafa9c; outline-offset: 3px; }
                .demoExperience nav { backdrop-filter: none !important; }
                .demoExperience input { min-width: 0; }
                .demoExperience table { display: block; max-width: 100%; overflow-x: auto; }
                .demoExperience ::-webkit-scrollbar { width: 6px; height: 6px; }
                .demoExperience ::-webkit-scrollbar-track { background: transparent; }
                .demoExperience ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 999px; }
                @media (max-width: 640px) {
                    .demoExperience .demoNav { height: auto !important; min-height: 56px; flex-wrap: wrap; gap: 8px; padding: 8px 14px !important; }
                    .demoExperience .demoNav > div:last-child { gap: 6px !important; }
                    .demoExperience .demoNav > div:last-child > span { display: none; }
                    .demoExperience .demoNav > div:last-child > a { padding: 8px 11px !important; }
                    .demoExperience .demoHero { padding: 24px 16px 0 !important; }
                    .demoExperience .demoContent { padding: 20px 16px 48px !important; }
                    .demoExperience .demoTabs { flex-wrap: wrap; gap: 6px !important; }
                    .demoExperience .demoTab { padding: 10px 12px !important; border-radius: 999px !important; font-size: 12px !important; }
                }
            `}</style>

            {/* ── Top nav ── */}
            <nav className="demoNav" style={{ position: "sticky", top: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: "56px", background: "#0f0f0f", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
                        <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#dafa9c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="14" height="14" fill="none" stroke="#0f0f0f" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                            </svg>
                        </div>
                        <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>Talk2DB</span>
                    </Link>
                    <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 10px", borderRadius: "20px", background: "rgba(181,215,193,0.12)", color: "#b5d7c1", border: "1px solid rgba(181,215,193,0.25)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Interactive demo
                    </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "12px", color: "#8f8f8f" }}>Built-in dataset · No login required</span>
                    <Link href="/auth/register" style={{ padding: "8px 16px", borderRadius: "999px", fontSize: "13px", fontWeight: 600, background: "#dafa9c", color: "#0f0f0f", textDecoration: "none", boxShadow: "none", whiteSpace: "nowrap" }}>
                        Create account
                    </Link>
                </div>
            </nav>

            {/* ── Hero banner ── */}
            <div className="demoHero" style={{ background: "#141614", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "32px 24px 0" }}>
                <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                    <div style={{ marginBottom: "24px" }}>
                        <h1 style={{ fontSize: "clamp(22px,3vw,32px)", fontWeight: 500, margin: "0 0 8px", letterSpacing: "-0.03em" }}>
                            Try the SQL workspace with sample data
                        </h1>
                        <p style={{ fontSize: "14px", color: "#b9beb4", margin: 0 }}>
                            Explore a built-in e-commerce dataset with customers, products, orders, and employees. No login is required.
                            Click any tab, run any query, explore freely.
                        </p>
                    </div>

                    {/* Dataset pill row */}
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "0" }}>
                        {Object.entries(DEMO).map(([tbl, d]) => (
                            <div key={tbl} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "20px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontSize: "11px" }}>
                                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#b5d7c1", flexShrink: 0 }} />
                                <span style={{ fontFamily: "monospace", color: "#b5d7c1", fontWeight: 700 }}>{tbl}</span>
                                <span style={{ color: "#70766d" }}>{d.rows.length} rows</span>
                            </div>
                        ))}
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "20px", background: "rgba(168,213,185,0.06)", border: "1px solid rgba(168,213,185,0.15)", fontSize: "11px", color: "#dafa9c", fontWeight: 600 }}>
                            <LockKeyhole size={13} aria-hidden="true" /> Read-only · Data resets on refresh
                        </div>
                    </div>

                    {/* Tool tabs */}
                    <div className="demoTabs" style={{ display: "flex", gap: "2px", marginTop: "20px" }}>
                        {DEMO_TABS.map(t => {
                            const Icon = t.icon;
                            return <button className="demoTab" key={t.id} type="button" aria-pressed={activeTab === t.id} onClick={() => setActiveTab(t.id)} style={{
                                padding: "12px 20px", cursor: "pointer", transition: "all 0.15s", fontSize: "13px", fontWeight: 600,
                                background: activeTab === t.id ? "#151715" : "transparent",
                                color: activeTab === t.id ? "#fff" : "#8f8f8f",
                                borderRadius: "999px",
                                border: `1px solid ${activeTab === t.id ? "rgba(218,250,156,0.34)" : "rgba(255,255,255,0.1)"}`,
                                display: "flex", alignItems: "center", gap: "7px",
                            }}
                                onMouseEnter={e => { if (activeTab !== t.id) (e.currentTarget as HTMLElement).style.color = "#e5e7df"; }}
                                onMouseLeave={e => { if (activeTab !== t.id) (e.currentTarget as HTMLElement).style.color = "#8f8f8f"; }}
                            >
                                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                                <span>{t.label}</span>
                            </button>;
                        })}
                    </div>
                </div>
            </div>

            {/* ── Tool content ── */}
            <div className="demoContent" style={{ maxWidth: "1200px", margin: "0 auto", padding: "28px 24px 60px" }}>
                {activeTab === "query"      && <QueryTab />}
                {activeTab === "visualizer" && <VisualizerTab />}
                {activeTab === "schema"     && <SchemaTab />}
                {activeTab === "profiler"   && <ProfilerTab />}
            </div>

            {/* ── CTA footer ── */}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", background: "#151715", padding: "40px 24px", textAlign: "center" }}>
                <h2 style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 500, margin: "0 0 10px", letterSpacing: "-0.03em" }}>
                    Connect Talk2DB to <span style={{ color: "#dafa9c" }}>your PostgreSQL data.</span>
                </h2>
                <p style={{ fontSize: "14px", color: "#b9beb4", margin: "0 0 24px" }}>
                    Sign in to add a PostgreSQL connection and continue in the workspace.
                </p>
                <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                    <Link href="/auth/register" style={{ padding: "12px 24px", borderRadius: "999px", fontSize: "14px", fontWeight: 600, background: "#dafa9c", color: "#0f0f0f", textDecoration: "none", boxShadow: "none" }}>
                        Create account
                    </Link>
                    <Link href="/auth/login" style={{ padding: "12px 24px", borderRadius: "999px", fontSize: "14px", fontWeight: 500, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.16)", color: "#e5e7df", textDecoration: "none" }}>
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
