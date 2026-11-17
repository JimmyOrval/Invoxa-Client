import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { ApiError, errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { DocumentStatePanel } from '@/features/documents/DocumentStatePanel'
import { ScanViewer } from '@/features/documents/ScanViewer'
import { StatusBadge } from '@/features/documents/StatusBadge'
import { useDocument } from '@/features/documents/useDocument'
import { DocumentReview } from '@/features/documents/DocumentReview'
import { AuditPanel } from '@/features/documents/AuditPanel'
import { DocumentCaseCard } from '@/features/cases/DocumentCaseCard'
import { ReopenCard } from '@/features/documents/ReopenCard'

function BackLink() {
    const { t } = useTranslation()
    return (
        <Link
            to="/documents"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
            {t('documents.detail.back')}
        </Link>
    )
}

export function DocumentDetailPage() {
    const { t } = useTranslation()
    const { id } = useParams()
    const query = useDocument(id)

    if (query.isPending) {
        return <p className="text-muted-foreground">{t('common.loading')}</p>
    }

    if (!query.data) {
        // Any 404 means "no such document", including a malformed id, where ASP.NET's
        // route constraint answers 404 with an empty body (UNKNOWN_ERROR).
        const notFound = query.error instanceof ApiError && query.error.status === 404
        return (
            <div className="space-y-3">
                <BackLink />
                <p role="alert" className="text-destructive">
                    {notFound ? t('documents.detail.notFound') : t(errorMessageKey(query.error))}
                </p>
                {!notFound && (
                    <Button variant="outline" onClick={() => query.refetch()}>
                        {t('common.retry')}
                    </Button>
                )}
            </div>
        )
    }

    const d = query.data

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <BackLink />
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-semibold">{t(`documentTypes.${d.type}.label`)}</h1>
                    <StatusBadge status={d.status} />
                </div>
            </div>

            {/* Scan first in the DOM: start side on wide screens, on top on phones. */}
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="lg:sticky lg:top-20">
                    <ScanViewer documentId={d.id} />
                </div>

                <section className="min-w-0 space-y-4">
                    <DocumentStatePanel doc={d} />
                    {d.extractionStatus === 'Completed' && <DocumentReview doc={d} />}
                    {(d.status === 'Verified' || d.status === 'Closed') && (
                        <>
                            <DocumentCaseCard documentId={d.id} />
                            <ReopenCard doc={d} />
                        </>
                    )}
                    <AuditPanel doc={d} />
                </section>
            </div>
        </div>
    )
}