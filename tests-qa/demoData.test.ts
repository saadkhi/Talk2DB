import { runDemoQuery } from "../sql-chat-app/nextjs-app/src/lib/demoData";

describe("Guest demo query evaluator", () => {
    it("applies equality filters instead of returning the entire table", () => {
        const result = runDemoQuery(
            "SELECT name, country FROM customers WHERE country = 'Canada'"
        );
        expect(result.columns).toEqual(["name", "country"]);
        expect(result.rows).toEqual([
            { name: "Bob Chen", country: "Canada" },
            { name: "Olivia Tremblay", country: "Canada" },
        ]);
    });

    it("supports numeric comparisons, ordering, and a capped limit", () => {
        const result = runDemoQuery(
            "SELECT name, stock FROM products WHERE stock < 100 ORDER BY stock ASC LIMIT 2"
        );
        expect(result.rows).toEqual([
            { name: "Standing Desk", stock: 28 },
            { name: "Ergonomic Chair", stock: 42 },
        ]);
    });

    it("supports AND filters and projected aliases", () => {
        const result = runDemoQuery(
            "SELECT name AS customer_name, country FROM customers WHERE country = 'Canada' AND is_premium = TRUE"
        );
        expect(result.columns).toEqual(["customer_name", "country"]);
        expect(result.rows).toEqual([{ customer_name: "Olivia Tremblay", country: "Canada" }]);
    });

    it("rejects unsafe multi-statement SQL", () => {
        expect(() => runDemoQuery("SELECT * FROM customers; DELETE FROM customers"))
            .toThrow("Only safe SELECT queries are supported by the demo.");
    });

    it("rejects unsupported conditions instead of silently ignoring them", () => {
        expect(() => runDemoQuery("SELECT * FROM customers WHERE country = 'Canada' OR country = 'USA'"))
            .toThrow("Unsupported WHERE condition in demo query.");
    });
});
