import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { DocumentType } from '@/api/documents'
import type { CaseDetail, CaseDocument, LinkType } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import { CandidatePicker } from '@/features/cases/CandidatePicker'
import { UnlinkDialog } from '@/features/cases/UnlinkDialog'
import { StatusBadge } from '@/features/documents/StatusBadge'
import { formatAmount } from '@/features/documents/format'

const chain: DocumentType[] = ['PurchaseOrder', 'Invoice', 'PaymentVoucher', 'BankStatement']

// The link that joins chain[i] to chain[i + 1].
const linkAfter: LinkType[] = [
    'PurchaseOrderToInvoice',
    'InvoiceToPaymentVoucher',
    'PaymentVoucherToBankStatement',
]

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{children}</dd>
        </div>
    )
}

function DocumentCard({ doc }: { doc: CaseDocument }) {
    const { t } = useTranslation()
    const [picking, setPicking] = useState(false)

    return (
        <div className="bg-card space-y-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{t(`documentTypes.${doc.type}.label`)}</h3>
                <StatusBadge status={doc.status} />
            </div>
            <dl className="space-y-1 text-sm">
                <Row label={t('documents.columns.vendor')}>
                    <span dir="auto">{doc.vendorName ?? '—'}</span>
                </Row>
                <Row label={t('documents.columns.number')}>
                    {doc.documentNumber ? <span className="num">{doc.documentNumber}</span> : '—'}
                </Row>
                <Row label={t('documents.columns.date')}>
                    {doc.issueDate ? <span className="num">{doc.issueDate}</span> : '—'}
                </Row>
                <Row label={t('documents.columns.total')}>
                    {doc.totalAmount === null ? (
                        '—'
                    ) : (
                        <>
                            <span className="num">{formatAmount(doc.totalAmount)}</span>{' '}
                            {doc.currency === 'Other' ? t('documents.currencyOther') : doc.currency}
                        </>
                    )}
                </Row>
            </dl>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                    to={`/documents/${doc.id}`}
                    className="text-primary text-sm font-medium underline-offset-4 hover:underline"
                >
                    {t('cases.detail.openDocument')}
                </Link>
                {/* The server refuses links on Closed (final) and Pending documents. */}
                {doc.status === 'Verified' && (
                    <Button variant="outline" onClick={() => setPicking(true)}>
                        {t('cases.linkActions.find')}
                    </Button>
                )}
            </div>
            {doc.status === 'Closed' && (
                <p className="text-muted-foreground text-xs">{t('cases.linkActions.closedFinal')}</p>
            )}

            {picking && <CandidatePicker doc={doc} onClose={() => setPicking(false)} />}
        </div>
    )
}

function Placeholder({ type }: { type: DocumentType }) {
    const { t } = useTranslation()
    return (
        <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
            <span className="font-medium">{t(`documentTypes.${type}.label`)}</span>
            {' · '}
            {t('cases.detail.notUploaded')}
        </div>
    )
}

function Connector({
                       detail,
                       index,
                       upDoc,
                       downDoc,
                   }: {
    detail: CaseDetail
    index: number
    upDoc: CaseDocument | undefined
    downDoc: CaseDocument | undefined
}) {
    const { t } = useTranslation()
    const [unlinking, setUnlinking] = useState(false)
    const link = detail.links.find((l) => l.type === linkAfter[index])

    if (!link && !(upDoc && downDoc)) {
        return <div aria-hidden className="ms-6 h-4 border-s-2 border-dashed" />
    }

    // Unlink = forbid the pair; the server needs both documents Verified.
    const canUnlink =
        link !== undefined && upDoc?.status === 'Verified' && downDoc?.status === 'Verified'

    return (
        <div className="ms-6 border-s-2 py-2 ps-4 text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {link ? (
                    <span>{t(`cases.basis.${link.basis}`)}</span>
                ) : (
                    <span className="text-muted-foreground">{t('cases.detail.notLinked')}</span>
                )}
                {canUnlink && (
                    <Button variant="outline" onClick={() => setUnlinking(true)}>
                        {t('cases.linkActions.unlink')}
                    </Button>
                )}
            </div>

            {unlinking && canUnlink && (
                <UnlinkDialog upstream={upDoc} downstream={downDoc} onClose={() => setUnlinking(false)} />
            )}
        </div>
    )
}

export function CaseChain({ detail }: { detail: CaseDetail }) {
    const { t } = useTranslation()
    const byType = new Map(detail.documents.map((d) => [d.type, d]))

    return (
        <section aria-label={t('cases.detail.chainTitle')} className="space-y-0">
            {chain.map((type, i) => {
                const doc = byType.get(type)
                const next = i < chain.length - 1 ? byType.get(chain[i + 1]) : undefined
                return (
                    <Fragment key={type}>
                        {doc ? <DocumentCard doc={doc} /> : <Placeholder type={type} />}
                        {i < chain.length - 1 && (
                            <Connector detail={detail} index={i} upDoc={doc} downDoc={next} />
                        )}
                    </Fragment>
                )
            })}
        </section>
    )
}