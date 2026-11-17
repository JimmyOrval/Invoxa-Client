import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import type { ReconciliationSummary } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import { summaryHasChanges, useRunReconciliation } from '@/features/admin/useRunReconciliation'

const rows: (keyof ReconciliationSummary)[] = [
    'casesCreated',
    'casesChanged',
    'casesDeleted',
    'discrepanciesRaised',
    'documentsClosed',
]

function SummaryResult({ summary }: { summary: ReconciliationSummary }) {
    const { t } = useTranslation()

    if (!summaryHasChanges(summary)) {
        return (
            <p role="status" className="text-sm">
                {t('admin.reconciliation.upToDate')}
            </p>
        )
    }

    return (
        <div role="status" className="space-y-2">
            <p className="text-sm font-medium">{t('admin.reconciliation.resultTitle')}</p>
            <dl className="bg-muted/30 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 rounded-md border p-3 text-sm">
                {rows.map((key) => (
                    <div key={key} className="contents">
                        <dt className="text-muted-foreground">{t(`admin.reconciliation.counts.${key}`)}</dt>
                        <dd className="num font-medium">{summary[key]}</dd>
                    </div>
                ))}
            </dl>
        </div>
    )
}

export function ReconciliationSection() {
    const { t } = useTranslation()
    const run = useRunReconciliation()

    return (
        <section className="space-y-3">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{t('admin.reconciliation.title')}</h2>
                <p className="text-muted-foreground text-sm">{t('admin.reconciliation.description')}</p>
            </div>

            <div>
                <Button variant="outline" onClick={() => run.mutate()} disabled={run.isPending}>
                    {run.isPending ? t('admin.reconciliation.running') : t('admin.reconciliation.run')}
                </Button>
            </div>

            {run.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(run.error))}
                </p>
            )}
            {run.isSuccess && <SummaryResult summary={run.data} />}
        </section>
    )
}