import { useTranslation } from 'react-i18next'
import type { OtherSpend } from './spendModel'

export function OtherSpendCard({ spend }: { spend: OtherSpend }) {
    const { t } = useTranslation()
    const months = spend.months.filter((m) => m.invoiceCount > 0)

    return (
        <section className="bg-card space-y-5 rounded-lg border p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <h2 className="text-muted-foreground text-sm font-medium">{t('reports.currency.Other')}</h2>
                    <p className="max-w-xl text-sm">{t('reports.other.note')}</p>
                </div>
                <p className="text-sm">
                    {t('reports.card.invoices')}: <span className="num font-medium">{spend.invoiceCount}</span>
                </p>
            </div>

            <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                    <caption className="sr-only">{t('reports.card.byMonth')}</caption>
                    <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                        <th scope="col" className="px-3 py-2 text-start font-medium">
                            {t('reports.table.month')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-end font-medium">
                            {t('reports.table.invoices')}
                        </th>
                    </tr>
                    </thead>
                    <tbody>
                    {months.map((m) => (
                        <tr key={m.month} className="border-t">
                            <td className="num px-3 py-2">{m.month}</td>
                            <td className="num px-3 py-2 text-end">{m.invoiceCount}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {spend.vendors.length > 1 && (
                <div className="overflow-x-auto rounded-md border">
                    <table className="w-full text-sm">
                        <caption className="sr-only">{t('reports.card.byVendor')}</caption>
                        <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                            <th scope="col" className="px-3 py-2 text-start font-medium">
                                {t('reports.table.vendor')}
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
                                <td className="num px-3 py-2 text-end">{v.invoiceCount}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}