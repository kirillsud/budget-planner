import { beforeEach, describe, expect, it } from 'vitest'
import { monthSummary } from './month.ts'
import type { BudgetRecord } from './records.ts'

let nextId = 1
function rec(type: BudgetRecord['type'], amount: number, dateFrom: string, extra: Partial<BudgetRecord> = {}): BudgetRecord {
  return { id: nextId++, type, title: `${type} ${amount}`, amount, dateFrom, dateTo: dateFrom, completed: true, ...extra }
}

describe('monthSummary', () => {
  beforeEach(() => {
    nextId = 1
  })

  it('returns no records for an empty input', () => {
    expect(monthSummary([], '2026-10')).toEqual({ records: [], income: 0, expenses: 0, net: 0 })
  })

  it('keeps only records whose dateFrom is in the month', () => {
    const r = monthSummary([rec('income', 1000, '2026-10-05'), rec('expense', 500, '2026-09-30'), rec('income', 2000, '2026-11-01')], '2026-10')
    expect(r.records.map((x) => x.id)).toEqual([1])
  })

  it('includes a record whose period starts in the month even if it ends later', () => {
    const r = monthSummary([rec('expense', 900, '2026-10-31', { dateTo: '2026-11-02' })], '2026-10')
    expect(r.records.map((x) => x.id)).toEqual([1])
  })

  it('sums incomes, expenses and the net, including planned (not completed) records', () => {
    const r = monthSummary(
      [rec('income', 1000, '2026-10-05'), rec('expense', 500, '2026-10-01'), rec('income', 2000, '2026-10-01'), rec('expense', 700, '2026-10-05', { completed: false })],
      '2026-10',
    )
    expect(r.income).toBe(3000)
    expect(r.expenses).toBe(1200)
    expect(r.net).toBe(1800)
  })

  it('sorts by dateFrom then id', () => {
    const r = monthSummary([rec('income', 1000, '2026-10-05'), rec('expense', 500, '2026-10-01'), rec('income', 2000, '2026-10-01')], '2026-10')
    expect(r.records.map((x) => x.id)).toEqual([2, 3, 1])
  })
})
