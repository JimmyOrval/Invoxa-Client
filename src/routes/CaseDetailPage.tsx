import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { ApiError, errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { CaseChain } from '@/features/cases/CaseChain'
import { CaseStatusBadge } from '@/features/cases/CaseStatusBadge'
import { DiscrepancyList } from '@/features/cases/DiscrepancyList'
import { useCase } from '@/features/cases/useCase'
import { useReconciliationRefreshing } from '@/features/cases/reconciliationRefresh'

function BackLink() {
    const { t } = useTranslation()
    return (
        <Link
            to="/cases"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
            {t('cases.detail.back')}
        </Link>
    )
}

export function CaseDetailPage() {
    const { t } = useTranslation()
    const { id } = useParams()
    const query = useCase(id)
    const updating = useReconciliationRefreshing()

    if (query.isPending) {
        return <p className="text-muted-foreground">{t('common.loading')}</p>
    }

    // A recompute can merge or delete a case, so any 404 means "gone", even with older data cached.
    const gone = query.error instanceof ApiError && query.error.status === 404

    if (gone || !query.data) {
        return (
            <div className="space-y-3">
                <BackLink />
                <p role="alert" className={gone ? undefined : 'text-destructive'}>
                    {gone ? t('cases.detail.notFound') : t(errorMessageKey(query.error))}
                </p>
                {!gone && (
                    <Button variant="outline" onClick={() => query.refetch()}>
                        {t('common.retry')}
                    </Button>
                )}
            </div>
        )
    }

    const detail = query.data
    const vendorName = detail.documents.find((d) => d.vendorName)?.vendorName ?? null

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <BackLink />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-semibold">
                            {vendorName ? (
                                <span dir="auto">{vendorName}</span>
                            ) : (
                                t('cases.detail.title')
                            )}
                        </h1>
                        <CaseStatusBadge status={detail.status} />
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => query.refetch()}
                        disabled={query.isFetching}
                    >
                        {query.isFetching ? t('cases.refreshing') : t('cases.refresh')}
                    </Button>
                </div>
            </div>

            {updating && (
                <p role="status" className="text-muted-foreground text-sm">
                    {t('cases.updating')}
                </p>
            )}

            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
                <CaseChain detail={detail} />
                <DiscrepancyList
                    detail={detail}
                    onReload={async () => (await query.refetch()).isSuccess}
                />
            </div>
        </div>
    )
}