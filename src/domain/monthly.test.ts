import { describe, expect, it } from 'vitest'
import type { BudgetRecord } from './records.ts'
import { monthlySummary } from './monthly.ts'

let nextId = 1
function rec(type: BudgetRecord['type'], amount: number, dateFrom: string): BudgetRecord {
  return { id: nextId++, type, title: `${type} ${amount}`, amount, dateFrom, dateTo: dateFrom, completed: false }
}

describe('monthlySummary', () => {
  it('filters records by month (dateFrom)', () => {
    const records = [
      rec('income', 50_000, '2026-10-01'),
      rec('expense', 3_000, '2026-10-05'),
      rec('expense', 2_000, '2026-11-01'), // not in October
    ]
    const sum = monthlySummary(records, '2026-10')
    expect(sum.incomeTotal).toBe(50_000)
    expect(sum.expenseTotal).toBe(3_000)
    expect(sum.balance).toBe(47_000)
  })

  it('includes both completed and planned records', () => {
    const records = [
      rec('income', 10_000, '2026-10-01'),
      { ...rec('income', 5_000, '2026-10-10'), completed: true },
      rec('expense', 4_000, '2026-10-15'),
      { ...rec('expense', 2_000, '2026-10-20'), completed: true },
    ]
    const sum = monthlySummary(records, '2026-10')
    expect(sum.incomeTotal).toBe(15_000)
    expect(sum.expenseTotal).toBe(6_000)
  })

  it('sorts by date ascending, completed last within the same date', () => {
    const records = [
      rec('income', 1_000, '2026-10-15'),
      { ...rec('income', 3_000, '2026-10-10'), completed: true },
      { ...rec('income', 2_000, '2026-10-10'), completed: false },
    ]
    const sum = monthlySummary(records, '2026-10')
    expect(sum.incomes.map((r) => [r.dateFrom, r.completed])).toEqual([
      ['2026-10-10', false],
      ['2026-10-10', true],
      ['2026-10-15', false],
    ])
  })

  it('returns empty for a month with no records', () => {
    const sum = monthlySummary([], '2026-12')
    expect(sum.incomeTotal).toBe(0)
    expect(sum.expenseTotal).toBe(0)
    expect(sum.balance).toBe(0)
    expect(sum.incomes).toHaveLength(0)
    expect(sum.expenses).toHaveLength(0)
  })

  it('excludes dailyExpenses (records not affected by settings.dailyExpenses)', () => {
    const records = [rec('expense', 1_000, '2026-10-05')]
    const sum = monthlySummary(records, '2026-10')
    // dailyExpenses are stored in settings, not as records, so only explicit records count
    expect(sum.expenseTotal).toBe(1_000)
  })

  it('handles records spanning the month (dateFrom in month)', () => {
    const records = [rec('expense', 9_000, '2026-10-01')] // spans full October via period
    const sum = monthlySummary(records, '2026-10')
    expect(sum.expenseTotal).toBe(9_000)
  })

  it('does not include records from adjacent months', () => {
    const records = [
      rec('income', 50_000, '2026-09-30'),
      rec('income', 60_000, '2026-10-01'),
      rec('income', 70_000, '2026-11-01'),
    ]
    const oct = monthlySummary(records, '2026-10')
    expect(oct.incomeTotal).toBe(60_000)

    const nov = monthlySummary(records, '2026-11')
    expect(nov.incomeTotal).toBe(70_000)
  })
})
