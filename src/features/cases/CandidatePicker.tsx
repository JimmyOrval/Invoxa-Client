import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import type { Candidate, CaseDocument, Exclusion } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { useCandidates } from '@/features/cases/useCandidates'
import { useExclusions } from '@/features/cases/useExclusions'
import { useLinkDecision, type LinkDecisionKind } from '@/features/cases/useLinkDecision'
import { useRemoveExclusion } from '@/features/cases/useRemoveExclusion'
import { formatAmount, formatUploaded } from '@/features/documents/format'

type Direction = 'upstream' | 'downstream'

function Chip({ good, children }: { good?: boolean; children: React.ReactNode }) {
    return (
        <li
            className={
                good
                    ? 'border-primary/40 bg-primary/10 rounded-md border px-2 py-0.5'
                    : 'text-muted-foreground rounded-md border px-2 py-0.5'
            }
        >
            {children}
        </li>
    )
}

function CandidateRow({
                          c,
                          pending,
                          busy,
                          onAct,
                      }: {
    c: Candidate
    pending: LinkDecisionKind | null
    busy: boolean
    onAct: (kind: LinkDecisionKind) => void
}) {
    const { t } = useTranslation()
    const gap = c.daysAfterUpstream

    return (
        <li className="space-y-2 rounded-md border p-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-medium">
                    {t(`documentTypes.${c.type}.label`)}
                    {c.documentNumber && (
                        <>
                            {' '}
                            <span className="num">{c.documentNumber}</span>
                        </>
                    )}
                </span>
                <span className="text-muted-foreground">
                    <span className="num">{c.issueDate}</span>
                    {' · '}
                    <span className="num text-foreground">{formatAmount(c.totalAmount)}</span>{' '}
                    {c.currency === 'Other' ? t('documents.currencyOther') : c.currency}
                </span>
            </div>
            <p dir="auto">{c.vendorName}</p>

            <ul className="flex flex-wrap gap-1.5 text-xs">
                <Chip good={c.sameVendor}>
                    {c.sameVendor
                        ? t('cases.linkActions.flags.sameVendor')
                        : t('cases.linkActions.flags.differentVendor')}
                </Chip>
                <Chip good={c.amountMatches}>
                    {c.currency === 'Other'
                        ? t('cases.linkActions.flags.amountNotCompared')
                        : c.amountMatches
                            ? t('cases.linkActions.flags.sameAmount')
                            : t('cases.linkActions.flags.differentAmount')}
                </Chip>
                <Chip>
                    {gap === 0
                        ? t('cases.linkActions.flags.sameDay')
                        : gap > 0
                            ? t('cases.linkActions.flags.after', { count: gap })
                            : t('cases.linkActions.flags.before', { count: Math.abs(gap) })}
                </Chip>
                {c.linkedElsewhere && <Chip>{t('cases.linkActions.flags.linkedElsewhere')}</Chip>}
            </ul>

            <div className="flex flex-wrap gap-2 pt-1">
                <Button onClick={() => onAct('confirm')} disabled={busy}>
                    {pending === 'confirm'
                        ? t('cases.linkActions.picker.linking')
                        : t('cases.linkActions.picker.link')}
                </Button>
                <Button variant="outline" onClick={() => onAct('forbid')} disabled={busy}>
                    {pending === 'forbid'
                        ? t('cases.linkActions.picker.excluding')
                        : t('cases.linkActions.picker.notThis')}
                </Button>
            </div>
        </li>
    )
}

function ExclusionRow({
                          e,
                          pending,
                          busy,
                          onUndo,
                      }: {
    e: Exclusion
    pending: boolean
    busy: boolean
    onUndo: () => void
}) {
    const { t } = useTranslation()
    // The server refuses an undo unless the other document is Verified (Closed is final).
    const canUndo = e.status === 'Verified'

    return (
        <li className="space-y-2 rounded-md border p-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-medium">
                    {t(`documentTypes.${e.type}.label`)}
                    {e.documentNumber && (
                        <>
                            {' '}
                            <span className="num">{e.documentNumber}</span>
                        </>
                    )}
                </span>
                <span className="text-muted-foreground">
                    {e.issueDate ? <span className="num">{e.issueDate}</span> : '—'}
                    {' · '}
                    {e.totalAmount === null ? (
                        '—'
                    ) : (
                        <>
                            <span className="num text-foreground">{formatAmount(e.totalAmount)}</span>{' '}
                            {e.currency === 'Other' ? t('documents.currencyOther') : e.currency}
                        </>
                    )}
                </span>
            </div>
            <p dir="auto">{e.vendorName ?? '—'}</p>
            <p className="text-muted-foreground text-xs">
                {t('cases.linkActions.picker.excludedAt')} <span className="num">{formatUploaded(e.excludedAt)}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button variant="outline" onClick={onUndo} disabled={!canUndo || busy}>
                    {pending ? t('cases.linkActions.picker.undoing') : t('cases.linkActions.picker.undo')}
                </Button>
                {!canUndo && (
                    <span className="text-muted-foreground text-xs">
                        {e.status === 'Closed'
                            ? t('cases.linkActions.closedFinal')
                            : t('cases.linkActions.picker.needVerified')}
                    </span>
                )}
            </div>
        </li>
    )
}

// Rendered only while open, so everything is fetched on open and never in the background.
export function CandidatePicker({ doc, onClose }: { doc: CaseDocument; onClose: () => void }) {
    const { t } = useTranslation()
    const query = useCandidates(doc.id)
    const exclusions = useExclusions(doc.id)
    const confirm = useLinkDecision('confirm')
    const forbid = useLinkDecision('forbid')
    const undo = useRemoveExclusion()
    const [acting, setActing] = useState<{ id: string; kind: LinkDecisionKind } | null>(null)
    const [undoingId, setUndoingId] = useState<string | null>(null)
    const [undone, setUndone] = useState(false)
    const [errorKey, setErrorKey] = useState<string | null>(null)
    const busy = confirm.isPending || forbid.isPending || undo.isPending

    function act(direction: Direction, candidate: Candidate, kind: LinkDecisionKind) {
        const pair =
            direction === 'upstream'
                ? { upstreamId: candidate.id, downstreamId: doc.id }
                : { upstreamId: doc.id, downstreamId: candidate.id }
        setErrorKey(null)
        setUndone(false)
        setActing({ id: candidate.id, kind })
        const mutation = kind === 'confirm' ? confirm : forbid
        mutation.mutate(pair, {
            onSuccess: () => {
                if (kind === 'confirm') onClose()
            },
            onError: (error) => setErrorKey(errorMessageKey(error)),
        })
    }

    function undoExclusion(e: Exclusion) {
        setErrorKey(null)
        setUndone(false)
        setUndoingId(e.otherDocumentId)
        undo.mutate(
            { upstreamId: e.upstreamId, downstreamId: e.downstreamId },
            {
                onSuccess: () => setUndone(true),
                onError: (error) => setErrorKey(errorMessageKey(error)),
            },
        )
    }

    const data = query.data
    const sections = data
        ? ([
            { direction: 'upstream', title: t('cases.linkActions.picker.upstreamTitle'), items: data.upstream },
            {
                direction: 'downstream',
                title: t('cases.linkActions.picker.downstreamTitle'),
                items: data.downstream,
            },
        ] as const).filter((s) => s.items.length > 0)
        : []

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('cases.linkActions.picker.title')}</DialogTitle>
                    <DialogDescription>{t('cases.linkActions.picker.description')}</DialogDescription>
                </DialogHeader>

                <p className="text-sm font-medium">
                    {t(`documentTypes.${doc.type}.label`)}
                    {doc.documentNumber && (
                        <>
                            {' '}
                            <span className="num">{doc.documentNumber}</span>
                        </>
                    )}
                </p>

                {query.isPending && (
                    <p className="text-muted-foreground text-sm">{t('cases.linkActions.picker.loading')}</p>
                )}

                {query.isError && (
                    <div className="space-y-2">
                        <p role="alert" className="text-destructive text-sm">
                            {t(errorMessageKey(query.error))}
                        </p>
                        <Button variant="outline" onClick={() => query.refetch()}>
                            {t('common.retry')}
                        </Button>
                    </div>
                )}

                {data && sections.length === 0 && (
                    <p className="text-muted-foreground text-sm">{t('cases.linkActions.picker.none')}</p>
                )}

                {sections.map((s) => (
                    <section key={s.direction} className="space-y-2">
                        <h3 className="text-sm font-semibold">{s.title}</h3>
                        <ul className="space-y-2">
                            {s.items.map((c) => (
                                <CandidateRow
                                    key={c.id}
                                    c={c}
                                    busy={busy}
                                    pending={
                                        acting?.id === c.id && (confirm.isPending || forbid.isPending)
                                            ? acting.kind
                                            : null
                                    }
                                    onAct={(kind) => act(s.direction, c, kind)}
                                />
                            ))}
                        </ul>
                    </section>
                ))}

                {exclusions.isError && (
                    <div className="space-y-2">
                        <p role="alert" className="text-destructive text-sm">
                            {t(errorMessageKey(exclusions.error))}
                        </p>
                        <Button variant="outline" onClick={() => exclusions.refetch()}>
                            {t('common.retry')}
                        </Button>
                    </div>
                )}

                {exclusions.data && exclusions.data.length > 0 && (
                    <section className="space-y-2 border-t pt-4">
                        <h3 className="text-sm font-semibold">{t('cases.linkActions.picker.excludedTitle')}</h3>
                        <p className="text-muted-foreground text-xs">
                            {t('cases.linkActions.picker.excludedHint')}
                        </p>
                        <ul className="space-y-2">
                            {exclusions.data.map((e) => (
                                <ExclusionRow
                                    key={e.otherDocumentId}
                                    e={e}
                                    busy={busy}
                                    pending={undo.isPending && undoingId === e.otherDocumentId}
                                    onUndo={() => undoExclusion(e)}
                                />
                            ))}
                        </ul>
                    </section>
                )}

                {undone && (
                    <p role="status" className="text-muted-foreground text-sm">
                        {t('cases.linkActions.picker.undone')}
                    </p>
                )}

                {errorKey !== null && (
                    <p role="alert" className="text-destructive text-sm">
                        {t(errorKey)}
                    </p>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={busy}>
                        {t('cases.linkActions.picker.close')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}