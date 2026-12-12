import { useState, useMemo } from 'react'
import { useI18n } from '../../i18n.ts'
import { useRecords, useSettings } from '../../data/queries.ts'
import { monthKey, addMonths, todayIso } from '../../domain/dates.ts'
import { computeMonthlySummary } from '../../domain/monthReview.ts'
import { Button, Card } from '../../components/ui.tsx'
import { money, shortDate } from '../../lib/format.ts'

export function MonthlyReviewPage() {
  const { t, locale } = useI18n()
  const settings = useSettings()
  const records = useRecords()

  const [selectedMonth, setSelectedMonth] = useState<string>(monthKey(todayIso()))

  const prevMonth = () => setSelectedMonth((m) => monthKey(addMonths(m + '-01', -1)))
  const nextMonth = () => setSelectedMonth((m) => monthKey(addMonths(m + '-01', 1)))

  if (settings.error || records.error) {
    const err = settings.error ?? records.error
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-4 p-4 pt-5 pb-32">
        <p role="alert" className="rounded-2xl bg-crit-soft p-4 text-crit-ink">
          {t('common.error', { message: err?.message ?? '' })}
        </p>
      </main>
    )
  }

  const monthRecords = useMemo(() =>
    records.data
      ?.filter((r) => r.dateFrom.slice(0, 7) === selectedMonth)
      .sort((a, b) => a.dateFrom.localeCompare(b.dateFrom))
      ?? [],
    [records.data, selectedMonth]
  );
  if (!settings.data || !records.data) return <div className="p-4">{t('common.loading')}</div>

  const { total } = computeMonthlySummary(records.data ?? [], selectedMonth)



  const incomeRecords = monthRecords.filter((r) => r.type === 'income')
  const expenseRecords = monthRecords.filter((r) => r.type === 'expense')

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4 pt-5 pb-32">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('month.title')}</h1>
        <div className="flex gap-2">
          <Button onClick={prevMonth} variant="secondary">
            {t('month.prev')}
          </Button>
          <Button onClick={nextMonth} variant="secondary">
            {t('month.next')}
          </Button>
        </div>
      </header>

      <section>
        <h2 className="text-xl font-semibold">{t('month.incomes')}</h2>
        {incomeRecords.length === 0 ? (
          <p className="text-muted">-</p>
        ) : (
          <Card className="mt-2 p-2">
            <ul className="m-0 list-none p-0">
              {incomeRecords.map((r) => (
                <li key={r.id} className="flex justify-between py-1">
                  <div>
                    <span className="font-medium">{r.title}</span> <br />
                    <span className="text-xs text-muted">
                      {shortDate(r.dateFrom, locale)} – {shortDate(r.dateTo, locale)}
                    </span>
                  </div>
                  <span className={`font-semibold ${r.completed ? 'opacity-50' : ''}`}> 
                    {money(r.amount, settings.data?.currency, locale, true)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">{t('month.expenses')}</h2>
        {expenseRecords.length === 0 ? (
          <p className="text-muted">-</p>
        ) : (
          <Card className="mt-2 p-2">
            <ul className="m-0 list-none p-0">
              {expenseRecords.map((r) => (
                <li key={r.id} className="flex justify-between py-1">
                  <div>
                    <span className="font-medium">{r.title}</span> <br />
                    <span className="text-xs text-muted">
                      {shortDate(r.dateFrom, locale)} – {shortDate(r.dateTo, locale)}
                    </span>
                  </div>
                  <span className={`font-semibold ${r.completed ? 'opacity-50' : ''}`}> 
                    {money(r.amount, settings.data?.currency, locale, true)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <Card className="mt-4 p-4 text-center">
        <h2 className="text-xl font-semibold">{t('month.total')}</h2>
        <p className="text-2xl font-bold">{money(total, settings.data?.currency, locale, true)}</p>
      </Card>
    </main>
  )
}
