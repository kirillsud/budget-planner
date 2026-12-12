import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { monthKey, todayIso, type IsoDate } from '../../domain/dates.ts'
import { monthlyTotals, previousMonthKey, nextMonthKey, monthKeyToDate } from '../../domain/monthly.ts'
import { type BudgetRecord, type BudgetSettings } from '../../domain/records.ts'
import { useRecords, useSettings } from '../../data/queries.ts'
import { useI18n } from '../../i18n.ts'
import { money, monthTitle } from '../../lib/format.ts'
import { Button, Card, Spinner } from '../../components/ui.tsx'
import type { Locale } from '../../i18n.ts'

export function MonthPage() {
  const { t, locale } = useI18n()
  const settings = useSettings()
  const records = useRecords()

  if (settings.error || records.error) {
    const err = settings.error ?? records.error
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
        <p role="alert" className="rounded-2xl bg-crit-soft p-4 text-crit-ink">
          {t('common.error', { message: err?.message ?? '' })}
        </p>
        <Button onClick={() => (settings.error ? settings.refetch() : records.refetch())}>{t('common.retry')}</Button>
      </main>
    )
  }
  if (!settings.data || !records.data) return <Spinner label={t('common.loading')} />
  return <MonthView settings={settings.data} records={records.data} locale={locale} />
}

function MonthView({ settings, records, locale }: { settings: BudgetSettings; records: BudgetRecord[]; locale: Locale }) {
  const { t } = useI18n()
  const today = todayIso()
  const cur = settings.currency

  // Get current month from URL or use today's month
  const search = new URLSearchParams(window.location.search)
  const monthParam = search.get('month')
  const targetMonth: IsoDate = monthParam ? monthKeyToDate(monthParam) : today

  const { income, expense, total } = useMemo(() => {
    const totals = monthlyTotals(records, targetMonth)
    return {
      income: totals.income,
      expense: totals.expense,
      total: totals.income - totals.expense,
    }
  }, [records, targetMonth])

  const monthDate = monthKeyToDate(monthKey(targetMonth))
  const monthName = monthTitle(monthDate, locale, Number(targetMonth.slice(0, 4)))

  const prevMonth = previousMonthKey(monthKey(targetMonth))
  const nextMonth = nextMonthKey(monthKey(targetMonth))

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-5 pb-32">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('month.title')}</h1>
        <Link
          to="/"
          aria-label={t('common.back')}
          className="flex size-11 items-center justify-center rounded-full border border-line bg-card text-ink"
        >
          <span className="text-xl">←</span>
        </Link>
      </header>

      <Card className="flex flex-col gap-4 px-4 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('month.income')}</h2>
          <span className="text-xl font-bold text-accent">{money(income, cur, locale)}</span>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('month.expense')}</h2>
          <span className="text-xl font-bold text-ink">{money(expense, cur, locale)}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-line-soft">
          <h2 className="text-lg font-semibold">{t('month.total')}</h2>
          <span className={`text-xl font-bold ${total >= 0 ? 'text-accent' : 'text-crit'}`}>
            {money(total, cur, locale)}
          </span>
        </div>
      </Card>

      <div className="flex justify-between gap-2">
        <Link
          to="/month"
          search={(prev) => ({ ...prev, month: prevMonth })}
          className="flex-1"
        >
          <Button variant="secondary" className="w-full">
            {t('month.previous')}
          </Button>
        </Link>
        <Link
          to="/month"
          search={(prev) => ({ ...prev, month: nextMonth })}
          className="flex-1"
        >
          <Button variant="secondary" className="w-full">
            {t('month.next')}
          </Button>
        </Link>
      </div>

      <div className="text-center text-sm text-muted pt-4">
        {monthName}
      </div>
    </main>
  )
}
