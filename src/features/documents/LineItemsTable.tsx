import { useTranslation } from 'react-i18next'
import type { DocumentDetail } from '@/api/documents'
import { formatAmount } from '@/features/documents/format'

export function LineItemsTable({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const supportsItems = doc.type === 'Invoice' || doc.type === 'PurchaseOrder'
    if (!supportsItems || doc.lineItems.length === 0) return null

    return (
        <section aria-label={t('documents.detail.lineItems.title')} className="space-y-2">
            <h2 className="text-sm font-medium">{t('documents.detail.lineItems.title')}</h2>
            <p className="text-muted-foreground text-sm">
                {t('documents.detail.lineItems.description')}
            </p>
            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                        <th className="px-3 py-2 text-start font-medium">
                            {t('documents.detail.lineItems.columns.description')}
                        </th>
                        <th className="px-3 py-2 text-end font-medium">
                            {t('documents.detail.lineItems.columns.quantity')}
                        </th>
                        <th className="px-3 py-2 text-end font-medium">
                            {t('documents.detail.lineItems.columns.unitPrice')}
                        </th>
                    </tr>
                    </thead>
                    <tbody>
                    {doc.lineItems.map((item, index) => (
                        // No id on a line item; the position is its identity.
                        <tr key={index} className="border-t">
                            <td className="px-3 py-2">
                                <span dir="auto">{item.description}</span>
                            </td>
                            <td className="px-3 py-2 text-end">
                                <span className="num">{item.quantity}</span>
                            </td>
                            <td className="px-3 py-2 text-end whitespace-nowrap">
                                <span className="num">{formatAmount(item.unitPrice)}</span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}