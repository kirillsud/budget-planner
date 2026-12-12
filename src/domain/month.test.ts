import { describe, expect, it } from 'vitest'
import { monthSummary } from './month.ts'
import type { BudgetRecord } from './records.ts'

let nextId = 1
function rec(
  type: BudgetRecord['type'],
  amount: number,
  dateFrom: string,
  extra: Partial<BudgetRecord> = {},
): BudgetRecord {
  return {
    id: nextId++,
    type,
    title: `${type} ${amount}`,
    amount,
    dateFrom,
    dateTo: dateFrom,
    completed: false,
    ...extra,
  }
}

describe('monthSummary', () => {
  it('sums incomes and expenses and returns incomes minus expenses', () => {
    const s = monthSummary(
      [
        rec('income', 100_000, '2026-12-05'),
        rec('income', 5_050, '2026-12-20'),
        rec('expense', 30_000, '2026-12-10'),
        rec('expense', 1_001, '2026-12-11'),
      ],
      '2026-12',
    )
    expect(s).toMatchObject({ incomeTotal: 105_050, expenseTotal: 31_001, net: 74_049 })
    expect(s.incomes).toHaveLength(2)
    expect(s.expenses).toHaveLength(2)
  })

  it('counts completed and planned records alike', () => {
    const s = monthSummary(
      [rec('income', 500, '2026-12-01', { completed: true }), rec('income', 200, '2026-12-02')],
      '2026-12',
    )
    expect(s.incomeTotal).toBe(700)
  })

  it('assigns a record to the month of dateFrom, not dateTo', () => {
    const spanning = rec('expense', 900, '2026-11-28', { dateTo: '2026-12-03' })
    expect(monthSummary([spanning], '2026-11').expenseTotal).toBe(900)
    expect(monthSummary([spanning], '2026-12').expenseTotal).toBe(0)
  })

  it('takes month boundaries and year changes exactly', () => {
    const records = [
      rec('income', 1, '2026-11-30'),
      rec('income', 2, '2026-12-01'),
      rec('income', 4, '2026-12-31'),
      rec('income', 8, '2027-01-01'),
    ]
    expect(monthSummary(records, '2026-12').incomeTotal).toBe(6)
    expect(monthSummary(records, '2027-01').incomeTotal).toBe(8)
  })

  it('sorts by date, then by id', () => {
    const late = rec('expense', 1, '2026-12-20')
    const second = rec('expense', 2, '2026-12-10')
    const first = rec('expense', 3, '2026-12-10')
    const early = rec('expense', 4, '2026-12-02')
    expect(monthSummary([late, second, first, early], '2026-12').expenses).toEqual([early, second, first, late])
  })

  it('does not change its input', () => {
    const records = [rec('expense', 1, '2026-12-20'), rec('expense', 2, '2026-12-01')]
    const copy = [...records]
    monthSummary(records, '2026-12')
    expect(records).toEqual(copy)
  })

  it('is all zero for a month without records, and net is negative when spending is larger', () => {
    expect(monthSummary([], '2026-12')).toEqual({
      month: '2026-12',
      incomes: [],
      expenses: [],
      incomeTotal: 0,
      expenseTotal: 0,
      net: 0,
    })
    expect(monthSummary([rec('expense', 300, '2026-12-01'), rec('income', 100, '2026-12-02')], '2026-12').net).toBe(
      -200,
    )
  })
})
