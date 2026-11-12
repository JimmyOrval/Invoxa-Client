import { useTranslation } from 'react-i18next'
import { LoaderCircle } from 'lucide-react'
import type { DocumentDetail } from '@/api/documents'
import { errorMessageKey } from '@/api/errors'
import { useReadyUser } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { useRetryExtraction } from '@/features/documents/useRetryExtraction'

export function DocumentStatePanel({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const user = useReadyUser()
    const retry = useRetryExtraction(doc.id)

    if (doc.status === 'Rejected') {
        return (
            <div className="bg-status-rejected text-status-rejected-foreground space-y-1 rounded-lg p-4">
                <h2 className="font-medium">{t('documents.detail.rejected.title')}</h2>
                <p className="text-sm">
                    <span className="font-medium">{t('documents.detail.rejected.reason')}: </span>
                    {/* Written by a person or by the server's type check: data, not UI text. */}
                    <span dir="auto">{doc.rejectionReason ?? '—'}</span>
                </p>
            </div>
        )
    }

    if (doc.extractionStatus === 'Queued' || doc.extractionStatus === 'Processing') {
        return (
            <div className="space-y-1 rounded-lg border p-4" role="status">
                <h2 className="flex items-center gap-2 font-medium">
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    {t('documents.detail.extraction.runningTitle')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('documents.detail.extraction.runningBody')}
                </p>
            </div>
        )
    }

    if (doc.extractionStatus === 'Failed') {
        return (
            <div className="border-destructive/40 space-y-3 rounded-lg border p-4">
                <div className="space-y-1">
                    <h2 className="text-destructive font-medium">
                        {t('documents.detail.extraction.failedTitle')}
                    </h2>
                    <p className="text-sm">{t('documents.detail.extraction.failedBody')}</p>
                </div>
                {doc.extractionError && (
                    <p className="text-muted-foreground text-xs">
                        <span className="font-medium">
                            {t('documents.detail.extraction.technical')}:{' '}
                        </span>
                        <span dir="auto">{doc.extractionError}</span>
                    </p>
                )}
                {user.role === 'Admin' ? (
                    <div className="space-y-2">
                        <Button onClick={() => retry.mutate()} disabled={retry.isPending}>
                            {retry.isPending
                                ? t('documents.detail.extraction.retrying')
                                : t('documents.detail.extraction.retry')}
                        </Button>
                        {retry.isError && (
                            <p role="alert" className="text-destructive text-sm">
                                {t(errorMessageKey(retry.error))}
                            </p>
                        )}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">
                        {t('documents.detail.extraction.adminOnly')}
                    </p>
                )}
            </div>
        )
    }

    return null
}