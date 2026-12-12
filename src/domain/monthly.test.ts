import { describe, expect, test } from 'vitest'
import { monthlyTotals, getMonthsFromRecords, previousMonthKey, nextMonthKey, monthKeyToDate } from './monthly.ts'
import { type BudgetRecord } from './records.ts'

describe('monthly', () => {
  test('monthlyTotals: calculates income and expenses for a month', () => {
    const records: BudgetRecord[] = [
      { id: 1, type: 'income', title: 'Salary', amount: 100000, dateFrom: '2026-11-01', dateTo: '2026-11-30', completed: false },
      { id: 2, type: 'expense', title: 'Rent', amount: 50000, dateFrom: '2026-11-01', dateTo: '2026-11-30', completed: false },
      { id: 3, type: 'income', title: 'Bonus', amount: 20000, dateFrom: '2026-10-01', dateTo: '2026-10-31', completed: false },
      { id: 4, type: 'expense', title: 'Groceries', amount: 30000, dateFrom: '2026-11-15', dateTo: '2026-11-15', completed: true },
    ]

    const result = monthlyTotals(records, '2026-11-01')
    expect(result).toEqual({ income: 100000, expense: 80000 })
  })

  test('monthlyTotals: includes completed and incomplete records', () => {
    const records: BudgetRecord[] = [
      { id: 1, type: 'income', title: 'Salary', amount: 100000, dateFrom: '2026-12-01', dateTo: '2026-12-31', completed: true },
      { id: 2, type: 'expense', title: 'Rent', amount: 50000, dateFrom: '2026-12-01', dateTo: '2026-12-31', completed: false },
    ]

    const result = monthlyTotals(records, '2026-12-01')
    expect(result).toEqual({ income: 100000, expense: 50000 })
  })

  test('monthlyTotals: returns zero when no records in month', () => {
    const records: BudgetRecord[] = [
      { id: 1, type: 'income', title: 'Salary', amount: 100000, dateFrom: '2026-11-01', dateTo: '2026-11-30', completed: false },
    ]

    const result = monthlyTotals(records, '2026-12-01')
    expect(result).toEqual({ income: 0, expense: 0 })
  })

  test('getMonthsFromRecords: extracts unique months from records', () => {
    const records: BudgetRecord[] = [
      { id: 1, type: 'income', title: 'Salary', amount: 100000, dateFrom: '2026-11-01', dateTo: '2026-11-30', completed: false },
      { id: 2, type: 'expense', title: 'Rent', amount: 50000, dateFrom: '2026-12-01', dateTo: '2026-12-31', completed: false },
      { id: 3, type: 'income', title: 'Bonus', amount: 20000, dateFrom: '2026-11-15', dateTo: '2026-11-20', completed: false },
    ]

    const months = getMonthsFromRecords(records)
    expect(months).toEqual(['2026-11', '2026-12'])
  })

  test('previousMonthKey: calculates previous month', () => {
    expect(previousMonthKey('2026-12')).toBe('2026-11')
    expect(previousMonthKey('2026-01')).toBe('2025-12')
    expect(previousMonthKey('2025-03')).toBe('2025-02')
  })

  test('nextMonthKey: calculates next month', () => {
    expect(nextMonthKey('2026-11')).toBe('2026-12')
    expect(nextMonthKey('2026-12')).toBe('2027-01')
    expect(nextMonthKey('2025-02')).toBe('2025-03')
  })

  test('monthKeyToDate: converts month key to date', () => {
    expect(monthKeyToDate('2026-11')).toBe('2026-11-01')
    expect(monthKeyToDate('2026-01')).toBe('2026-01-01')
  })
})
