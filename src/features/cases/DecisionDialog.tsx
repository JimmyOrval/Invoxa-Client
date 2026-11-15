import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError, errorMessageKey } from '@/api/errors'
import type { CaseDetail, Discrepancy } from '@/api/reconciliation'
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
import { InvolvedValues } from '@/features/cases/InvolvedValues'
import { useDecideDiscrepancy, type DecisionKind } from '@/features/cases/useDecideDiscrepancy'

export type DecisionNotice = 'conflict' | 'stale'

const MAX_NOTE = 500

type FormProps = {
    item: Discrepancy
    detail: CaseDetail
    kind: DecisionKind
    onDone: () => void
    onNotice: (notice: DecisionNotice) => void
}

// Lives inside DialogContent, so the note, the checkbox and any error reset every time it opens.
function DecisionForm({ item, detail, kind, onDone, onNotice }: FormProps) {
    const { t } = useTranslation()
    const [note, setNote] = useState('')
    const [accepted, setAccepted] = useState(false)
    const [errorKey, setErrorKey] = useState<string | null>(null)
    const mutation = useDecideDiscrepancy(item.id, kind)
    const trimmed = note.trim()
    const canSubmit = trimmed !== '' && (kind === 'resolve' || accepted) && !mutation.isPending

    function submit() {
        setErrorKey(null)
        mutation.mutate(trimmed, {
            onSuccess: onDone,
            onError: (error) => {
                if (error instanceof ApiError && error.code === 'CONCURRENT_MODIFICATION') {
                    onNotice('conflict')
                    onDone()
                } else if (error instanceof ApiError && error.code === 'BUSINESS_RULE') {
                    onNotice('stale')
                    onDone()
                } else {
                    setErrorKey(errorMessageKey(error))
                }
            },
        })
    }

    const noteId = `decision-note-${kind}`
    const acceptId = `decision-accept-${kind}`

    return (
        <>
            <DialogHeader>
                <DialogTitle>{t(`cases.decision.${kind}.title`)}</DialogTitle>
                <DialogDescription>{t(`cases.decision.${kind}.description`)}</DialogDescription>
            </DialogHeader>

            <InvolvedValues item={item} detail={detail} />

            {kind === 'resolve' && (
                <p
                    role="note"
                    className="bg-status-pending text-status-pending-foreground rounded-md p-3 text-sm"
                >
                    {t('cases.decision.resolve.warning')}
                </p>
            )}

            <div className="space-y-2">
                <Label htmlFor={noteId}>{t(`cases.decision.${kind}.noteLabel`)}</Label>
                <Textarea
                    id={noteId}
                    value={note}
                    maxLength={MAX_NOTE}
                    rows={4}
                    dir="auto"
                    onChange={(e) => setNote(e.target.value)}
                    className="field-sizing-fixed w-full min-w-0 resize-none"
                />
                <p className="text-muted-foreground text-end text-xs">
                    <span className="num">{t('cases.decision.counter', { n: note.length })}</span>
                </p>
            </div>

            {kind === 'dismiss' && (
                <div className="flex items-start gap-2">
                    <input
                        id={acceptId}
                        type="checkbox"
                        checked={accepted}
                        onChange={(e) => setAccepted(e.target.checked)}
                        className="accent-primary mt-0.5 size-4"
                    />
                    <Label htmlFor={acceptId} className="font-normal">
                        {t('cases.decision.dismiss.accept')}
                    </Label>
                </div>
            )}

            {errorKey !== null && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorKey)}
                </p>
            )}

            <DialogFooter>
                <Button variant="outline" onClick={onDone} disabled={mutation.isPending}>
                    {t('cases.decision.cancel')}
                </Button>
                <Button onClick={submit} disabled={!canSubmit}>
                    {mutation.isPending
                        ? t(`cases.decision.${kind}.confirming`)
                        : t(`cases.decision.${kind}.confirm`)}
                </Button>
            </DialogFooter>
        </>
    )
}

type Props = FormProps & { open: boolean; onOpenChange: (open: boolean) => void }

export function DecisionDialog({ open, onOpenChange, ...form }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto">
                <DecisionForm {...form} />
            </DialogContent>
        </Dialog>
    )
}