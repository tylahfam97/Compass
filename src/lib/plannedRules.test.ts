import { describe, it, expect, vi } from "vitest";
import type { RecurringCharge, RecurringRule } from "./types";

const rulesHolder = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("./db", () => ({
  getDb: async () => ({ select: async () => [] }),
  getRecurringRulesForProfile: async () => rulesHolder.rows,
}));

import { getPlannedRules } from "./plannedRules";

const rule = (description: string, amount_cents: number, active = true): RecurringRule => ({
  id: 1, profile_id: 1, account_id: null, description, amount_cents, category_id: null,
  cadence: "monthly", day_of_month: 1, day_of_week: null, start_date: "2026-01-01",
  active, created_at: "2026-01-01",
});

const charge = (description: string, amount_cents: number): RecurringCharge => ({
  description, amount_cents, month_count: 3, first_seen: "2026-09-01", last_seen: "2026-11-01",
  category_name: null, category_color: null, patternLabel: "1st of the month",
  amountHistory: [Math.abs(amount_cents)], previousAmountCents: null,
});

// detectedCharges is always passed, so detectRecurringCharges (and the db) is never touched.
describe("getPlannedRules detected-charge de-duplication", () => {
  it("keeps a detected charge when only an income rule shares its description", async () => {
    rulesHolder.rows = [rule("ACME", 150000)];
    const r = await getPlannedRules(1, [charge("ACME", -2000)]);
    expect(r.detected).toHaveLength(1);
    expect(r.detected[0].description).toBe("ACME");
  });

  it("drops a detected charge already covered by an active expense rule", async () => {
    rulesHolder.rows = [rule("ACME", -2000)];
    const r = await getPlannedRules(1, [charge("ACME", -2000)]);
    expect(r.detected).toEqual([]);
  });

  it("keeps a detected charge when the matching expense rule is inactive", async () => {
    rulesHolder.rows = [rule("ACME", -2000, false)];
    const r = await getPlannedRules(1, [charge("ACME", -2000)]);
    expect(r.detected).toHaveLength(1);
  });
});
