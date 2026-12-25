import { describe, it, expect, vi, afterEach } from "vitest";

// detectRecurringCharges is the database wrapper around the pure helpers in recurringDetection.ts.
// These tests pin what it passes through: the billing day, and the two clamped month cutoffs.
const select = vi.fn();
vi.mock("./db", () => ({ getDb: async () => ({ select }), getRecurringRulesForProfile: async () => [] }));
vi.mock("./hiddenCharges", () => ({ getHiddenChargeKeys: () => new Set(), chargeKey: (s: string) => s }));
import { detectRecurringCharges } from "./recurringCharges";
import { getPlannedEvents } from "./plannedRules";

const row = (date: string) => ({ description: "RENT", amount_cents: -150000, date, category_name: null, category_color: null });
const on = (y: number, m: number, d: number) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(y, m - 1, d, 12)); };
afterEach(() => { vi.useRealTimers(); select.mockReset(); });

describe("detectRecurringCharges", () => {
  it("keeps rent on the 31st in the rest of March after it posted on February 28", async () => {
    on(2027, 3, 29);
    select.mockResolvedValue([row("2026-12-31"), row("2027-01-31"), row("2027-02-28")]);
    const [c] = await detectRecurringCharges([1]);
    expect([c.billing_day, c.patternLabel, c.last_seen]).toEqual([31, "31st of the month", "2027-02-28"]);
    const ev = await getPlannedEvents(1, "2027-03-29", "2027-04-30", true);
    expect(ev.map((e) => e.date)).toEqual(["2027-03-31", "2027-04-30"]);
  });

  // The charge counts as cancelled once its last posting is more than two months back, with the
  // day clamped to the earlier month's length. `last` is never in January here.
  it.each([
    [2027, 4, 30, "2027-03-01", 1], [2027, 4, 30, "2027-02-28", 1], [2027, 4, 30, "2027-02-27", 0],
    [2027, 1, 31, "2026-11-30", 1], [2027, 1, 31, "2026-11-29", 0],
    [2027, 8, 31, "2027-06-30", 1], [2027, 8, 31, "2027-06-29", 0],
  ])("today %i-%i-%i, last seen %s: %i charge", async (y, m, d, last, n) => {
    on(y, m, d);
    const prev = `${last.slice(0, 5)}${String(Number(last.slice(5, 7)) - 1).padStart(2, "0")}-${last.slice(8) > "28" ? "28" : last.slice(8)}`;
    select.mockResolvedValue([row(prev), row(last)]);
    expect(await detectRecurringCharges([1])).toHaveLength(n);
  });

  it("starts the 12-month lookback on February 1 of the year before when today is February 29", async () => {
    on(2028, 2, 29);
    select.mockResolvedValue([]);
    await detectRecurringCharges([1]);
    expect(select.mock.calls[0][1]).toEqual([1, "2027-02-01"]);
  });
});
