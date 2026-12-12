import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { addMonths, monthKey as monthKeyOf, todayIso } from '../../domain/dates.ts'
import type { BudgetRecord, BudgetSettings } from '../../domain/records.ts'
import { useRecords, useSettings } from '../../data/queries.ts'
import { monthlySummary } from '../../domain/monthly.ts'
import { useI18n } from '../../i18n.ts'
import { money, monthTitle } from '../../lib/format.ts'
import { Button, Card, Spinner, icons } from '../../components/ui.tsx'
import { RecordSheet, type SheetState } from '../records/RecordSheet.tsx'

export function MonthlyPage() {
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
  return <Monthly settings={settings.data} records={records.data} />
}

function Monthly({ settings, records }: { settings: BudgetSettings; records: BudgetRecord[] }) {
  const { t, locale } = useI18n()
  const [cursor, setCursor] = useState(monthKeyOf(todayIso()))
  const [sheet, setSheet] = useState<SheetState | null>(null)

  const summary = useMemo(() => monthlySummary(records, cursor), [records, cursor])
  const title = monthTitle(cursor + '-01', locale, +cursor.slice(0, 4))

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-3 pb-28">
      {/* Header with month navigation */}
      <header className="flex items-center justify-between">
        <Link to="/" aria-label={t('common.back')} className="-ml-2.5 flex size-11 items-center justify-center text-ink">
          {icons.back}
        </Link>
        <h1 className="m-0 text-[22px] font-bold">{title}</h1>
        <div className="flex size-11 items-center justify-end gap-1">
          <Button variant="ghost" onClick={() => setCursor(addMonths(cursor, -1))} aria-label={t('month.previousMonth')}>
            {icons.chevron}
          </Button>
          <Button variant="ghost" onClick={() => setCursor(addMonths(cursor, 1))} aria-label={t('month.nextMonth')}>
            {icons.chevron}
          </Button>
        </div>
      </header>

      {/* Income section */}
      <CheckSection title={t('month.income')} items={summary.incomes as BudgetRecord[]} settings={settings} onOpen={setSheet} />

      {/* Expense section */}
      <CheckSection title={t('month.expense')} items={summary.expenses as BudgetRecord[]} settings={settings} onOpen={setSheet} />

      {/* Total row */}
      <Card className="flex items-center justify-between px-4 pt-4 pb-4">
        <span className="text-[17px] font-bold">{t('month.total')}</span>
        <span className={`text-[20px] font-bold ${summary.balance >= 0 ? 'text-accent' : 'text-ink'}`}>
          {money(summary.balance, settings.currency, locale, true)}
        </span>
      </Card>

      <RecordSheet state={sheet} onClose={() => setSheet(null)} onChange={() => setSheet(null)} records={records} settings={settings} today={todayIso()} />
    </main>
  )
}

function CheckSection({
  title,
  items,
  settings,
  onOpen,
}: {
  title: string
  items: BudgetRecord[]
  settings: BudgetSettings
  onOpen: (s: SheetState) => void
}) {
  const { t, locale } = useI18n()
  const total = items.reduce((s, r) => s + r.amount, 0)

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line-soft px-4 pt-3 pb-2">
        <span className="text-[15px] font-semibold">{title}</span>
        <span className={`text-[15px] font-bold ${items.length > 0 ? 'text-accent' : 'text-muted'}`}>
          {money(total, settings.currency, locale, true)}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="m-0 px-4 py-5 text-[15px] text-muted">{t('month.empty')}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {items.map((r) => (
            <li key={r.id} className="flex items-center justify-between border-b border-line-soft px-4 py-3 last:border-b-0">
              <button type="button" onClick={() => onOpen({ mode: 'edit', record: r })} className="grow text-left">
                <span className={`truncate text-[15px] font-medium ${r.completed ? 'opacity-50' : ''}`}>{r.title}</span>
                {!r.completed && <span className="block text-xs text-muted">{t('month.planned')}</span>}
              </button>
              <span className="ml-3 shrink-0 text-[15px] font-semibold text-accent">
                {money(r.amount, settings.currency, locale, true)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
