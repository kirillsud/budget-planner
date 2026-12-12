import { monthKey } from './dates.ts'
import type { Cents } from './money.ts'
import type { BudgetRecord } from './records.ts'

export interface MonthSummary {
  /** "YYYY-MM" */
  month: string
  /** Records of the month by date_from, completed and planned, sorted by date. */
  incomes: BudgetRecord[]
  expenses: BudgetRecord[]
  incomeTotal: Cents
  expenseTotal: Cents
  /** incomeTotal − expenseTotal */
  net: Cents
}

function byDate(a: BudgetRecord, b: BudgetRecord): number {
  if (a.dateFrom !== b.dateFrom) return a.dateFrom < b.dateFrom ? -1 : 1
  return a.id - b.id
}

function sum(records: BudgetRecord[]): Cents {
  return records.reduce((total, r) => total + r.amount, 0)
}

/**
 * Money that came in and went out in one calendar month, from the records only.
 * A record belongs to the month of its `dateFrom`, whatever its period or status. The daily expenses
 * setting is not a record and is not part of it.
 */
export function monthSummary(records: readonly BudgetRecord[], month: string): MonthSummary {
  const inMonth = records.filter((r) => monthKey(r.dateFrom) === month).sort(byDate)
  const incomes = inMonth.filter((r) => r.type === 'income')
  const expenses = inMonth.filter((r) => r.type === 'expense')
  const incomeTotal = sum(incomes)
  const expenseTotal = sum(expenses)
  return { month, incomes, expenses, incomeTotal, expenseTotal, net: incomeTotal - expenseTotal }
}
