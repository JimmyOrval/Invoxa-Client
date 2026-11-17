import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Currency, DocumentType } from '@/api/documents'
import { errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatAmount } from '@/features/documents/format'
import { useReopenDocument } from '@/features/documents/useDocumentDecisions'

const REASON_MAX = 500

// The few values needed to recognise a document. DocumentDetail and CaseDocument both fit.
export interface ReopenTarget {
    id: string
    type: DocumentType
    documentNumber: string | null
    issueDate: string | null
    totalAmount: number | null
    currency: Currency | null
}

function TargetSummary({ target }: { target: ReopenTarget }) {
    const { t } = useTranslation()
    return (
        <span className="min-w-0 space-y-0.5">
            <span className="block font-medium">
                {t(`documentTypes.${target.type}.label`)}
                {target.documentNumber && (
                    <>
                        {' '}
                        <span className="num">{target.documentNumber}</span>
                    </>
                )}
            </span>
            <span className="text-muted-foreground block">
                {target.issueDate ? <span className="num">{target.issueDate}</span> : '—'}
                {' · '}
                {target.totalAmount === null ? (
                    '—'
                ) : (
                    <>
                        <span className="num text-foreground">{formatAmount(target.totalAmount)}</span>{' '}
                        {target.currency === 'Other' ? t('documents.currencyOther') : target.currency}
                    </>
                )}
            </span>
        </span>
    )
}

// Lives inside DialogContent, so the choice, the reason and any error reset every time it opens.
function ReopenForm({ targets, onDone }: { targets: ReopenTarget[]; onDone: () => void }) {
    const { t } = useTranslation()
    const mutation = useReopenDocument()
    // One candidate: nothing to choose. Several: no default, the admin must pick.
    const [selected, setSelected] = useState<string | null>(targets.length === 1 ? targets[0].id : null)
    const [reason, setReason] = useState('')
    const trimmed = reason.trim()
    const canSubmit = selected !== null && trimmed !== '' && !mutation.isPending

    function submit() {
        if (selected === null || trimmed === '') return
        mutation.mutate({ id: selected, reason: trimmed }, { onSuccess: onDone })
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle>{t('documents.detail.reopen.dialog.title')}</DialogTitle>
                <DialogDescription>{t('documents.detail.reopen.dialog.description')}</DialogDescription>
            </DialogHeader>

            {targets.length === 1 ? (
                <div className="bg-muted/30 rounded-md border p-3 text-sm">
                    <TargetSummary target={targets[0]} />
                </div>
            ) : (
                <fieldset className="space-y-2">
                    <legend className="mb-1 text-sm font-medium">
                        {t('documents.detail.reopen.dialog.chooseLegend')}
                    </legend>
                    {targets.map((target) => (
                        <label
                            key={target.id}
                            className="has-[:checked]:border-primary flex cursor-pointer items-start gap-2 rounded-md border p-3 text-sm"
                        >
                            <input
                                type="radio"
                                name="reopen-target"
                                value={target.id}
                                checked={selected === target.id}
                                disabled={mutation.isPending}
                                onChange={() => setSelected(target.id)}
                                className="accent-primary mt-0.5 size-4"
                            />
                            <TargetSummary target={target} />
                        </label>
                    ))}
                </fieldset>
            )}

            <p role="note" className="bg-muted text-muted-foreground rounded-md p-3 text-sm">
                {t('documents.detail.reopen.dialog.consequences')}
            </p>

            <div className="space-y-2">
                <Label htmlFor="reopen-reason">{t('documents.detail.reopen.dialog.reasonLabel')}</Label>
                <Textarea
                    id="reopen-reason"
                    dir="auto"
                    rows={4}
                    maxLength={REASON_MAX}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="field-sizing-fixed w-full min-w-0 resize-none"
                />
                <p className="text-muted-foreground text-end text-xs">
                    <span className="num">
                        {t('documents.detail.reopen.dialog.counter', { n: reason.length })}
                    </span>
                </p>
            </div>

            {mutation.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(mutation.error))}
                </p>
            )}

            <DialogFooter>
                <Button variant="outline" onClick={onDone} disabled={mutation.isPending}>
                    {t('documents.detail.reopen.dialog.cancel')}
                </Button>
                <Button variant="destructive" onClick={submit} disabled={!canSubmit}>
                    {mutation.isPending
                        ? t('documents.detail.reopen.dialog.confirming')
                        : t('documents.detail.reopen.dialog.confirm')}
                </Button>
            </DialogFooter>
        </>
    )
}

// Rendered by its parent only while open (and only while the document can still be reopened).
export function ReopenDialog({ targets, onClose }: { targets: ReopenTarget[]; onClose: () => void }) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto">
                <ReopenForm targets={targets} onDone={onClose} />
            </DialogContent>
        </Dialog>
    )
}