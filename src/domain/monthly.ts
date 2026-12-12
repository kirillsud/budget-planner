import { monthKey, type IsoDate } from './dates.ts'
import { signedAmount, type BudgetRecord } from './records.ts'

/**
 * Calculate monthly totals for income and expenses.
 * Only includes records where dateFrom is in the target month.
 * Does not include dailyExpenses from settings.
 */
export function monthlyTotals(records: BudgetRecord[], targetMonth: IsoDate): { income: number; expense: number } {
  const monthKeyTarget = monthKey(targetMonth)
  let income = 0
  let expense = 0

  for (const record of records) {
    const recordMonth = monthKey(record.dateFrom)
    if (recordMonth !== monthKeyTarget) {
      continue
    }

    const amount = signedAmount(record)
    if (amount > 0) {
      income += amount
    } else {
      expense += -amount
    }
  }

  return { income, expense }
}

/**
 * Get all unique months from records based on dateFrom.
 * Returns sorted array of month keys (YYYY-MM).
 */
export function getMonthsFromRecords(records: BudgetRecord[]): string[] {
  const months = new Set<string>()
  for (const record of records) {
    months.add(monthKey(record.dateFrom))
  }
  return Array.from(months).sort()
}

/**
 * Get the current month key (YYYY-MM) from today's date.
 */
export function currentMonthKey(today: IsoDate): string {
  return monthKey(today)
}

/**
 * Get the previous month key (YYYY-MM).
 */
export function previousMonthKey(month: string): string {
  const [year, monthStr] = month.split('-').map(Number)
  let m = monthStr - 1
  let y = year
  if (m < 1) {
    m = 12
    y -= 1
  }
  return `${y}-${String(m).padStart(2, '0')}`
}

/**
 * Get the next month key (YYYY-MM).
 */
export function nextMonthKey(month: string): string {
  const [year, monthStr] = month.split('-').map(Number)
  let m = monthStr + 1
  let y = year
  if (m > 12) {
    m = 1
    y += 1
  }
  return `${y}-${String(m).padStart(2, '0')}`
}

/**
 * Convert month key (YYYY-MM) to a date string for display purposes.
 * Uses the 1st day of the month.
 */
export function monthKeyToDate(monthKey: string): IsoDate {
  return `${monthKey}-01`
}
