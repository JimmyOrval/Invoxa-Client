import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import type { CaseDocument } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { useLinkDecision } from '@/features/cases/useLinkDecision'

function DocName({ doc }: { doc: CaseDocument }) {
    const { t } = useTranslation()
    return (
        <li className="font-medium">
            {t(`documentTypes.${doc.type}.label`)}
            {doc.documentNumber && (
                <>
                    {' '}
                    <span className="num">{doc.documentNumber}</span>
                </>
            )}
        </li>
    )
}

export function UnlinkDialog({
                                 upstream,
                                 downstream,
                                 onClose,
                             }: {
    upstream: CaseDocument
    downstream: CaseDocument
    onClose: () => void
}) {
    const { t } = useTranslation()
    const mutation = useLinkDecision('forbid')
    const [errorKey, setErrorKey] = useState<string | null>(null)

    function submit() {
        setErrorKey(null)
        mutation.mutate(
            { upstreamId: upstream.id, downstreamId: downstream.id },
            { onSuccess: onClose, onError: (error) => setErrorKey(errorMessageKey(error)) },
        )
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t('cases.linkActions.unlinkDialog.title')}</DialogTitle>
                    <DialogDescription>{t('cases.linkActions.unlinkDialog.description')}</DialogDescription>
                </DialogHeader>

                <ul className="bg-muted/30 space-y-1 rounded-md border p-3 text-sm">
                    <DocName doc={upstream} />
                    <DocName doc={downstream} />
                </ul>

                <p className="text-muted-foreground text-sm">{t('cases.linkActions.unlinkDialog.note')}</p>

                {errorKey !== null && (
                    <p role="alert" className="text-destructive text-sm">
                        {t(errorKey)}
                    </p>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
                        {t('cases.linkActions.unlinkDialog.cancel')}
                    </Button>
                    <Button variant="destructive" onClick={submit} disabled={mutation.isPending}>
                        {mutation.isPending
                            ? t('cases.linkActions.unlinkDialog.confirming')
                            : t('cases.linkActions.unlinkDialog.confirm')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}