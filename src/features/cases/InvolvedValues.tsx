import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { CaseDetail, Discrepancy } from '@/api/reconciliation'
import { formatAmount } from '@/features/documents/format'

// The real values of the documents a discrepancy is about, taken from the case itself.
// Shown on the card, beside the AI wording, and inside both decision dialogs.
export function InvolvedValues({ item, detail }: { item: Discrepancy; detail: CaseDetail }) {
    const { t } = useTranslation()
    const docById = new Map(detail.documents.map((d) => [d.id, d]))
    const ids = [...new Set([item.documentId, ...item.relatedDocumentIds])]

    return (
        <div className="space-y-1">
            <p className="text-muted-foreground text-sm">{t('cases.discrepancy.involved')}</p>
            <ul className="bg-muted/30 space-y-2 rounded-md border p-3 text-sm">
                {ids.map((id) => {
                    const doc = docById.get(id)
                    return (
                        <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <Link
                                to={`/documents/${id}`}
                                className="text-primary font-medium underline-offset-4 hover:underline"
                            >
                                {doc ? (
                                    <>
                                        {t(`documentTypes.${doc.type}.label`)}
                                        {doc.documentNumber && (
                                            <>
                                                {' '}
                                                <span className="num">{doc.documentNumber}</span>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    t('cases.discrepancy.anotherDocument')
                                )}
                            </Link>
                            {doc && (
                                <span className="text-muted-foreground">
                                    {doc.issueDate ? <span className="num">{doc.issueDate}</span> : '—'}
                                    {' · '}
                                    {doc.totalAmount === null ? (
                                        '—'
                                    ) : (
                                        <>
                                            <span className="num text-foreground">
                                                {formatAmount(doc.totalAmount)}
                                            </span>{' '}
                                            {doc.currency === 'Other'
                                                ? t('documents.currencyOther')
                                                : doc.currency}
                                        </>
                                    )}
                                </span>
                            )}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}