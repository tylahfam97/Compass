import { describe, it, expect } from "vitest";
import {
  expandOccurrences,
  detectedChargeToRule,
  monthlyEquivalentCents,
  projectCashFlow,
  deriveNextActions,
  chargeMatchesRule,
  resolveForecastWindow,
  groupUpcomingEvents,
  toISODate,
  daysFromToday,
  computeSpendingBaseline,
  summarizePlanned,
  baselineIsUsable,
  type ForecastRule,
  type ForecastEvent,
} from "./forecast";

function rule(overrides: Partial<ForecastRule> = {}): ForecastRule {
  return {
    id: 1,
    description: "Rent",
    amount_cents: -150_000,
    source: "rule",
    cadence: "monthly",
    day_of_month: 1,
    day_of_week: null,
    start_date: "2026-01-01",
    ...overrides,
  };
}

function event(date: string, amountCents: number, key = date): ForecastEvent {
  return { key, date, description: "x", amountCents, source: "rule", categoryName: null, categoryColor: null };
}

describe("expandOccurrences", () => {
  it("returns every occurrence inside the window, not just the next one", () => {
    const events = expandOccurrences([rule()], new Date(2026, 0, 1), new Date(2026, 3, 15));
    expect(events.map((e) => e.date)).toEqual(["2026-01-01", "2026-02-01", "2026-03-01", "2026-04-01"]);
  });

  it("clamps a day-of-month past the end of a short month", () => {
    const events = expandOccurrences(
      [rule({ day_of_month: 31 })],
      new Date(2026, 1, 1),
      new Date(2026, 1, 28)
    );
    expect(events.map((e) => e.date)).toEqual(["2026-02-28"]); // 2026 is not a leap year
  });

  it("steps biweekly rules a fortnight at a time", () => {
    const events = expandOccurrences(
      [rule({ cadence: "biweekly", day_of_month: null, day_of_week: 4, start_date: "2026-01-02" })],
      new Date(2026, 0, 1),
      new Date(2026, 1, 15)
    );
    // Jan 2 2026 is a Friday (day_of_week 4 = Friday in the app's Mon=0 convention).
    expect(events.map((e) => e.date)).toEqual(["2026-01-02", "2026-01-16", "2026-01-30", "2026-02-13"]);
  });

  it("returns nothing when the window closes before the rule starts", () => {
    const events = expandOccurrences([rule({ start_date: "2026-06-01" })], new Date(2026, 0, 1), new Date(2026, 2, 1));
    expect(events).toEqual([]);
  });

  it("sorts events from several rules by date", () => {
    const events = expandOccurrences(
      [rule({ id: 1, day_of_month: 20 }), rule({ id: 2, description: "Pay", amount_cents: 300_000, day_of_month: 5 })],
      new Date(2026, 0, 1),
      new Date(2026, 0, 31)
    );
    expect(events.map((e) => e.date)).toEqual(["2026-01-05", "2026-01-20"]);
  });

  it("gives every occurrence a distinct key", () => {
    const events = expandOccurrences([rule()], new Date(2026, 0, 1), new Date(2026, 2, 15));
    expect(new Set(events.map((e) => e.key)).size).toBe(events.length);
  });

  it("handles an empty rule list", () => {
    expect(expandOccurrences([], new Date(2026, 0, 1), new Date(2026, 2, 1))).toEqual([]);
  });

  it("emits a monthly bill exactly once per calendar month, never compounding", () => {
    const events = expandOccurrences(
      [rule({ description: "Rent", day_of_month: 24 })],
      new Date(2026, 7, 18),
      new Date(2026, 10, 21)
    );
    expect(events.map((e) => e.date)).toEqual(["2026-08-24", "2026-09-24", "2026-10-24"]);
    const months = events.map((e) => e.date.slice(0, 7));
    expect(new Set(months).size).toBe(months.length);
  });

  it("still emits this month's bill when today is the day it's due", () => {
    const events = expandOccurrences(
      [rule({ description: "Rent", day_of_month: 24 })],
      new Date(2026, 7, 24),
      new Date(2026, 8, 30)
    );
    expect(events.map((e) => e.date)).toEqual(["2026-08-24", "2026-09-24"]);
  });

  it("moves to next month's bill once this month's date has passed", () => {
    const events = expandOccurrences(
      [rule({ description: "Rent", day_of_month: 24 })],
      new Date(2026, 7, 25),
      new Date(2026, 8, 30)
    );
    expect(events.map((e) => e.date)).toEqual(["2026-09-24"]);
  });
});

describe("detectedChargeToRule", () => {
  it("projects an inferred charge monthly from the day it was last seen", () => {
    const r = detectedChargeToRule(
      { description: "NETFLIX", amount_cents: -1599, last_seen: "2026-07-14" },
      0
    );
    expect(r.cadence).toBe("monthly");
    expect(r.day_of_month).toBe(14);
    expect(r.source).toBe("detected");
  });

  it("always treats an inferred charge as money going out", () => {
    const r = detectedChargeToRule({ description: "X", amount_cents: 2500, last_seen: "2026-07-14" }, 0);
    expect(r.amount_cents).toBe(-2500);
  });

  it("uses negative ids so they cannot collide with real rule ids", () => {
    expect(detectedChargeToRule({ description: "A", amount_cents: -1, last_seen: "2026-07-01" }, 0).id).toBeLessThan(0);
    expect(detectedChargeToRule({ description: "B", amount_cents: -1, last_seen: "2026-07-01" }, 3).id).toBeLessThan(0);
  });

  const project = (last_seen: string, from: Date, to: Date, billing_day?: number) =>
    expandOccurrences([detectedChargeToRule({ description: "NETFLIX", amount_cents: -1599, last_seen, billing_day }, 0)], from, to).map((e) => e.date);

  it("does not project a charge again on the day it posted", () => {
    expect(project("2026-07-14", new Date(2026, 6, 14), new Date(2026, 7, 20))).toEqual(["2026-08-14"]);
  });

  it("still lands a charge last seen on the 31st on the last day of a short month", () => {
    expect(project("2026-01-31", new Date(2026, 0, 31), new Date(2026, 2, 31))).toEqual(["2026-02-28", "2026-03-31"]);
  });

  it("puts a bill dated the 31st back on the 31st after it posted on February 28", () => {
    expect(project("2027-02-28", new Date(2027, 2, 1), new Date(2027, 3, 30), 31)).toEqual(["2027-03-31", "2027-04-30"]);
  });

  it("still shows that bill in the last days of March", () => {
    expect(project("2027-02-28", new Date(2027, 2, 29), new Date(2027, 2, 31), 31)).toEqual(["2027-03-31"]);
  });

  it("falls back to the day last seen when no billing day is given", () => {
    expect(project("2027-02-28", new Date(2027, 2, 1), new Date(2027, 3, 30))).toEqual(["2027-03-28", "2027-04-28"]);
  });

  it("rolls a charge last seen in December into January of the next year", () => {
    expect(project("2026-12-15", new Date(2026, 11, 15), new Date(2027, 0, 31))).toEqual(["2027-01-15"]);
  });

  it("still projects a charge last seen a month ago on today's date", () => {
    expect(project("2026-06-14", new Date(2026, 6, 14), new Date(2026, 6, 31))).toEqual(["2026-07-14"]);
  });
});

describe("monthlyEquivalentCents", () => {
  it("leaves a monthly amount alone", () => {
    expect(monthlyEquivalentCents({ cadence: "monthly", amount_cents: -100_000 })).toBe(-100_000);
  });

  it("scales weekly and biweekly onto a monthly basis", () => {
    expect(monthlyEquivalentCents({ cadence: "weekly", amount_cents: -10_000 })).toBe(-43_333);
    expect(monthlyEquivalentCents({ cadence: "biweekly", amount_cents: -10_000 })).toBe(-21_667);
  });
});

describe("projectCashFlow", () => {
  const base = {
    startingBalanceCents: 100_000,
    startDate: "2026-08-01",
    days: 30,
    dailySpendCents: 0,
  };

  it("produces one day per requested day", () => {
    const r = projectCashFlow({ ...base, events: [] });
    expect(r.days).toHaveLength(30);
    expect(r.days[0].date).toBe("2026-08-01");
    expect(r.days[29].date).toBe("2026-08-30");
  });

  it("applies events on the day they land", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-03", -40_000)] });
    expect(r.days[1].balanceCents).toBe(100_000);
    expect(r.days[2].balanceCents).toBe(60_000);
  });

  it("subtracts the daily baseline every day", () => {
    const r = projectCashFlow({ ...base, events: [], dailySpendCents: 1_000 });
    expect(r.days[0].balanceCents).toBe(99_000);
    expect(r.days[9].balanceCents).toBe(90_000);
  });

  it("finds the low point rather than just the final balance", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-05", -90_000, "a"), event("2026-08-20", 200_000, "b")],
    });
    expect(r.lowPoint?.date).toBe("2026-08-05");
    expect(r.lowPoint?.balanceCents).toBe(10_000);
    expect(r.days[29].balanceCents).toBe(210_000);
  });

  it("reports the first day the balance goes negative", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-04", -150_000)] });
    expect(r.firstShortfall?.date).toBe("2026-08-04");
    expect(r.shortfallDays.length).toBeGreaterThan(0);
  });

  it("reports no shortfall when the balance never dips below zero", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-04", -10_000)] });
    expect(r.firstShortfall).toBeNull();
    expect(r.shortfallDays).toEqual([]);
  });

  it("treats a zero balance as surviving, not a shortfall", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-02", -100_000)] });
    expect(r.firstShortfall).toBeNull();
  });

  it("identifies the next money-in event", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-03", -5_000, "a"), event("2026-08-10", 250_000, "b")],
    });
    expect(r.nextIncome?.date).toBe("2026-08-10");
  });

  it("says you make it to payday when the balance holds until then", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-05", -50_000, "a"), event("2026-08-15", 200_000, "b")],
    });
    expect(r.makesItToPayday).toBe(true);
  });

  it("says you do not make it when the balance dips before payday", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-05", -150_000, "a"), event("2026-08-15", 200_000, "b")],
    });
    expect(r.makesItToPayday).toBe(false);
  });

  it("totals income and bills separately", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-03", -20_000, "a"), event("2026-08-10", 300_000, "b"), event("2026-08-12", -5_000, "c")],
    });
    expect(r.totalIncomeCents).toBe(300_000);
    expect(r.totalBillsCents).toBe(25_000);
  });

  it("bases safe-to-spend on the low point, not today's balance", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-10", -70_000)] });
    expect(r.safeToSpendCents).toBe(30_000);
  });

  it("shows the signed gap when the low point falls below the buffer", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-10", -70_000)], bufferCents: 50_000 });
    expect(r.safeToSpendCents).toBe(-20_000);
  });

  it("preserves a shortfall below zero without a buffer", () => {
    const result = projectCashFlow({ ...base, events: [event("2026-08-10", -150_000)] });
    expect(result.safeToSpendCents).toBe(-50_000);
  });

  it("survives an empty window without throwing", () => {
    const r = projectCashFlow({ ...base, days: 0, events: [] });
    expect(r.days).toEqual([]);
    expect(r.lowPoint).toBeNull();
    expect(r.safeToSpendCents).toBe(100_000);
  });

  it("crosses a month boundary correctly", () => {
    const r = projectCashFlow({ ...base, startDate: "2026-08-30", days: 4, events: [] });
    expect(r.days.map((d) => d.date)).toEqual(["2026-08-30", "2026-08-31", "2026-09-01", "2026-09-02"]);
  });
});

describe("date helpers", () => {
  it("formats a local date without shifting across a timezone boundary", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("counts whole days forward and backward from a reference date", () => {
    const today = new Date(2026, 7, 18);
    expect(daysFromToday("2026-08-24", today)).toBe(6);
    expect(daysFromToday("2026-08-18", today)).toBe(0);
    expect(daysFromToday("2026-08-11", today)).toBe(-7);
  });
});

describe("chargeMatchesRule", () => {
  const rule = { description: "SoFi", amount_cents: -60127 };

  it("matches a hand-typed name against the bank's full ACH descriptor", () => {
    const charge = {
      description: "SoFi Bank PL DES:PL PYMT ID:T86083200 INDN:Tyler Fameli CO ID:3452499527 WEB",
      amount_cents: -60127,
    };
    expect(chargeMatchesRule(charge, rule)).toBe(true);
  });

  it("matches on a shared payee even when neither description contains the other", () => {
    expect(chargeMatchesRule({ description: "SoFi Bank PL PYMT", amount_cents: -60127 }, { description: "SoFi Loan", amount_cents: -60127 })).toBe(true);
  });

  it("tolerates a few cents of drift between months", () => {
    expect(chargeMatchesRule({ description: "SoFi Bank PL", amount_cents: -60180 }, rule)).toBe(true);
  });

  it("does not match a different payee that happens to cost the same", () => {
    expect(chargeMatchesRule({ description: "MOHELA DES:QDR", amount_cents: -60127 }, rule)).toBe(false);
  });

  it("does not match the same payee at a clearly different amount", () => {
    expect(chargeMatchesRule({ description: "SoFi Bank PL", amount_cents: -1200 }, rule)).toBe(false);
  });

  it("still matches identical descriptions regardless of amount", () => {
    expect(chargeMatchesRule({ description: "Rent", amount_cents: -120000 }, { description: "rent", amount_cents: -100000 })).toBe(true);
  });

  it("refuses to match on a payee fragment too short to be distinctive", () => {
    expect(chargeMatchesRule({ description: "PG Electric", amount_cents: -5000 }, { description: "PG", amount_cents: -5000 })).toBe(false);
  });

  it("handles descriptions that normalise to nothing", () => {
    expect(chargeMatchesRule({ description: "***", amount_cents: -5000 }, { description: "---", amount_cents: -5000 })).toBe(false);
  });
});

describe("resolveForecastWindow", () => {
  // Mirrors a real setup: biweekly Friday paycheck, rent on the 24th, a loan payment on the
  // 25th. "Today" is Tue 18 Aug 2026.
  const today = new Date(2026, 7, 18);
  const rules: ForecastRule[] = [
    { id: 1, description: "Paycheck", amount_cents: 233_100, source: "rule", cadence: "biweekly", day_of_month: null, day_of_week: 4, start_date: "2026-08-21" },
    { id: 2, description: "Rent", amount_cents: -102_400, source: "rule", cadence: "monthly", day_of_month: 24, day_of_week: null, start_date: "2026-01-24" },
    { id: 3, description: "SoFi", amount_cents: -60_127, source: "rule", cadence: "monthly", day_of_month: 25, day_of_week: null, start_date: "2026-01-25" },
  ];
  const allEvents = expandOccurrences(rules, today, new Date(2026, 10, 21));

  it("covers today through the last day of the month for the month window", () => {
    const w = resolveForecastWindow(allEvents, today, "month");
    expect(w.days).toBe(14); // 18th-31st inclusive
    expect(w.endDate).toBe("2026-08-31");
    expect(w.usedFallback).toBe(false);
  });

  it("ends on the day the next paycheck lands", () => {
    const w = resolveForecastWindow(allEvents, today, "paycheck");
    expect(w.endDate).toBe("2026-08-21");
    expect(w.days).toBe(4); // 18th, 19th, 20th, 21st
  });

  it("runs to the last day of next month so month-end bills aren't cut off", () => {
    const w = resolveForecastWindow(allEvents, today, "nextMonth");
    expect(w.endDate).toBe("2026-09-30");
    expect(w.days).toBe(44); // 14 days left in Aug + all 30 of Sep
  });

  it("falls back to the rest of the month when no income is scheduled", () => {
    const noIncome = expandOccurrences(rules.filter((r) => r.amount_cents < 0), today, new Date(2026, 10, 21));
    const w = resolveForecastWindow(noIncome, today, "paycheck");
    expect(w.usedFallback).toBe(true);
    expect(w.endDate).toBe("2026-08-31");
  });

  it("ignores a paycheck that already landed earlier today or before", () => {
    const past = expandOccurrences(rules, new Date(2026, 7, 1), new Date(2026, 10, 21));
    const w = resolveForecastWindow(past, today, "paycheck");
    expect(w.endDate).toBe("2026-08-21");
  });

  it("handles the last day of the month without producing a zero-length window", () => {
    const w = resolveForecastWindow(allEvents, new Date(2026, 7, 31), "month");
    expect(w.days).toBe(1);
    expect(w.endDate).toBe("2026-08-31");
  });
});

describe("window projections include the right scheduled items", () => {
  const today = new Date(2026, 7, 18);
  const rules: ForecastRule[] = [
    { id: 1, description: "Paycheck", amount_cents: 233_100, source: "rule", cadence: "biweekly", day_of_month: null, day_of_week: 4, start_date: "2026-08-21" },
    { id: 2, description: "Rent", amount_cents: -102_400, source: "rule", cadence: "monthly", day_of_month: 24, day_of_week: null, start_date: "2026-01-24" },
    { id: 3, description: "SoFi", amount_cents: -60_127, source: "rule", cadence: "monthly", day_of_month: 25, day_of_week: null, start_date: "2026-01-25" },
  ];
  const allEvents = expandOccurrences(rules, today, new Date(2026, 10, 21));

  function projectFor(mode: "month" | "paycheck" | "nextMonth") {
    const w = resolveForecastWindow(allEvents, today, mode);
    return projectCashFlow({
      startingBalanceCents: 500_000,
      startDate: "2026-08-18",
      days: w.days,
      events: allEvents.filter((e) => e.date <= w.endDate),
      dailySpendCents: 0,
    });
  }

  it("counts one paycheck, rent and the loan payment for the rest of the month", () => {
    const r = projectFor("month");
    expect(r.totalIncomeCents).toBe(233_100);
    expect(r.totalBillsCents).toBe(102_400 + 60_127);
  });

  it("counts only the paycheck itself in the to-next-paycheck window", () => {
    // Rent (24th) and SoFi (25th) both fall AFTER the 21st, so this window genuinely has no
    // bills in it - that's the honest answer, not a missing calculation.
    const r = projectFor("paycheck");
    expect(r.totalIncomeCents).toBe(233_100);
    expect(r.totalBillsCents).toBe(0);
  });

  it("includes next month's rent and loan payment, not just this month's", () => {
    const r = projectFor("nextMonth");
    expect(r.totalIncomeCents).toBe(233_100 * 3); // Aug 21, Sep 4, Sep 18
    expect(r.totalBillsCents).toBe((102_400 + 60_127) * 2); // Aug and Sep instances of each
  });
});

describe("groupUpcomingEvents", () => {
  const today = new Date(2026, 7, 18); // Tue 18 Aug 2026

  function ev(date: string): ForecastEvent {
    return { key: date, date, description: "x", amountCents: -1000, source: "rule", categoryName: null, categoryColor: null };
  }

  it("groups near-term items by how soon they are", () => {
    const groups = groupUpcomingEvents([ev("2026-08-18"), ev("2026-08-21"), ev("2026-08-29")], today);
    expect(groups.map((g) => g.label)).toEqual(["Today", "This week", "Next week"]);
  });

  it("keeps later items in the current month under 'Later this month'", () => {
    // From the 1st, the 20th is far enough out to fall past the by-week buckets.
    const groups = groupUpcomingEvents([ev("2026-08-20")], new Date(2026, 7, 1));
    expect(groups[0].label).toBe("Later this month");
  });

  it("labels next month's items with the actual month, not 'later this month'", () => {
    const groups = groupUpcomingEvents([ev("2026-09-24")], today);
    expect(groups[0].label).toBe("September");
  });

  it("separates this month's rent from next month's", () => {
    const groups = groupUpcomingEvents([ev("2026-08-24"), ev("2026-09-24")], today);
    expect(groups.map((g) => g.label)).toEqual(["This week", "September"]);
    expect(groups[0].events).toHaveLength(1);
    expect(groups[1].events).toHaveLength(1);
  });

  it("includes the year once a window reaches into the next one", () => {
    const groups = groupUpcomingEvents([ev("2027-01-05")], new Date(2026, 11, 20));
    expect(groups[0].label).toMatch(/January.*2027/);
  });

  it("returns nothing for an empty list", () => {
    expect(groupUpcomingEvents([], today)).toEqual([]);
  });
});

describe("discretionary and committed money", () => {
  const base = {
    startingBalanceCents: 100_000,
    startDate: "2026-08-01",
    days: 10,
    dailySpendCents: 1_000,
  };

  it("totals only the spending the caller asked to simulate", () => {
    const r = projectCashFlow({ ...base, events: [] });
    expect(r.assumedSpendCents).toBe(10_000);
  });

  it("assumes no spending at all when none is requested", () => {
    const r = projectCashFlow({ startingBalanceCents: 100_000, startDate: "2026-08-01", days: 10, events: [] });
    expect(r.assumedSpendCents).toBe(0);
    expect(r.endingBalanceCents).toBe(100_000);
  });

  it("leaves income minus scheduled bills as what's free after bills", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-02", 200_000, "pay"), event("2026-08-04", -50_000, "rent")],
    });
    expect(r.afterBillsCents).toBe(150_000);
  });

  it("does not net off the everyday baseline, which already contains discretionary spending", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-02", 200_000, "pay")],
      dailySpendCents: 5_000,
    });
    expect(r.afterBillsCents).toBe(200_000);
  });

  it("goes negative when scheduled bills outrun the income in the window", () => {
    const r = projectCashFlow({
      ...base,
      events: [event("2026-08-02", 100_000, "pay"), event("2026-08-04", -150_000, "rent")],
    });
    expect(r.afterBillsCents).toBe(-50_000);
  });

  it("reports the balance projected for the final day", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-02", 50_000)] });
    // $1000 start + $500 in - 10 days of $10 everyday spending
    expect(r.endingBalanceCents).toBe(100_000 + 50_000 - 10_000);
  });

  it("falls back to the opening balance when the window is empty", () => {
    const r = projectCashFlow({ ...base, days: 0, events: [] });
    expect(r.endingBalanceCents).toBe(100_000);
  });

  it("commits nothing on the final day of the window", () => {
    const r = projectCashFlow({ ...base, events: [] });
    expect(r.days[r.days.length - 1].committedCents).toBe(0);
  });

  it("counts only bills still to come, not the everyday spending estimate", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-05", -30_000)] });
    expect(r.days[0].committedCents).toBe(30_000);
  });

  it("stays flat on days with no bill, so the band only steps at real obligations", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-05", -30_000)] });
    expect(r.days[0].committedCents).toBe(r.days[1].committedCents);
    expect(r.days[1].committedCents).toBe(r.days[2].committedCents);
  });

  it("drops by exactly the bill amount once it's paid", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-05", -30_000)] });
    expect(r.days[3].committedCents - r.days[4].committedCents).toBe(30_000);
  });

  it("ignores incoming money when working out what is committed", () => {
    const r = projectCashFlow({ ...base, events: [event("2026-08-05", 500_000)] });
    expect(r.days[0].committedCents).toBe(0);
  });
});

describe("deriveNextActions", () => {
  const today = new Date(2026, 7, 1);
  const ctx = { hasIncomeRule: true, detectedCount: 0, dailyOutflowCents: 2_000, today };

  function forecastWith(events: ForecastEvent[], startingBalanceCents = 100_000) {
    return projectCashFlow({
      startingBalanceCents,
      startDate: "2026-08-01",
      days: 30,
      events,
      dailySpendCents: 2_000,
    });
  }

  it("leads with covering a shortfall when one is projected", () => {
    const actions = deriveNextActions(forecastWith([event("2026-08-05", -200_000)]), ctx);
    expect(actions[0].key).toBe("cover_shortfall");
    expect(actions[0].tone).toBe("urgent");
  });

  it("spells out the daily amount needed to close the gap", () => {
    const actions = deriveNextActions(forecastWith([event("2026-08-11", -200_000)]), ctx);
    expect(actions[0].detail).toMatch(/a day for the next \d+ days/);
  });

  it("urges scheduling income when none exists and nothing else is wrong", () => {
    const actions = deriveNextActions(forecastWith([]), { ...ctx, hasIncomeRule: false });
    const income = actions.find((a) => a.key === "add_income");
    expect(income?.tone).toBe("urgent");
  });

  it("demotes the income prompt below an active shortfall", () => {
    const actions = deriveNextActions(forecastWith([event("2026-08-05", -200_000)]), {
      ...ctx,
      hasIncomeRule: false,
    });
    expect(actions[0].key).toBe("cover_shortfall");
    expect(actions.find((a) => a.key === "add_income")?.tone).toBe("suggested");
  });

  it("offers to confirm detected charges when there are any", () => {
    const actions = deriveNextActions(forecastWith([]), { ...ctx, detectedCount: 3 });
    expect(actions.find((a) => a.key === "confirm_detected")?.title).toContain("3 detected charges");
  });

  it("singularises a lone detected charge", () => {
    const actions = deriveNextActions(forecastWith([]), { ...ctx, detectedCount: 1 });
    expect(actions.find((a) => a.key === "confirm_detected")?.title).toContain("1 detected charge");
  });

  it("flags a thin cushion that still technically survives", () => {
    // $700 against $20/day of baseline: ends at $100, so it holds - but only just.
    const actions = deriveNextActions(forecastWith([], 70_000), ctx);
    expect(actions.some((a) => a.key === "thin_cushion")).toBe(true);
    expect(actions.some((a) => a.key === "cover_shortfall")).toBe(false);
  });

  it("suggests putting a large surplus to work", () => {
    const actions = deriveNextActions(forecastWith([], 5_000_000), ctx);
    expect(actions.some((a) => a.key === "surplus")).toBe(true);
  });

  it("does not suggest moving money reserved by the cushion", () => {
    const result = projectCashFlow({
      startingBalanceCents: 500_000, startDate: "2026-08-01", days: 30,
      events: [], bufferCents: 600_000,
    });
    expect(result.safeToSpendCents).toBe(-100_000);
    expect(deriveNextActions(result, ctx).some((action) => action.key === "surplus")).toBe(false);
  });

  it("names the debt a surplus could go to when there is one", () => {
    const actions = deriveNextActions(forecastWith([], 5_000_000), {
      ...ctx,
      topDebt: { name: "Chase Visa", balanceCents: 250_000 },
    });
    expect(actions.find((a) => a.key === "surplus")?.detail).toContain("Chase Visa");
  });

  it("stays generic about a surplus when no debt is carried", () => {
    const actions = deriveNextActions(forecastWith([], 5_000_000), { ...ctx, topDebt: null });
    expect(actions.find((a) => a.key === "surplus")?.detail).toContain("goal");
  });

  it("never flags a thin cushion and a surplus at the same time", () => {
    for (const balance of [50_000, 300_000, 5_000_000]) {
      const actions = deriveNextActions(forecastWith([], balance), ctx);
      const keys = actions.map((a) => a.key);
      expect(keys.includes("thin_cushion") && keys.includes("surplus")).toBe(false);
    }
  });

  it("returns nothing to do when the picture is healthy and complete", () => {
    const actions = deriveNextActions(forecastWith([event("2026-08-15", 300_000)], 200_000), ctx);
    expect(actions.filter((a) => a.tone === "urgent")).toEqual([]);
  });

  it("does not divide by zero when nothing is going out", () => {
    const r = projectCashFlow({
      startingBalanceCents: 100_000, startDate: "2026-08-01", days: 30, events: [], dailySpendCents: 0,
    });
    expect(() => deriveNextActions(r, { ...ctx, dailyOutflowCents: 0 })).not.toThrow();
  });
});

describe("computeSpendingBaseline", () => {
  const today = new Date(2026, 7, 31); // Aug 31 2026

  /** One `amount` expense every `everyDays` days, walking back from yesterday. */
  function steadySpending(amountCents: number, everyDays: number, totalDays: number) {
    const txns: { date: string; amount_cents: number }[] = [];
    for (let d = 1; d <= totalDays; d += everyDays) {
      const dt = new Date(today);
      dt.setDate(dt.getDate() - d);
      txns.push({ date: toISODate(dt), amount_cents: -amountCents });
    }
    return txns;
  }

  it("returns null with no history", () => {
    expect(computeSpendingBaseline([], today)).toBeNull();
  });

  it("ignores income rows entirely", () => {
    expect(computeSpendingBaseline([{ date: "2026-08-15", amount_cents: 250_000 }], today)).toBeNull();
  });

  it("derives a steady daily rate from steady spending", () => {
    // $70 every day for 13 weeks -> every week totals $490 -> $70/day.
    const b = computeSpendingBaseline(steadySpending(7_000, 1, 91), today);
    expect(b?.dailySpendCents).toBe(7_000);
    expect(b?.weeksCovered).toBe(13);
  });

  it("is not dragged up by a single outlier week", () => {
    const txns = steadySpending(7_000, 1, 91);
    txns.push({ date: toISODate(new Date(2026, 7, 28)), amount_cents: -90_000 }); // one-off repair
    const withOutlier = computeSpendingBaseline(txns, today)!;
    expect(withOutlier.dailySpendCents).toBe(7_000); // median week unchanged
  });

  it("does not collapse to zero for someone who shops every few days", () => {
    // $150 every 3 days: a median of DAILY totals would be $0; weekly windows must not be.
    const b = computeSpendingBaseline(steadySpending(15_000, 3, 91), today)!;
    expect(b.dailySpendCents).toBeGreaterThan(4_000);
  });

  it("caps weeksCovered by the history actually present", () => {
    const b = computeSpendingBaseline(steadySpending(7_000, 1, 21), today)!;
    expect(b.weeksCovered).toBe(3);
  });

  it("excludes today's partial day from every window", () => {
    const quiet = steadySpending(7_000, 1, 91);
    const withToday = [...quiet, { date: toISODate(today), amount_cents: -500_000 }];
    expect(computeSpendingBaseline(withToday, today)?.dailySpendCents).toBe(
      computeSpendingBaseline(quiet, today)?.dailySpendCents
    );
  });

  it("gates usability on sample size and coverage", () => {
    expect(baselineIsUsable(null)).toBe(false);
    expect(baselineIsUsable({ dailySpendCents: 1_000, txCount: 5, weeksCovered: 13 })).toBe(false);
    expect(baselineIsUsable({ dailySpendCents: 1_000, txCount: 50, weeksCovered: 2 })).toBe(false);
    expect(baselineIsUsable({ dailySpendCents: 1_000, txCount: 50, weeksCovered: 6 })).toBe(true);
  });
});

describe("deriveNextActions anchors", () => {
  const today = new Date(2026, 7, 1);
  const base = projectCashFlow({
    startingBalanceCents: 5_000_000, startDate: "2026-08-01", days: 30, events: [], dailySpendCents: 2_000,
  });

  it("points scheduling income at the rules panel", () => {
    const a = deriveNextActions(base, { hasIncomeRule: false, detectedCount: 0, dailyOutflowCents: 2_000, today });
    expect(a.find((x) => x.key === "add_income")?.anchor).toBe("rules");
  });

  it("points detected charges at the calendar", () => {
    const a = deriveNextActions(base, { hasIncomeRule: true, detectedCount: 2, dailyOutflowCents: 2_000, today });
    expect(a.find((x) => x.key === "confirm_detected")?.anchor).toBe("detected");
  });

  it("points a surplus at the payoff flow only when debt exists", () => {
    const withDebt = deriveNextActions(base, {
      hasIncomeRule: true, detectedCount: 0, dailyOutflowCents: 2_000, today,
      topDebt: { name: "Visa", balanceCents: 100_000 },
    });
    expect(withDebt.find((x) => x.key === "surplus")?.anchor).toBe("payoff");
    const noDebt = deriveNextActions(base, {
      hasIncomeRule: true, detectedCount: 0, dailyOutflowCents: 2_000, today, topDebt: null,
    });
    expect(noDebt.find((x) => x.key === "surplus")?.anchor).toBeUndefined();
  });
});

describe("summarizePlanned", () => {
  it("returns zeros for an empty window", () => {
    expect(summarizePlanned([])).toEqual({ plannedIncomeCents: 0, plannedPaymentsCents: 0, unplannedCents: 0, depositCount: 0, billCount: 0 });
  });
  it("sums deposits and bills separately and reports what is left", () => {
    const s = summarizePlanned([event("2026-09-01", 320_000), event("2026-09-05", -150_000, "rent"), event("2026-09-12", -64_000, "car"), event("2026-09-15", 0, "zero")]);
    expect(s).toEqual({ plannedIncomeCents: 320_000, plannedPaymentsCents: 214_000, unplannedCents: 106_000, depositCount: 1, billCount: 2 });
  });
  it("goes negative when bills exceed planned income", () => {
    expect(summarizePlanned([event("2026-09-01", 100_000), event("2026-09-02", -150_000, "x")]).unplannedCents).toBe(-50_000);
  });
});
