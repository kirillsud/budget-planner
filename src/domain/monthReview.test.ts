type RecordType = {
  id: number;
  type: 'income' | 'expense';
  title: string;
  amount: number;
  dateFrom: string;
  dateTo: string;
  completed: boolean;
};

import { computeMonthlySummary } from './monthReview.ts'
import { test } from 'node:test'
import { strict as assert } from 'assert'

// Test for computeMonthlySummary

test('computeMonthlySummary correctly sums incomes and expenses for a month', () => {
  const records: RecordType[] = [
    { id: 1, type: 'income', title: 'Salary', amount: 100_00, dateFrom: '2026-12-01', dateTo: '2026-12-01', completed: true },
    { id: 2, type: 'expense', title: 'Rent', amount: 50_00, dateFrom: '2026-12-01', dateTo: '2026-12-01', completed: true },
    { id: 3, type: 'expense', title: 'Coffee', amount: 5_00, dateFrom: '2026-12-05', dateTo: '2026-12-05', completed: false },
    { id: 4, type: 'income', title: 'Bonus', amount: 20_00, dateFrom: '2026-11-15', dateTo: '2026-11-15', completed: true },
  ];

  const { incomes, expenses, total } = computeMonthlySummary(records, '2026-12')
  assert.equal(incomes, 100_00)
  assert.equal(expenses, 55_00)
  assert.equal(total, 45_00)
})