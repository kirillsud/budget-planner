import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { addMonths, monthKey, todayIso } from '../../domain/dates.ts'
import { isSingleDay, signedAmount, type BudgetRecord, type BudgetSettings } from '../../domain/records.ts'
import { monthSummary } from '../../domain/month.ts'
import { useDeleteRecord, useRecords, useSaveRecord, useSettings } from '../../data/queries.ts'
import { useI18n } from '../../i18n.ts'
import { money, monthTitle, shortDate } from '../../lib/format.ts'
import { Button, Card, Spinner, icons } from '../../components/ui.tsx'
import { RecordSheet, type SheetState } from '../records/RecordSheet.tsx'

export function MonthPage() {
  const { t } = useI18n()
  const settings = useSettings()
  const records = useRecords()
  if (!settings.data || !records.data) return <Spinner label={t('common.loading')} />
  return <Month settings={settings.data} records={records.data} />
}

function Month({ settings, records }: { settings: BudgetSettings; records: BudgetRecord[] }) {
  const { t, locale } = useI18n()
  const [month, setMonth] = useState(() => monthKey(todayIso()))
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const save = useSaveRecord()
  const remove = useDeleteRecord()
  const today = todayIso()
  const firstDay = `${month}-01`
  const prevMonth = addMonths(firstDay, -1).slice(0, 7)
  const nextMonth = addMonths(firstDay, 1).slice(0, 7)
  const summary = useMemo(() => monthSummary(records, month), [records, month])
  const cur = settings.currency

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-3 pb-10">
      <header className="flex items-center gap-2">
        <Link to="/" aria-label={t('common.back')} className="-ml-2.5 flex size-11 items-center justify-center text-ink">
          {icons.back}
        </Link>
        <h1 className="m-0 text-[22px] font-bold">{t('month.title')}</h1>
      </header>
      <p className="m-0 px-1 text-sm leading-relaxed text-muted">{t('month.subtitle')}</p>

      <div className="flex items-center justify-between gap-2">
        <Button variant="soft" onClick={() => setMonth(prevMonth)}>{t('month.prev')}</Button>
        <span className="text-[15px] font-semibold">{monthTitle(firstDay, locale, Number(today.slice(0, 4)))}</span>
        <Button variant="soft" onClick={() => setMonth(nextMonth)}>{t('month.next')}</Button>
      </div>

      <Card>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[15px] font-medium">{t('month.received')}</span>
          <span className="text-[15px] font-semibold">{money(summary.income, cur, locale)}</span>
        </div>
      </Card>
      <Card>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[15px] font-medium">{t('month.expense')}</span>
          <span className="text-[15px] font-semibold">{money(summary.expenses, cur, locale)}</span>
        </div>
      </Card>
      <p className="m-0 px-1 text-sm leading-relaxed text-muted">
        {t('month.net', { income: money(summary.income, cur, locale), expenses: money(summary.expenses, cur, locale) })}
      </p>

      {summary.records.length === 0 ? (
        <Card className="p-5 text-[15px] text-muted">{t('month.empty')}</Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="m-0 list-none p-0">
            {summary.records.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 border-b border-line-soft p-4 last:border-b-0">
                <div className="flex justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className={`truncate text-[15px] font-medium ${r.completed ? 'line-through opacity-50' : ''}`}>{r.title}</span>
                    <span className="text-xs text-muted">
                      {isSingleDay(r)
                        ? shortDate(r.dateFrom, locale)
                        : t('record.anyDay', { from: shortDate(r.dateFrom, locale), to: shortDate(r.dateTo, locale) })}
                    </span>
                    {r.completed && <span className="text-xs text-muted">{t('record.completed')}</span>}
                  </div>
                  <span className={`shrink-0 text-[15px] font-semibold ${r.type === 'income' ? 'text-accent' : ''}`}>
                    {money(signedAmount(r), cur, locale, true)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="soft"
                    className="px-2 text-sm"
                    disabled={save.isPending}
                    onClick={() => save.mutate({ ...r, completed: !r.completed })}
                  >
                    {r.completed ? t('record.markUndone') : r.type === 'income' ? t('overdue.received') : t('overdue.paid')}
                  </Button>
                  <Button className="px-2 text-sm" onClick={() => setSheet({ mode: 'edit', record: r })}>
                    {t('overdue.move')}
                  </Button>
                  <Button
                    className="px-2 text-sm"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm(t('record.deleteConfirm', { title: r.title }))) remove.mutate(r.id)
                    }}
                  >
                    {t('overdue.cancel')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <RecordSheet
        state={sheet}
        onClose={() => setSheet(null)}
        onChange={setSheet}
        records={records}
        settings={settings}
        today={today}
      />
    </main>
  )
}
