import type { BudgetRecord } from './records.ts'
import type { Cents } from './money.ts'

/**
 * Compute total income and expense amounts for records whose dateFrom belongs to the specified month.
 * The month key is in 'YYYY-MM' format.
 * Returns signed amounts: incomes positive, expenses negative.
 */
export function computeMonthlySummary(records: BudgetRecord[], monthKey: string): { incomes: Cents; expenses: Cents; total: Cents } {
  let incomes: Cents = 0
  let expenses: Cents = 0
  for (const r of records) {
    const m = r.dateFrom.slice(0, 7)
    if (m === monthKey) {
      if (r.type === 'income') incomes += r.amount
      else expenses += r.amount
    }
  }
  return { incomes, expenses, total: incomes - expenses }
}
