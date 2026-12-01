import { describe, it, expect } from "vitest";
import { goalIsOnTrack, goalPct, projectGoalCompletion, monthlyPaceFromBalances, monthBounds, daysElapsed, currentWeekBounds, recentMonths, evaluateGoals } from "./goals";

const base = { target_months: null, streak: 0, noBalanceData: false };

describe("goalIsOnTrack", () => {
  it("evaluates each goal type against its own rule", () => {
    expect(goalIsOnTrack({ ...base, type: "reduce_spend", target_cents: 30000, current: 29999 })).toBe(true);
    expect(goalIsOnTrack({ ...base, type: "reduce_spend", target_cents: 30000, current: 30001 })).toBe(false);
    expect(goalIsOnTrack({ ...base, type: "balance_floor", target_cents: 250000, current: 100000 })).toBe(false);
    expect(goalIsOnTrack({ ...base, type: "balance_floor", target_cents: 250000, current: 300000, noBalanceData: true })).toBe(false);
    expect(goalIsOnTrack({ ...base, type: "debt_paydown", target_cents: 0, current: 0 })).toBe(true);
    expect(goalIsOnTrack({ ...base, type: "budget_streak", target_cents: 0, target_months: 3, current: 200, streak: 2 })).toBe(false);
    expect(goalIsOnTrack({ ...base, type: "savings_rate_habit", target_cents: 2000, target_months: 2, current: 200, streak: 2 })).toBe(true);
    expect(goalIsOnTrack({ ...base, type: "net_savings", target_cents: 50000, current: 50000 })).toBe(true);
  });
});

describe("goalPct", () => {
  it("clamps at 150 and uses months for streak goals", () => {
    expect(goalPct({ ...base, type: "net_savings", target_cents: 10000, current: 25000 })).toBe(150);
    expect(goalPct({ ...base, type: "budget_streak", target_cents: 0, target_months: 4, current: 200, streak: 2 })).toBe(50);
    expect(goalPct({ ...base, type: "debt_paydown", target_cents: 0, current: 5000, debtPaydownPct: 42 })).toBe(42);
    expect(goalPct({ ...base, type: "reduce_spend", target_cents: 0, current: 5000 })).toBe(0);
  });
});

describe("projectGoalCompletion", () => {
  it("rounds months up, returns 0 when done and null when not gaining", () => {
    expect(projectGoalCompletion(250000, 40000)).toBe(7);
    expect(projectGoalCompletion(0, 40000)).toBe(0);
    expect(projectGoalCompletion(250000, 0)).toBeNull();
    expect(projectGoalCompletion(250000, -1000)).toBeNull();
  });
});

describe("monthlyPaceFromBalances", () => {
  it("derives a monthly paydown pace from the first and last balance", () => {
    const pace = monthlyPaceFromBalances([{ date: "2026-06-01", value: -4000 }, { date: "2026-09-01", value: -3400 }]);
    expect(pace?.changeCents).toBe(600);
    expect(pace?.days).toBe(92);
    expect(pace?.paceCents).toBe(Math.round(600 / (92 / 30.4)));
  });

  it("needs at least two months of span", () => {
    expect(monthlyPaceFromBalances([{ date: "2026-08-01", value: -4000 }, { date: "2026-09-01", value: -3400 }])).toBeNull();
    expect(monthlyPaceFromBalances([{ date: "2026-09-01", value: -3400 }])).toBeNull();
  });
});

describe("date helpers", () => {
  it("bound months in local time and count elapsed days only for the current month", () => {
    expect(monthBounds("2026-09")).toEqual(["2026-09-01", "2026-10-01"]);
    expect(monthBounds("2026-12")).toEqual(["2026-12-01", "2027-01-01"]);
    const today = new Date(2026, 8, 10);
    expect(daysElapsed("2026-09", today)).toBe(10);
    expect(daysElapsed("2026-08", today)).toBe(31);
    expect(currentWeekBounds(today)).toEqual(["2026-09-07", "2026-09-14"]);
    expect(recentMonths(3, new Date(2026, 2, 31))).toEqual(["2026-03", "2026-02", "2026-01"]);
  });
});

describe("evaluateGoals savings-rate streak", () => {
  it("counts finished months, not the month in progress with no income yet", async () => {
    const goal = { id: 1, name: "Save a fifth", type: "savings_rate_habit", category_id: null, account_id: null,
      target_cents: 2000, target_months: 3, active: 1, created_at: "2025-01-01 00:00:00" };
    // Nov 2025 to Sep 2026 save half of income; Oct 2025 saves 5%; Oct 2026 has no income yet.
    const select = async (sql: string, params: unknown[] = []) => {
      if (sql.includes("FROM goals g")) return [goal];
      if (!sql.includes("as income")) return [];
      const ms = String(params[1]);
      if (ms >= "2026-10-01") return [{ income: 0, expenses: 4_000 }];
      if (ms >= "2025-11-01") return [{ income: 100_000, expenses: 50_000 }];
      return [{ income: 100_000, expenses: 95_000 }];
    };
    const db = { select } as unknown as Parameters<typeof evaluateGoals>[0];
    const [g] = await evaluateGoals(db, 1, "2026-10", new Date(2026, 9, 10));
    expect(g.current_streak).toBe(11);
    expect(g.on_track).toBe(true);
  });
});
