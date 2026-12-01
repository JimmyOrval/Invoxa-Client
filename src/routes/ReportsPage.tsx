import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { useReportFilters } from '@/features/reports/useReportFilters'
import { useVendors } from '@/features/reports/useVendors'
import { useVendorSpend } from '@/features/reports/useVendorSpend'
import { CurrencySpendCard } from '@/features/reports/CurrencySpendCard'
import { OtherSpendCard } from '@/features/reports/OtherSpendCard'
import { buildSpendModel } from '@/features/reports/spendModel'
import { downloadCsv } from '@/features/reports/downloadCsv'
import { buildSpendCsv, spendCsvFilename, spendRowsInRange } from '@/features/reports/spendCsv'

export function ReportsPage() {
    const { t } = useTranslation()
    const filters = useReportFilters()
    const vendors = useVendors()
    const spend = useVendorSpend(filters.query)
    // Export is offered only for a settled result that is on screen: a valid range, not the dimmed
    // previous result of a filter that is still loading, and at least one row.
    const canExport =
        !filters.rangeError &&
        spend.data !== undefined &&
        !spend.isPlaceholderData &&
        spendRowsInRange(spend.data, filters.from, filters.to).length > 0

    function handleExport() {
        if (!canExport || spend.data === undefined) return
        const csv = buildSpendCsv(spend.data, filters.from, filters.to, {
            month: t('reports.table.month'),
            vendor: t('reports.table.vendor'),
            currency: t('reports.export.currency'),
            total: t('reports.table.total'),
            invoices: t('reports.table.invoices'),
        })
        const vendorName = filters.vendorId
            ? (vendors.data?.find((v) => v.id === filters.vendorId)?.name ?? 'vendor')
            : null
        downloadCsv(spendCsvFilename(filters.from, filters.to, vendorName), csv)
    }

    const header = (
        <div className="space-y-1">
            <h1 className="text-2xl font-semibold">{t('reports.title')}</h1>
            <p className="text-muted-foreground max-w-2xl text-sm">{t('reports.description')}</p>
        </div>
    )

    const filterBar = (
        <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
                <label htmlFor="report-from" className="text-sm font-medium">
                    {t('reports.filters.from')}
                </label>
                <input
                    id="report-from"
                    type="month"
                    value={filters.from}
                    onChange={(e) => filters.setFrom(e.target.value)}
                    className="num bg-background flex h-9 appearance-none items-center rounded-md border px-3 text-sm [&::-webkit-date-and-time-value]:text-start"
                />
            </div>
            <div className="space-y-1">
                <label htmlFor="report-to" className="text-sm font-medium">
                    {t('reports.filters.to')}
                </label>
                <input
                    id="report-to"
                    type="month"
                    value={filters.to}
                    onChange={(e) => filters.setTo(e.target.value)}
                    className="num bg-background flex h-9 appearance-none items-center rounded-md border px-3 text-sm [&::-webkit-date-and-time-value]:text-start"
                />
            </div>
            <div className="space-y-1">
                <label htmlFor="report-vendor" className="text-sm font-medium">
                    {t('reports.filters.vendor')}
                </label>
                <select
                    id="report-vendor"
                    value={filters.vendorId ?? ''}
                    onChange={(e) => filters.setVendor(e.target.value)}
                    className="bg-background block h-9 max-w-64 rounded-md border px-3 text-sm"
                >
                    <option value="">{t('reports.filters.allVendors')}</option>
                    {(vendors.data ?? []).map((v) => (
                        <option key={v.id} value={v.id} dir="auto">
                            {v.name}
                        </option>
                    ))}
                </select>
            </div>
            {!filters.isDefault && (
                <Button
                    variant="ghost"
                    onClick={filters.clear}
                    className="px-0 hover:bg-transparent hover:underline"
                >
                    {t('reports.filters.clear')}
                </Button>
            )}
            <Button variant="outline" className="ms-auto" disabled={!canExport} onClick={handleExport}>
                {t('reports.export.button')}
            </Button>
        </div>
    )

    let body
    if (filters.rangeError) {
        body = (
            <p role="alert" className="text-destructive text-sm">
                {t(`reports.range.${filters.rangeError}`)}
            </p>
        )
    } else if (spend.data === undefined) {
        body = spend.isPending ? (
            <p className="text-muted-foreground">{t('common.loading')}</p>
        ) : (
            <div className="space-y-3">
                <p role="alert" className="text-destructive">
                    {t(errorMessageKey(spend.error))}
                </p>
                <Button variant="outline" onClick={() => spend.refetch()}>
                    {t('common.retry')}
                </Button>
            </div>
        )
    } else {
        const model = buildSpendModel(spend.data, filters.from, filters.to)
        if (model.currencies.length === 0 && model.other === null) {
            body = <p className="text-muted-foreground py-8 text-center">{t('reports.empty')}</p>
        } else {
            body = (
                // While a changed filter loads, the previous result stays visible but dimmed.
                <div
                    aria-busy={spend.isPlaceholderData}
                    className={`space-y-6 ${spend.isPlaceholderData ? 'opacity-60' : ''}`}
                >
                    {model.currencies.map((c) => (
                        <CurrencySpendCard key={c.currency} spend={c} />
                    ))}
                    {model.other && <OtherSpendCard spend={model.other} />}
                </div>
            )
        }
    }

    return (
        <div className="space-y-6">
            {header}
            {filterBar}
            {body}
        </div>
    )
}