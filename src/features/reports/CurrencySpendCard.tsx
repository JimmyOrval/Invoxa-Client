import { useTranslation } from 'react-i18next'
import { formatAmount } from '@/features/documents/format'
import type { CurrencySpend } from './spendModel'

export function CurrencySpendCard({ spend }: { spend: CurrencySpend }) {
    const { t } = useTranslation()
    const max = Math.max(0, ...spend.months.map((m) => m.total))

    function barWidth(total: number): number {
        if (max <= 0 || total <= 0) return 0
        return Math.max(2, (total / max) * 100) // a tiny non-zero month stays visible
    }

    return (
        <section className="bg-card space-y-5 rounded-lg border p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                    <h2 className="text-muted-foreground text-sm font-medium">
                        {t(`reports.currency.${spend.currency}`)}
                    </h2>
                    <p className="num text-2xl font-semibold">
                        {formatAmount(spend.total)} {spend.currency}
                    </p>
                    <p className="text-muted-foreground text-xs">{t('reports.card.total')}</p>
                </div>
                <p className="text-sm">
                    {t('reports.card.invoices')}: <span className="num font-medium">{spend.invoiceCount}</span>
                </p>
            </div>

            <div className="space-y-2">
                <h3 className="text-sm font-medium">{t('reports.card.byMonth')}</h3>
                <div className="overflow-x-auto rounded-md border">
                    <table className="w-full text-sm">
                        <caption className="sr-only">
                            {t('reports.card.byMonth')} ({spend.currency})
                        </caption>
                        <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                            <th scope="col" className="px-3 py-2 text-start font-medium">
                                {t('reports.table.month')}
                            </th>
                            <th scope="col" className="w-full px-3 py-2">
                                <span className="sr-only">{t('reports.table.bar')}</span>
                            </th>
                            <th scope="col" className="px-3 py-2 text-end font-medium">
                                {t('reports.table.total')}
                            </th>
                            <th scope="col" className="px-3 py-2 text-end font-medium">
                                {t('reports.table.invoices')}
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {spend.months.map((m) => (
                            <tr key={m.month} className="border-t">
                                <td className="num px-3 py-2 whitespace-nowrap">{m.month}</td>
                                <td className="min-w-24 px-3 py-2">
                                    <div aria-hidden className="bg-muted h-2 rounded-full">
                                        <div
                                            className="bg-primary h-2 rounded-full"
                                            style={{ width: `${barWidth(m.total)}%` }}
                                        />
                                    </div>
                                </td>
                                <td className="num px-3 py-2 text-end whitespace-nowrap">{formatAmount(m.total)}</td>
                                <td className="num px-3 py-2 text-end">{m.invoiceCount}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {spend.vendors.length > 1 && (
                <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t('reports.card.byVendor')}</h3>
                    <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm">
                            <caption className="sr-only">
                                {t('reports.card.byVendor')} ({spend.currency})
                            </caption>
                            <thead className="bg-muted/50 text-muted-foreground">
                            <tr>
                                <th scope="col" className="px-3 py-2 text-start font-medium">
                                    {t('reports.table.vendor')}
                                </th>
                                <th scope="col" className="px-3 py-2 text-end font-medium">
                                    {t('reports.table.total')}
                                </th>
                                <th scope="col" className="px-3 py-2 text-end font-medium">
                                    {t('reports.table.invoices')}
                                </th>
                            </tr>
                            </thead>
                            <tbody>
                            {spend.vendors.map((v) => (
                                <tr key={v.vendorId} className="border-t">
                                    <td className="px-3 py-2" dir="auto">
                                        {v.vendorName}
                                    </td>
                                    <td className="num px-3 py-2 text-end whitespace-nowrap">
                                        {formatAmount(v.total)}
                                    </td>
                                    <td className="num px-3 py-2 text-end">{v.invoiceCount}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </section>
    )
}