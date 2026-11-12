import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DocumentDetail } from '@/api/documents'
import { ApiError, errorMessageKey } from '@/api/errors'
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
import { ValueText } from '@/features/documents/DocumentFields'
import { FlagList } from '@/features/documents/FlagList'
import { currentRaw, fieldsFor, labelKey } from '@/features/documents/fieldRules'
import { isBlocking } from '@/features/documents/flags'
import { useRejectDocument, useVerifyDocument } from '@/features/documents/useDocumentDecisions'

const REASON_MAX = 500

function isConflict(error: unknown): boolean {
    return error instanceof ApiError && error.code === 'CONCURRENT_MODIFICATION'
}

interface Props {
    doc: DocumentDetail
    blockedByEdit: boolean // a field row is open
    locked: boolean // the conflict banner is up
    onConflict: () => void
}

export function DocumentActions({ doc, blockedByEdit, locked, onConflict }: Props) {
    const { t } = useTranslation()
    const verify = useVerifyDocument(doc.id)
    const reject = useRejectDocument(doc.id)
    const [verifyOpen, setVerifyOpen] = useState(false)
    const [rejectOpen, setRejectOpen] = useState(false)
    const [reason, setReason] = useState('')

    // Same rule as the server: only a Pending document with finished extraction.
    if (doc.status !== 'Pending' || doc.extractionStatus !== 'Completed') return null

    const blocking = doc.flags.some(isBlocking)
    const advisory = doc.flags.filter((f) => !isBlocking(f))
    const hint = blockedByEdit
        ? t('documents.detail.actions.hintEditing')
        : blocking
            ? t('documents.detail.actions.hintRequired')
            : null
    const trimmed = reason.trim()
    const verifyError = verify.isError && !isConflict(verify.error) ? verify.error : null
    const rejectError = reject.isError && !isConflict(reject.error) ? reject.error : null

    function openVerify() {
        verify.reset()
        setVerifyOpen(true)
    }
    function closeVerify() {
        if (verify.isPending) return
        verify.reset()
        setVerifyOpen(false)
    }
    function confirmVerify() {
        verify.mutate(undefined, {
            onSuccess: () => setVerifyOpen(false),
            onError: (error) => {
                if (isConflict(error)) {
                    setVerifyOpen(false)
                    onConflict()
                }
            },
        })
    }

    function openReject() {
        reject.reset()
        setReason('')
        setRejectOpen(true)
    }
    function closeReject() {
        if (reject.isPending) return
        reject.reset()
        setRejectOpen(false)
    }
    function confirmReject() {
        if (trimmed === '') return
        reject.mutate(trimmed, {
            onSuccess: () => setRejectOpen(false),
            onError: (error) => {
                if (isConflict(error)) {
                    setRejectOpen(false)
                    onConflict()
                }
            },
        })
    }

    return (
        <section
            aria-label={t('documents.detail.actions.title')}
            className="bg-muted/30 space-y-3 rounded-lg border p-4"
        >
            <h2 className="text-sm font-medium">{t('documents.detail.actions.title')}</h2>
            <p className="text-muted-foreground text-sm">{t('documents.detail.actions.hint')}</p>
            <div className="flex flex-wrap gap-2">
                <Button
                    onClick={openVerify}
                    disabled={locked || blockedByEdit || blocking}
                    aria-describedby={hint ? 'decision-hint' : undefined}
                >
                    {t('documents.detail.actions.verify')}
                </Button>
                <Button variant="destructive" onClick={openReject} disabled={locked}>
                    {t('documents.detail.actions.reject')}
                </Button>
            </div>
            {hint && (
                <p id="decision-hint" className="text-sm">
                    {hint}
                </p>
            )}

            {/* Verify: repeats what will be confirmed, in large type (§8: rubber-stamping). */}
            <Dialog
                open={verifyOpen}
                onOpenChange={(open) => {
                    if (!open) closeVerify()
                }}
            >
                <DialogContent showCloseButton={false} className="max-h-[90svh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{t('documents.detail.verify.title')}</DialogTitle>
                        <DialogDescription>{t('documents.detail.verify.description')}</DialogDescription>
                    </DialogHeader>
                    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2">
                        {fieldsFor(doc.type).map((field) => (
                            <div key={field} className="contents">
                                <dt className="text-muted-foreground text-sm">
                                    {t(labelKey(doc.type, field))}
                                </dt>
                                <dd className="min-w-0 text-lg break-words">
                                    <ValueText field={field} raw={currentRaw(doc, field)} />
                                </dd>
                            </div>
                        ))}
                    </dl>
                    {advisory.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-sm font-medium">
                                {t('documents.detail.verify.openChecks', { n: advisory.length })}
                            </p>
                            <div className="max-h-40 overflow-y-auto">
                                <FlagList flags={advisory} docType={doc.type} showField />
                            </div>
                        </div>
                    )}
                    {verifyError !== null && (
                        <p role="alert" className="text-destructive text-sm">
                            {t(errorMessageKey(verifyError))}
                        </p>
                    )}
                    <DialogFooter>
                        <Button variant="outline" disabled={verify.isPending} onClick={closeVerify}>
                            {t('documents.detail.verify.cancel')}
                        </Button>
                        <Button disabled={verify.isPending} onClick={confirmVerify}>
                            {verify.isPending
                                ? t('documents.detail.verify.confirming')
                                : t('documents.detail.verify.confirm')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject: the reason is required and is kept with the user's name. */}
            <Dialog
                open={rejectOpen}
                onOpenChange={(open) => {
                    if (!open) closeReject()
                }}
            >
                <DialogContent showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle>{t('documents.detail.reject.title')}</DialogTitle>
                        <DialogDescription>{t('documents.detail.reject.description')}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2">
                        <Label htmlFor="reject-reason">{t('documents.detail.reject.reasonLabel')}</Label>
                        <Textarea
                            id="reject-reason"
                            dir="auto"
                            rows={4}
                            maxLength={REASON_MAX}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="field-sizing-fixed w-full min-w-0 resize-none"
                            autoFocus
                        />
                        <p className="text-muted-foreground text-end text-xs">
                            <span className="num">
                                {t('documents.detail.reject.counter', { n: reason.length })}
                            </span>
                        </p>
                    </div>
                    {rejectError !== null && (
                        <p role="alert" className="text-destructive text-sm">
                            {t(errorMessageKey(rejectError))}
                        </p>
                    )}
                    <DialogFooter>
                        <Button variant="outline" disabled={reject.isPending} onClick={closeReject}>
                            {t('documents.detail.reject.cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={reject.isPending || trimmed === ''}
                            onClick={confirmReject}
                        >
                            {reject.isPending
                                ? t('documents.detail.reject.confirming')
                                : t('documents.detail.reject.confirm')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    )
}