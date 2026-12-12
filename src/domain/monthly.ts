import type { IsoDate } from './dates.ts'
import type { Cents } from './money.ts'
import type { BudgetRecord } from './records.ts'

/** One line item shown in the monthly check. */
export interface MonthlyLine {
  id: number
  type: 'income' | 'expense'
  title: string
  amount: Cents
  completed: boolean
  dateFrom: IsoDate
  dateTo: IsoDate
}

/** Result of the monthly summary. */
export interface MonthlySummary {
  incomes: MonthlyLine[]
  expenses: MonthlyLine[]
  /** Total incomes (sum). */
  incomeTotal: Cents
  /** Total expenses (sum). */
  expenseTotal: Cents
  /** Incomes minus expenses. */
  balance: Cents
}

/** Return true when `date` falls within the month identified by `monthKey`. */
function isInMonth(date: IsoDate, monthKey: string): boolean {
  return date.slice(0, 7) === monthKey
}

/**
 * Group records that belong to a given month (by dateFrom), separated into
 * incomes and expenses. Both completed and planned records are shown.
 * Records are sorted by dateFrom, then completed rows last within the same kind.
 */
export function monthlySummary(records: BudgetRecord[], monthKey: string): MonthlySummary {
  const byMonth = records.filter((r) => isInMonth(r.dateFrom, monthKey))

  const incomes: MonthlyLine[] = []
  const expenses: MonthlyLine[] = []

  for (const r of byMonth) {
    const line: MonthlyLine = {
      id: r.id,
      type: r.type,
      title: r.title,
      amount: r.amount,
      completed: r.completed,
      dateFrom: r.dateFrom,
      dateTo: r.dateTo,
    }
    if (r.type === 'income') incomes.push(line)
    else expenses.push(line)
  }

  // Sort by date, completed last
  const sortLines = (list: MonthlyLine[]) =>
    list.sort((a, b) => {
      const da = a.dateFrom < b.dateFrom ? -1 : a.dateFrom > b.dateFrom ? 1 : 0
      if (da !== 0) return da
      return a.completed === b.completed ? 0 : a.completed ? 1 : -1
    })

  sortLines(incomes)
  sortLines(expenses)

  const incomeTotal = incomes.reduce((sum, r) => sum + r.amount, 0)
  const expenseTotal = expenses.reduce((sum, r) => sum + r.amount, 0)

  return { incomes, expenses, incomeTotal, expenseTotal, balance: incomeTotal - expenseTotal }
}
