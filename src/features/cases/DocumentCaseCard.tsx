import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { CaseStatusBadge } from '@/features/cases/CaseStatusBadge'
import { useCase } from '@/features/cases/useCase'
import { useCaseForDocument } from '@/features/cases/useCaseForDocument'
import { useReconciliationRefreshing } from '@/features/cases/reconciliationRefresh'

function Shell({ children }: { children: React.ReactNode }) {
    const { t } = useTranslation()
    return (
        <section className="bg-card space-y-3 rounded-lg border p-4">
            <h2 className="text-lg font-semibold">{t('documents.detail.case.title')}</h2>
            {children}
        </section>
    )
}

// Only rendered for Verified and Closed documents (the page decides).
export function DocumentCaseCard({ documentId }: { documentId: string }) {
    const { t } = useTranslation()
    const found = useCaseForDocument(documentId)
    const detail = useCase(found.data?.id)
    const updating = useReconciliationRefreshing()

    if (found.isPending) {
        return (
            <Shell>
                <p className="text-muted-foreground text-sm">{t('documents.detail.case.loading')}</p>
            </Shell>
        )
    }

    if (found.isError) {
        return (
            <Shell>
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(found.error))}
                </p>
                <Button variant="outline" onClick={() => found.refetch()}>
                    {t('common.retry')}
                </Button>
            </Shell>
        )
    }

    if (found.data === null) {
        return (
            <Shell>
                <p className="text-muted-foreground text-sm">{t('documents.detail.case.matching')}</p>
                {updating && (
                    <p role="status" className="text-muted-foreground text-sm">
                        {t('cases.updating')}
                    </p>
                )}
                <Button variant="outline" onClick={() => found.refetch()} disabled={found.isFetching}>
                    {found.isFetching ? t('cases.refreshing') : t('cases.refresh')}
                </Button>
            </Shell>
        )
    }

    if (detail.isError) {
        return (
            <Shell>
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(detail.error))}
                </p>
                <Button variant="outline" onClick={() => detail.refetch()}>
                    {t('common.retry')}
                </Button>
            </Shell>
        )
    }

    if (!detail.data) {
        return (
            <Shell>
                <p className="text-muted-foreground text-sm">{t('documents.detail.case.loading')}</p>
            </Shell>
        )
    }

    const issues = detail.data.discrepancies.filter(
        (d) =>
            d.status === 'Open' &&
            (d.documentId === documentId || d.relatedDocumentIds.includes(documentId)),
    )

    return (
        <Shell>
            <div className="flex flex-wrap items-center gap-3">
                <CaseStatusBadge status={detail.data.status} />
                {updating && (
                    <span role="status" className="text-muted-foreground text-sm">
                        {t('cases.updating')}
                    </span>
                )}
            </div>

            <div className="space-y-1 text-sm">
                {issues.length === 0 ? (
                    <p className="text-muted-foreground">{t('documents.detail.case.noIssues')}</p>
                ) : (
                    <>
                        <p className="text-muted-foreground">{t('documents.detail.case.openIssues')}</p>
                        <ul className="list-disc space-y-0.5 ps-5">
                            {issues.map((d) => (
                                <li key={d.id}>{t(`cases.discrepancy.types.${d.type}.title`)}</li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            <Link
                to={`/cases/${detail.data.id}`}
                className="text-primary text-sm font-medium underline-offset-4 hover:underline"
            >
                {t('documents.detail.case.open')}
            </Link>
        </Shell>
    )
}