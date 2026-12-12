import type { BudgetRecord } from './records.ts'
import { monthKey } from './dates.ts'
import type { Cents } from './money.ts'

/** Everything for one calendar month: its records plus the sums. */
export interface MonthSummary {
  /** Records of the month, sorted by dateFrom then id. Includes planned (not completed) records. */
  records: BudgetRecord[]
  /** Sum of all income amounts (completed and not). */
  income: Cents
  /** Sum of all expense amounts (completed and not). */
  expenses: Cents
  /** net = income - expenses. */
  net: Cents
}

/**
 * Records of the month: the ones whose dateFrom falls in it (a record belongs to a
 * month by dateFrom; planned and completed records both count). Daily expenses
 * (settings.dailyExpenses) are not part of the records and are never touched.
 */
export function monthSummary(records: BudgetRecord[], month: string): MonthSummary {
  const inMonth = records.filter((r) => monthKey(r.dateFrom) === month)
  inMonth.sort((a, b) => {
    if (a.dateFrom !== b.dateFrom) return a.dateFrom < b.dateFrom ? -1 : 1
    return a.id - b.id
  })
  let income = 0
  let expenses = 0
  for (const r of inMonth) {
    if (r.type === 'income') income += r.amount
    else expenses += r.amount
  }
  return { records: inMonth, income, expenses, net: income - expenses }
}
