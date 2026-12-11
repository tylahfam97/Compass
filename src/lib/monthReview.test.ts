import { describe, it, expect, vi } from "vitest";
import type { SQLInputValue } from "node:sqlite";

// A real in-memory database, so the recap runs the shared reporting SQL for real.
const sqlite = vi.hoisted(() => {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  return new DatabaseSync(":memory:");
});
vi.mock("./db", () => ({
  getDb: async () => ({
    select: async (sql: string, params: unknown[] = []) => sqlite.prepare(sql).all(...(params as SQLInputValue[])),
  }),
}));

import { getMonthInReview } from "./monthReview";

sqlite.exec(`
  CREATE TABLE accounts (id INTEGER PRIMARY KEY, account_type TEXT);
  CREATE TABLE transactions (id INTEGER PRIMARY KEY, account_id INTEGER, profile_id INTEGER, date TEXT, category_id INTEGER, amount_cents INTEGER);
  CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT, color TEXT, parent_id INTEGER);
  CREATE TABLE budgets (id INTEGER PRIMARY KEY, profile_id INTEGER, category_id INTEGER, amount_cents INTEGER, period TEXT, start_date TEXT);
  INSERT INTO accounts VALUES (1, 'checking');
  INSERT INTO categories VALUES (1, 'Income', NULL, NULL), (20, 'Transfers', NULL, NULL), (29, 'Excluded', NULL, NULL), (5, 'Groceries', NULL, NULL);
`);

// One row per [date, category, amount] for a profile.
function seed(profileId: number, rows: [string, number | null, number][]) {
  const ins = sqlite.prepare("INSERT INTO transactions (account_id, profile_id, date, category_id, amount_cents) VALUES (1, ?, ?, ?, ?)");
  for (const [date, cat, amt] of rows) ins.run(profileId, date, cat, amt);
}

// Profiles 1-3 are separate so cases do not interfere.
seed(1, [["2026-11-01", 1, 250000], ["2026-11-05", 20, -300000], ["2026-11-07", 5, -12000], ["2026-11-20", 5, -8000]]);
seed(2, [["2026-11-01", 1, 250000], ["2026-11-05", 29, -300000], ["2026-11-07", 5, -12000], ["2026-11-20", 5, -8000]]);
seed(3, [["2026-11-01", 1, 250000], ["2026-11-05", 20, -300000]]);
seed(4, [["2026-11-03", null, -90000], ["2026-11-07", 5, -12000]]); // null: no category on file

describe("getMonthInReview top category", () => {
  it("ignores a Transfers outflow (card payment) and keeps totals consistent", async () => {
    const r = await getMonthInReview(1, "2026-11");
    expect(r?.topCategory?.name).toBe("Groceries");
    expect(r?.topCategory?.totalCents).toBe(20000);
    expect(r?.expenseCents).toBe(20000);
    expect(r?.incomeCents).toBe(250000);
  });

  it("ignores an Excluded outflow", async () => {
    const r = await getMonthInReview(2, "2026-11");
    expect(r?.topCategory?.name).toBe("Groceries");
  });

  it("has no top category when the only outflow is a transfer", async () => {
    const r = await getMonthInReview(3, "2026-11");
    expect(r).not.toBeNull();
    expect(r?.topCategory).toBeNull();
  });

  it("names uncategorized spending when it is the largest group", async () => {
    const r = await getMonthInReview(4, "2026-11");
    expect(r?.topCategory?.name).toBe("Uncategorized");
    expect(r?.topCategory?.totalCents).toBe(90000);
    expect(r?.expenseCents).toBe(102000);
  });
});
