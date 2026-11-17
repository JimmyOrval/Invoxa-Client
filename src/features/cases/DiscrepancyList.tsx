import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CaseDetail, Discrepancy, DiscrepancyStatus } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import { DecisionDialog, type DecisionNotice } from '@/features/cases/DecisionDialog'
import { ExplanationPanel } from '@/features/cases/ExplanationPanel'
import { InvolvedValues } from '@/features/cases/InvolvedValues'
import type { DecisionKind } from '@/features/cases/useDecideDiscrepancy'
import { formatUploaded } from '@/features/documents/format'
import { useReadyUser } from '@/auth/auth-context'
import { ReopenDialog } from '@/features/documents/ReopenDialog'

const statusStyles: Record<DiscrepancyStatus, string> = {
    Open: 'bg-status-pending text-status-pending-foreground',
    Resolved: 'bg-status-verified text-status-verified-foreground',
    Dismissed: 'bg-status-closed text-status-closed-foreground',
}

function DiscrepancyCard({
                             item,
                             detail,
                             onNotice,
                         }: {
    item: Discrepancy
    detail: CaseDetail
    onNotice: (notice: DecisionNotice) => void
}) {
    const { t } = useTranslation()
    const [dialog, setDialog] = useState<DecisionKind | null>(null)

    const me = useReadyUser()
    const [reopenOpen, setReopenOpen] = useState(false)
    // Only Verified documents can be reopened (Closed is final). Several may be involved, so the dialog asks which.
    const involvedIds = new Set([item.documentId, ...item.relatedDocumentIds])
    const reopenTargets = detail.documents.filter(
        (d) => involvedIds.has(d.id) && d.status === 'Verified',
    )
    const canReopen = me.role === 'Admin' && item.status === 'Open' && reopenTargets.length > 0

    return (
        <li className="bg-card space-y-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{t(`cases.discrepancy.types.${item.type}.title`)}</h3>
                <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[item.status]}`}
                >
                    {t(`cases.discrepancy.status.${item.status}`)}
                </span>
            </div>
            <p className="text-muted-foreground text-sm">
                {t(`cases.discrepancy.types.${item.type}.description`)}
            </p>

            <dl className="space-y-1 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{t('cases.discrepancy.link')}</dt>
                    <dd>{t(`cases.linkTypes.${item.link}`)}</dd>
                </div>
                {item.reference && (
                    <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-muted-foreground">{t('cases.discrepancy.reference')}</dt>
                        <dd>
                            <span className="num">{item.reference}</span>
                        </dd>
                    </div>
                )}
            </dl>

            <InvolvedValues item={item} detail={detail} />

            <ExplanationPanel item={item} />

            {item.status === 'Open' ? (
                <div className="flex flex-wrap gap-2 border-t pt-3">
                    <Button variant="outline" onClick={() => setDialog('resolve')}>
                        {t('cases.decision.resolve.button')}
                    </Button>
                    <Button variant="outline" onClick={() => setDialog('dismiss')}>
                        {t('cases.decision.dismiss.button')}
                    </Button>
                    {canReopen && (
                        <Button variant="ghost" onClick={() => setReopenOpen(true)}>
                            {t('documents.detail.reopen.shortcut')}
                        </Button>
                    )}
                </div>
            ) : (
                <div className="space-y-1 border-t pt-3 text-sm">
                    <p className="text-muted-foreground">
                        {t('cases.discrepancy.decidedBy')}{' '}
                        <span dir="auto">{item.resolvedByName ?? '—'}</span>
                        {item.resolvedAt && (
                            <>
                                {' · '}
                                <span className="num">{formatUploaded(item.resolvedAt)}</span>
                            </>
                        )}
                    </p>
                    {item.resolutionNote && (
                        <p>
                            <span className="text-muted-foreground">{t('cases.discrepancy.note')}: </span>
                            <span dir="auto">{item.resolutionNote}</span>
                        </p>
                    )}
                </div>
            )}

            {dialog !== null && item.status === 'Open' && (
                <DecisionDialog
                    open
                    onOpenChange={(open) => {
                        if (!open) setDialog(null)
                    }}
                    item={item}
                    detail={detail}
                    kind={dialog}
                    onDone={() => setDialog(null)}
                    onNotice={onNotice}
                />
            )}

            {reopenOpen && canReopen && (
                <ReopenDialog targets={reopenTargets} onClose={() => setReopenOpen(false)} />
            )}
        </li>
    )
}

// onReload refetches the case and says whether it worked (the banner clears only then).
export function DiscrepancyList({
                                    detail,
                                    onReload,
                                }: {
    detail: CaseDetail
    onReload: () => Promise<boolean>
}) {
    const { t } = useTranslation()
    const [notice, setNotice] = useState<DecisionNotice | null>(null)
    const [reloading, setReloading] = useState(false)

    async function reload() {
        setReloading(true)
        const ok = await onReload()
        setReloading(false)
        if (ok) setNotice(null)
    }

    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('cases.detail.discrepanciesTitle')}</h2>

            {notice !== null && (
                <div role="alert" className="border-destructive/40 bg-destructive/5 space-y-2 rounded-lg border p-4">
                    <p className="font-medium">{t(`cases.notice.${notice}.title`)}</p>
                    <p className="text-sm">{t(`cases.notice.${notice}.body`)}</p>
                    <Button variant="outline" onClick={reload} disabled={reloading}>
                        {reloading ? t('cases.notice.reloading') : t('cases.notice.reload')}
                    </Button>
                </div>
            )}

            {detail.discrepancies.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t('cases.detail.noDiscrepancies')}</p>
            ) : (
                <ul className="space-y-3">
                    {detail.discrepancies.map((d) => (
                        <DiscrepancyCard key={d.id} item={d} detail={detail} onNotice={setNotice} />
                    ))}
                </ul>
            )}
        </section>
    )
}