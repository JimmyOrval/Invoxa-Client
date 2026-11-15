import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { errorMessageKey } from '@/api/errors'
import { reconciliationStatuses, type CaseListItem } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import { CaseStatusBadge } from '@/features/cases/CaseStatusBadge'
import { ChainIndicator } from '@/features/cases/ChainIndicator'
import { CASES_PAGE_SIZE, useCases } from '@/features/cases/useCases'
import { useCaseFilters } from '@/features/cases/useCaseFilters'
import { formatUploaded } from '@/features/documents/format'

function VendorText({ item }: { item: CaseListItem }) {
    const { t } = useTranslation()
    return item.vendorName ? (
        <span dir="auto">{item.vendorName}</span>
    ) : (
        <span className="text-muted-foreground">{t('cases.noVendor')}</span>
    )
}

export function CasesPage() {
    const { t } = useTranslation()
    const filters = useCaseFilters()
    const query = useCases({ status: filters.status, page: filters.page, pageSize: CASES_PAGE_SIZE })
    const data = query.data

    const header = (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">{t('cases.title')}</h1>
                <p className="text-muted-foreground max-w-2xl text-sm">{t('cases.description')}</p>
            </div>
            <Button variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}>
                {query.isFetching ? t('cases.refreshing') : t('cases.refresh')}
            </Button>
        </div>
    )

    const filterBar = (
        <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
                <label htmlFor="case-status" className="text-sm font-medium">
                    {t('cases.filters.status')}
                </label>
                <select
                    id="case-status"
                    value={filters.status ?? ''}
                    onChange={(e) => filters.setStatus(e.target.value)}
                    className="bg-background h-9 rounded-md border px-3 text-sm"
                >
                    <option value="">{t('cases.filters.allStatuses')}</option>
                    {reconciliationStatuses.map((s) => (
                        <option key={s} value={s}>
                            {t(`cases.status.${s}`)}
                        </option>
                    ))}
                </select>
            </div>
            {filters.status && (
                <Button variant="ghost" onClick={filters.clear}>
                    {t('cases.filters.clear')}
                </Button>
            )}
        </div>
    )

    if (!data) {
        return (
            <div className="space-y-6">
                {header}
                {query.isPending ? (
                    <p className="text-muted-foreground">{t('common.loading')}</p>
                ) : (
                    <div className="space-y-3">
                        <p role="alert" className="text-destructive">
                            {t(errorMessageKey(query.error))}
                        </p>
                        <Button variant="outline" onClick={() => query.refetch()}>
                            {t('common.retry')}
                        </Button>
                    </div>
                )}
            </div>
        )
    }

    const totalPages = Math.max(1, Math.ceil(data.totalCount / data.pageSize))
    const pastLastPage = data.items.length === 0 && filters.page > 1

    let body
    if (pastLastPage) {
        body = (
            <div className="space-y-3 py-8 text-center">
                <p className="text-muted-foreground">{t('cases.empty.pageEmpty')}</p>
                <Button variant="outline" onClick={() => filters.setPage(1)}>
                    {t('documents.firstPage')}
                </Button>
            </div>
        )
    } else if (data.items.length === 0) {
        body = filters.status ? (
            <p className="text-muted-foreground py-8 text-center">{t('cases.empty.noMatch')}</p>
        ) : (
            <div className="space-y-1 py-8 text-center">
                <p className="font-medium">{t('cases.empty.title')}</p>
                <p className="text-muted-foreground text-sm">{t('cases.empty.body')}</p>
            </div>
        )
    } else {
        body = (
            <>
                {/* Table from md up */}
                <div className="hidden overflow-x-auto rounded-lg border md:block">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-start">
                        <tr>
                            <th className="px-4 py-2 text-start font-medium">{t('cases.columns.vendor')}</th>
                            <th className="px-4 py-2 text-start font-medium">{t('cases.columns.chain')}</th>
                            <th className="px-4 py-2 text-center font-medium">
                                {t('cases.columns.status')}
                            </th>
                            <th className="px-4 py-2 text-start font-medium">
                                {t('cases.columns.discrepancies')}
                            </th>
                            <th className="px-4 py-2 text-start font-medium">{t('cases.columns.created')}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {data.items.map((c) => (
                            <tr key={c.id} className="hover:bg-muted/40 border-t">
                                <td className="px-4 py-3">
                                    <Link to={`/cases/${c.id}`} className="font-medium underline-offset-4 hover:underline">
                                        <VendorText item={c} />
                                    </Link>
                                </td>
                                <td className="px-4 py-3">
                                    <ChainIndicator item={c} />
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <CaseStatusBadge status={c.status} />
                                </td>
                                <td className="num px-4 py-3">{c.openDiscrepancies}</td>
                                <td className="px-4 py-3">
                                    <span className="num">{formatUploaded(c.createdAt)}</span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Cards below md; the whole card is one stretched link */}
                <ul className="space-y-3 md:hidden">
                    {data.items.map((c) => (
                        <li key={c.id} className="bg-card relative space-y-3 rounded-lg border p-4">
                            <div className="flex items-start justify-between gap-2">
                                <Link
                                    to={`/cases/${c.id}`}
                                    className="font-medium after:absolute after:inset-0"
                                >
                                    <VendorText item={c} />
                                </Link>
                                <CaseStatusBadge status={c.status} />
                            </div>
                            <ChainIndicator item={c} />
                            <div className="text-muted-foreground flex flex-wrap justify-between gap-2 text-xs">
                                <span>
                                    {t('cases.columns.discrepancies')}: <span className="num">{c.openDiscrepancies}</span>
                                </span>
                                <span className="num">{formatUploaded(c.createdAt)}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            </>
        )
    }

    return (
        <div className="space-y-6">
            {header}
            {filterBar}
            {body}
            {data.totalCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-muted-foreground text-sm">
                        {t('cases.total', { total: data.totalCount })}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={() => filters.setPage(filters.page - 1)}
                            disabled={filters.page <= 1}
                        >
                            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                            {t('documents.previous')}
                        </Button>
                        <span className="text-sm">
                            {t('documents.pageOf', { page: filters.page, pages: totalPages })}
                        </span>
                        <Button
                            variant="outline"
                            onClick={() => filters.setPage(filters.page + 1)}
                            disabled={filters.page >= totalPages}
                        >
                            {t('documents.next')}
                            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}