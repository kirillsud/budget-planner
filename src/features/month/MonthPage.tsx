import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { addMonths, monthKey, todayIso } from '../../domain/dates.ts'
import { monthSummary } from '../../domain/month.ts'
import type { BudgetRecord, BudgetSettings } from '../../domain/records.ts'
import { useRecords, useSettings } from '../../data/queries.ts'
import { useI18n } from '../../i18n.ts'
import { money, monthTitle, shortDate } from '../../lib/format.ts'
import { Button, Card, IconButton, Spinner, icons } from '../../components/ui.tsx'

export function MonthPage() {
  const { t } = useI18n()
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
  return <Month settings={settings.data} records={records.data} />
}

function Month({ settings, records }: { settings: BudgetSettings; records: BudgetRecord[] }) {
  const { t, locale } = useI18n()
  const today = todayIso()
  const [month, setMonth] = useState(monthKey(today))
  const summary = useMemo(() => monthSummary(records, month), [records, month])
  const firstDay = `${month}-01`
  const shift = (n: number) => setMonth(monthKey(addMonths(firstDay, n)))
  const cur = settings.currency

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-3 pb-10">
      <header className="flex items-center gap-2">
        <Link
          to="/"
          aria-label={t('common.back')}
          className="-ml-2.5 flex size-11 items-center justify-center text-ink"
        >
          {icons.back}
        </Link>
        <h1 className="m-0 text-[22px] font-bold">{t('month.title')}</h1>
      </header>

      <div className="flex items-center justify-between gap-3">
        <IconButton label={t('month.prev')} onClick={() => shift(-1)}>
          {icons.back}
        </IconButton>
        <h2 aria-live="polite" className="m-0 text-xl font-bold">
          {monthTitle(firstDay, locale, Number(today.slice(0, 4)))}
        </h2>
        <IconButton label={t('month.next')} onClick={() => shift(1)}>
          {icons.chevron}
        </IconButton>
      </div>

      <Card className="flex flex-col">
        <Section title={t('month.incomes')} records={summary.incomes} total={summary.incomeTotal} currency={cur} />
        <Section title={t('month.expenses')} records={summary.expenses} total={-summary.expenseTotal} currency={cur} />
        <div className="flex items-baseline justify-between gap-3 px-4 py-4">
          <span className="text-[17px] font-bold">{t('month.total')}</span>
          <span className={`text-[22px] font-bold tracking-tight ${summary.net < 0 ? 'text-crit' : 'text-accent'}`}>
            {money(summary.net, cur, locale, true)}
          </span>
        </div>
      </Card>
    </main>
  )
}

function Section({
  title,
  records,
  total,
  currency,
}: {
  title: string
  records: BudgetRecord[]
  total: number
  currency: string
}) {
  const { t, locale } = useI18n()
  return (
    <section aria-label={title} className="border-b border-dashed border-line">
      <div className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-1">
        <h3 className="m-0 text-[13px] font-semibold tracking-wide text-muted uppercase">{title}</h3>
        <span className="text-[15px] font-semibold">{money(total, currency, locale, true)}</span>
      </div>
      {records.length === 0 ? (
        <p className="m-0 px-4 pt-1 pb-4 text-sm text-muted">{t('month.none')}</p>
      ) : (
        <ul className="m-0 list-none px-4 pt-1 pb-4">
          {records.map((r) => (
            <li key={r.id} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-baseline gap-3 py-1.5">
              <span className="text-xs text-muted">{shortDate(r.dateFrom, locale)}</span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px] font-medium">{r.title}</span>
                {r.completed && <span className="text-xs text-accent">✓ {t('record.completed')}</span>}
              </span>
              <span className={`text-[15px] ${r.type === 'income' ? 'text-accent' : ''}`}>
                {money(r.type === 'income' ? r.amount : -r.amount, currency, locale, true)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
