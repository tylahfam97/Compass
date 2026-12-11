import { getDb } from "./db";
import type { SecurityType, InvestmentHealthScore } from "./types";
import { AVG_US_MARKET_RETURN_PCT, scoreGrade } from "./benchmarks";
import { toISODate } from "./forecast";

/**
 * SQL predicate selecting each investment ACCOUNT's own most recent holdings snapshot.
 *
 * Every investment account is on its own statement schedule - a 401(k) files quarterly while a
 * brokerage files monthly - so "what I own right now" is the union of each account's latest
 * snapshot, NOT the rows matching one shared `MAX(as_of_date)`. Resolving that date once across
 * a whole profile silently drops every account that didn't happen to file a statement on that
 * exact date (import one monthly brokerage statement and an entire quarterly 401(k) vanishes).
 *
 * Requires the `holdings` table to be aliased `h`. Pass `capped` to bound the snapshot at a
 * date (for historical points in time) - that adds one trailing `?` parameter to the query.
 */
export function latestHoldingPerAccount(capped = false): string {
  return `h.as_of_date = (SELECT MAX(h2.as_of_date) FROM holdings h2
            WHERE h2.account_id = h.account_id${capped ? " AND h2.as_of_date <= ?" : ""})`;
}

/** Net worth broken into its components. `debtCents` and `loanDebtCents` are <= 0 (credit
 *  card / loan balances are stored negative), so
 *  netWorthCents = liquid + debt + loanDebt + investment. */
export interface NetWorthSnapshot {
  liquidCents: number;
  debtCents: number;
  /** Loan account balances - kept separate from `debtCents` (credit cards) since loans are a
   *  distinct feature (Loan Dashboard) with their own optional net-worth-inclusion toggle
   *  (hidden_from_dashboard), even though both are folded into netWorthCents the same way. */
  loanDebtCents: number;
  investmentCents: number;
  netWorthCents: number;
}

/** A profile's investment return, computed from cost basis vs. market value
 *  of its latest portfolio snapshot. `annualizedReturnPct` is null unless at
 *  least some holdings carry a trade date to estimate an average holding period. */
export interface InvestmentReturn {
  absoluteReturnPct: number | null;
  annualizedReturnPct: number | null;
  hasCostBasis: boolean;
}

export interface TopRoiHolding {
  description: string;
  symbol: string | null;
  roiPct: number;
  marketValueCents: number;
}

/** ROI% for a single holding (or aggregated group). Null if cost basis is unavailable/zero. */
export function holdingRoiPct(marketValueCents: number | null, costBasisCents: number | null): number | null {
  if (costBasisCents === null || costBasisCents === 0 || marketValueCents === null) return null;
  return ((marketValueCents - costBasisCents) / costBasisCents) * 100;
}

/** Units held across rows (shares, coins); null unless every row reports a positive count. */
function totalUnits(rows: { shares: number | null }[]): number | null {
  if (rows.some((r) => r.shares === null || r.shares <= 0)) return null;
  return rows.reduce((s, r) => s + (r.shares ?? 0), 0);
}

/**
 * Computes a net-worth snapshot for one or more profiles: liquid cash (checking
 * accounts), debt (credit card balances, stored negative), and investment
 * holdings (latest snapshot). Pass `asOfDate` to reconstruct a historical
 * snapshot (all lookups are capped to that date, inclusive).
 */
export async function computeNetWorth(profileIds: number[], asOfDate?: string): Promise<NetWorthSnapshot> {
  if (profileIds.length === 0) return { liquidCents: 0, debtCents: 0, loanDebtCents: 0, investmentCents: 0, netWorthCents: 0 };
  const db = await getDb();
  const ph = profileIds.map(() => "?").join(",");

  // Latest balance per checking/credit/loan account, optionally capped at asOfDate.
  // Note: the date-filter "?" appears textually before the profile-id "?"s below
  // (it's inside the correlated subquery, which is in the SELECT list), so it
  // must be the first bound parameter.
  const dateFilter = asOfDate ? "AND t.date <= ?" : "";
  const balParams = asOfDate ? [asOfDate, ...profileIds] : [...profileIds];
  const balRows = await db.select<{ account_type: string; balance_cents: number | null }[]>(
    `SELECT a.account_type,
       (SELECT t.balance_cents FROM transactions t WHERE t.account_id=a.id AND t.balance_cents IS NOT NULL ${dateFilter}
        ORDER BY t.date DESC, t.id DESC LIMIT 1) as balance_cents
     FROM accounts a WHERE a.profile_id IN (${ph}) AND a.account_type IN ('checking','credit','loan') AND a.hidden_from_dashboard=0`,
    balParams
  );
  let liquidCents = 0, debtCents = 0, loanDebtCents = 0;
  for (const row of balRows) {
    if (row.balance_cents === null) continue;
    if (row.account_type === "credit") debtCents += row.balance_cents;
    else if (row.account_type === "loan") loanDebtCents += row.balance_cents;
    else liquidCents += row.balance_cents;
  }

  // Latest holdings snapshot total, optionally capped at asOfDate. The "latest as_of_date" is
  // resolved separately FOR EACH ACCOUNT - see `latestHoldingPerAccount`.
  const invParams = asOfDate ? [...profileIds, asOfDate] : [...profileIds];
  const [invRow] = await db.select<{ total: number | null }[]>(
    `SELECT SUM(h.market_value_cents) as total FROM holdings h
     WHERE h.profile_id IN (${ph}) AND ${latestHoldingPerAccount(!!asOfDate)}`,
    invParams
  );
  const investmentCents = invRow?.total ?? 0;

  return {
    liquidCents,
    debtCents,
    loanDebtCents,
    investmentCents,
    netWorthCents: liquidCents + debtCents + loanDebtCents + investmentCents,
  };
}

/** Returns a month-by-month net worth history (oldest first) for a sparkline/trend,
 *  including the full Liquid/Investments/Debt breakdown for each month so a
 *  chart click can reveal detail without an extra query. */
export async function getNetWorthHistory(
  profileIds: number[],
  months = 12
): Promise<{ month: string; netWorthCents: number; liquidCents: number; debtCents: number; loanDebtCents: number; investmentCents: number }[]> {
  if (profileIds.length === 0) return [];
  const now = new Date();
  const points: { month: string; cutoff: string }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const isCurrent = i === 0;
    const cutoff = isCurrent
      ? toISODate(now)
      : toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 0)); // last day of that month
    points.push({ month: monthLabel, cutoff });
  }
  const snapshots = await Promise.all(points.map((p) => computeNetWorth(profileIds, p.cutoff)));
  return points.map((p, i) => ({
    month: p.month,
    netWorthCents: snapshots[i].netWorthCents,
    liquidCents: snapshots[i].liquidCents,
    debtCents: snapshots[i].debtCents,
    loanDebtCents: snapshots[i].loanDebtCents,
    investmentCents: snapshots[i].investmentCents,
  }));
}

/**
 * Estimates the portfolio's return using each account's latest snapshot: absolute return is
 * (market value - cost basis) / cost basis; annualized return additionally requires at least
 * some holdings to carry a trade date (used to estimate a cost-basis-weighted average holding
 * period).
 *
 * Holdings are grouped first (matching how the Investments page groups lots, by security type
 * + symbol/description, per account) since some statement formats (e.g. a 401(k)) never report a real cost
 * basis at all - only ever a period's ending balance. Those groups fall back to comparing
 * their OWN earliest tracked snapshot against the latest one, rescaled to the current unit count
 * so contributions are not counted as growth (units must be known on both snapshots), so they
 * still contribute once at least two snapshots exist rather than being silently excluded from
 * Investment Health forever. A holding imported for the first time
 * (no earlier snapshot yet) has no baseline to compare against and is skipped until its next
 * statement is imported. A group missing from its account's latest snapshot was sold and is
 * skipped (its older rows only ever serve as a baseline while it is still held).
 */
export async function computeInvestmentReturn(profileIds: number[]): Promise<InvestmentReturn> {
  if (profileIds.length === 0) return { absoluteReturnPct: null, annualizedReturnPct: null, hasCostBasis: false };
  const db = await getDb();
  const ph = profileIds.map(() => "?").join(",");
  const allRows = await db.select<{
    account_id: number; security_type: SecurityType; symbol: string | null; description: string; as_of_date: string;
    cost_basis_cents: number | null; market_value_cents: number | null; trade_date: string | null; shares: number | null;
  }[]>(
    `SELECT h.account_id, h.security_type, h.symbol, h.description, h.as_of_date, h.cost_basis_cents, h.market_value_cents, h.trade_date, h.shares
     FROM holdings h WHERE h.profile_id IN (${ph})`,
    [...profileIds]
  );
  if (allRows.length === 0) return { absoluteReturnPct: null, annualizedReturnPct: null, hasCostBasis: false };

  const acctLatest = new Map<number, string>();
  const byGroup = new Map<string, typeof allRows>();
  for (const r of allRows) {
    const prev = acctLatest.get(r.account_id);
    if (!prev || r.as_of_date > prev) acctLatest.set(r.account_id, r.as_of_date);
    const key = `${r.account_id}|${r.security_type}|${r.symbol ?? r.description}`;
    const arr = byGroup.get(key);
    if (arr) arr.push(r); else byGroup.set(key, [r]);
  }

  let totalCost = 0, totalMv = 0, weightedDays = 0;
  const today = Date.now();

  for (const rows of byGroup.values()) {
    const latestDate = rows.reduce((max, r) => (r.as_of_date > max ? r.as_of_date : max), rows[0].as_of_date);
    if (latestDate !== acctLatest.get(rows[0].account_id)) continue; // sold: absent from its account's latest snapshot
    const latestRows = rows.filter((r) => r.as_of_date === latestDate);
    const latestMv = latestRows.reduce((s, r) => s + (r.market_value_cents ?? 0), 0);
    // A lot with no value on file (a statement row without a readable value) has no knowable
    // gain either; reading its missing value as $0 would report a total loss. A measured $0 counts.
    const latestCostRows = latestRows.filter((r) => r.cost_basis_cents !== null && r.cost_basis_cents !== 0 && r.market_value_cents !== null);
    const latestCost = latestCostRows.reduce((s, r) => s + (r.cost_basis_cents ?? 0), 0);

    if (latestCost > 0) {
      // Real cost basis available for this holding - use it directly, weighted by trade date.
      // Compare it only with the value of the SAME lots: a lot with no cost basis has no knowable
      // gain, and adding its value against another lot's cost would invent one.
      totalCost += latestCost;
      totalMv += latestCostRows.reduce((s, r) => s + (r.market_value_cents ?? 0), 0);
      for (const r of latestCostRows) {
        if (!r.trade_date) continue;
        const days = (today - new Date(r.trade_date).getTime()) / 86_400_000;
        if (days > 0) weightedDays += days * (r.cost_basis_cents ?? 0);
      }
      continue;
    }

    // No real cost basis for this holding - fall back to its own earliest tracked snapshot as a
    // baseline for PRICE movement only. New contributions raise market value too, and counting
    // them as return invents profit (a 401(k) that doubles from deposits is not up 100%). So the
    // baseline is rescaled to today's unit count, using the earliest snapshot that reports units;
    // without units on both ends the change can't be split into price vs. contributions and the
    // holding is skipped.
    // ponytail: every change in units is treated as money added, so a split or a reinvested
    // distribution reads as price change only; use investment_activity (buy/reinvest) rows if
    // statements start carrying them for these holdings.
    // A latest row with no value on file leaves the holding's change unknown, not a loss, so the
    // holding is skipped too.
    if (latestRows.some((r) => r.market_value_cents === null)) continue;
    const latestUnits = totalUnits(latestRows);
    const baseDate = [...new Set(rows.map((r) => r.as_of_date))]
      .filter((d) => d < latestDate && totalUnits(rows.filter((r) => r.as_of_date === d)) !== null)
      .sort()[0];
    if (!baseDate || latestUnits === null) continue;
    const baseRows = rows.filter((r) => r.as_of_date === baseDate);
    const baseMv = baseRows.reduce((s, r) => s + (r.market_value_cents ?? 0), 0);
    if (baseMv <= 0) continue;
    const baseline = baseMv * (latestUnits / totalUnits(baseRows)!);

    totalCost += baseline;
    totalMv += latestMv;
    const days = (today - new Date(baseDate).getTime()) / 86_400_000;
    if (days > 0) weightedDays += days * baseline;
  }

  if (totalCost <= 0) return { absoluteReturnPct: null, annualizedReturnPct: null, hasCostBasis: false };

  const absoluteReturnPct = ((totalMv - totalCost) / totalCost) * 100;
  const avgHoldingDays = weightedDays > 0 ? weightedDays / totalCost : null;
  let annualizedReturnPct: number | null = null;
  if (avgHoldingDays && avgHoldingDays >= 30 && totalMv > 0) {
    const growthMultiple = totalMv / totalCost;
    annualizedReturnPct = (Math.pow(growthMultiple, 365 / avgHoldingDays) - 1) * 100;
  }
  return { absoluteReturnPct, annualizedReturnPct, hasCostBasis: true };
}

/**
 * Returns the top holdings by ROI% within each security-type section, from
 * every profile's latest snapshot combined. Holdings are grouped by
 * symbol/description (summing across lots) before ranking, matching how the
 * Investments page groups holdings. Holdings without cost basis are excluded.
 */
export async function getTopRoiHoldings(
  profileIds: number[],
  limitPerSection = 3
): Promise<Partial<Record<SecurityType, TopRoiHolding[]>>> {
  if (profileIds.length === 0) return {};
  const db = await getDb();
  const ph = profileIds.map(() => "?").join(",");
  const rows = await db.select<{
    security_type: SecurityType; description: string; symbol: string | null;
    cost_basis_cents: number | null; market_value_cents: number | null;
  }[]>(
    `SELECT h.security_type, h.description, h.symbol, h.cost_basis_cents, h.market_value_cents FROM holdings h
     WHERE h.profile_id IN (${ph})
       AND ${latestHoldingPerAccount()}`,
    [...profileIds]
  );

  const groups = new Map<string, { securityType: SecurityType; description: string; symbol: string | null; costBasis: number; marketValue: number }>();
  for (const r of rows) {
    if (!r.cost_basis_cents) continue; // null or 0: unknown, as in holdingRoiPct
    const key = `${r.security_type}|${r.symbol ?? r.description}`;
    const g = groups.get(key) ?? { securityType: r.security_type, description: r.description, symbol: r.symbol, costBasis: 0, marketValue: 0 };
    g.costBasis += r.cost_basis_cents;
    g.marketValue += r.market_value_cents ?? 0;
    groups.set(key, g);
  }

  const bySection = new Map<SecurityType, TopRoiHolding[]>();
  for (const g of groups.values()) {
    const roi = holdingRoiPct(g.marketValue, g.costBasis);
    if (roi === null) continue;
    const list = bySection.get(g.securityType) ?? [];
    list.push({ description: g.description, symbol: g.symbol, roiPct: roi, marketValueCents: g.marketValue });
    bySection.set(g.securityType, list);
  }

  const result: Partial<Record<SecurityType, TopRoiHolding[]>> = {};
  for (const [type, list] of bySection) {
    result[type] = list.sort((a, b) => b.roiPct - a.roiPct).slice(0, limitPerSection);
  }
  return result;
}

/**
 * Standalone Investment Health score (0-100), benchmarked against the long-run
 * average U.S. stock market real return rather than folded into the main
 * Health Score. Prefers the annualized return when available (requires trade
 * dates), falling back to the absolute return otherwise.
 * Returns hasData=false when the profile(s) have no holdings with a cost basis.
 */
export async function computeInvestmentHealthScore(profileIds: number[]): Promise<InvestmentHealthScore> {
  const benchmarkPct = AVG_US_MARKET_RETURN_PCT;
  const investmentReturn = await computeInvestmentReturn(profileIds);
  if (!investmentReturn.hasCostBasis) {
    const none = scoreGrade(0);
    return { score: 0, hasData: false, grade: none.grade, label: none.label, color: none.color, tone: none.tone, detail: "", returnPct: null, benchmarkPct };
  }

  const returnPct = investmentReturn.annualizedReturnPct ?? investmentReturn.absoluteReturnPct;
  const diff = (returnPct ?? 0) - benchmarkPct;

  let score: number;
  if (diff >= 3) score = 100;
  else if (diff >= 0) score = 85;
  else if (diff >= -3) score = 65;
  else if ((returnPct ?? 0) >= 0) score = 45;
  else score = 25;

  const { grade, label, color, tone } = scoreGrade(score);
  const kind = investmentReturn.annualizedReturnPct !== null ? "annualized" : "absolute";
  const detail = `${(returnPct ?? 0) >= 0 ? "+" : ""}${(returnPct ?? 0).toFixed(1)}% ${kind} against the long-run market average of about ${benchmarkPct}% a year`;

  return { score, hasData: true, grade, label, color, tone, detail, returnPct: returnPct ?? null, benchmarkPct };
}
