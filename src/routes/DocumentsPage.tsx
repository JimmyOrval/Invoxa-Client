import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react'
import {
    documentStatuses,
    documentTypes,
    type DocumentListItem,
} from '@/api/documents'
import { errorMessageKey } from '@/api/errors'
import { Button, buttonVariants } from '@/components/ui/button'
import { StatusBadge } from '@/features/documents/StatusBadge'
import { formatAmount, formatUploaded } from '@/features/documents/format'
import { useDocumentFilters } from '@/features/documents/useDocumentFilters'
import { DOCUMENTS_PAGE_SIZE, useDocuments } from '@/features/documents/useDocuments'

const selectClass = 'bg-background h-9 rounded-md border px-3 text-sm'

function ExtractionNote({ doc }: { doc: DocumentListItem }) {
    const { t } = useTranslation()
    if (doc.extractionStatus === 'Queued' || doc.extractionStatus === 'Processing') {
        return (
            <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                <LoaderCircle className="size-3 animate-spin" aria-hidden />
                {t('documents.extraction.running')}
            </span>
        )
    }
    if (doc.extractionStatus === 'Failed') {
        return <span className="text-destructive text-xs">{t('documents.extraction.failed')}</span>
    }
    return null
}

function Amount({ doc }: { doc: DocumentListItem }) {
    const { t } = useTranslation()
    if (doc.totalAmount === null) return <>—</>
    return (
        <>
            <span className="num">{formatAmount(doc.totalAmount)}</span>{' '}
            {doc.currency === 'Other' ? t('documents.currencyOther') : doc.currency}
        </>
    )
}

function Vendor({ doc }: { doc: DocumentListItem }) {
    return <span dir="auto">{doc.vendorName ?? '—'}</span>
}

function Plain({ value }: { value: string | null }) {
    return value ? <span className="num">{value}</span> : <>—</>
}

export function DocumentsPage() {
    const { t } = useTranslation()
    const filters = useDocumentFilters()
    const query = useDocuments({
        status: filters.status,
        type: filters.type,
        page: filters.page,
        pageSize: DOCUMENTS_PAGE_SIZE,
    })

    const data = query.data
    const pages = data ? Math.max(1, Math.ceil(data.totalCount / data.pageSize)) : 1
    const filtered = filters.status !== undefined || filters.type !== undefined

    function renderBody() {
        if (query.isPending) {
            return <p className="text-muted-foreground">{t('common.loading')}</p>
        }
        if (!data) {
            return (
                <div className="space-y-3">
                    <p role="alert" className="text-destructive">
                        {t(errorMessageKey(query.error))}
                    </p>
                    <Button variant="outline" onClick={() => query.refetch()}>
                        {t('common.retry')}
                    </Button>
                </div>
            )
        }
        if (data.items.length === 0) {
            if (filters.page > 1) {
                return (
                    <div className="space-y-3">
                        <p className="text-muted-foreground">{t('documents.empty.pageEmpty')}</p>
                        <Button variant="outline" onClick={() => filters.setPage(1)}>
                            {t('documents.firstPage')}
                        </Button>
                    </div>
                )
            }
            if (filtered) {
                return (
                    <div className="space-y-3">
                        <p className="text-muted-foreground">{t('documents.empty.noMatch')}</p>
                        <Button variant="outline" onClick={filters.clear}>
                            {t('documents.filters.clear')}
                        </Button>
                    </div>
                )
            }
            return (
                <div className="space-y-3">
                    <h2 className="text-lg font-medium">{t('documents.empty.title')}</h2>
                    <p className="text-muted-foreground">{t('documents.empty.body')}</p>
                    <Link to="/upload" className={buttonVariants()}>
                        {t('documents.upload')}
                    </Link>
                </div>
            )
        }

        return (
            <div className={query.isPlaceholderData ? 'opacity-60' : undefined}>
                {/* Desktop: table */}
                <div className="hidden overflow-x-auto rounded-lg border md:block">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.type')}</th>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.vendor')}</th>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.number')}</th>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.date')}</th>
                            <th className="px-4 py-3 text-end font-medium">{t('documents.columns.total')}</th>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.status')}</th>
                            <th className="px-4 py-3 text-start font-medium">{t('documents.columns.uploaded')}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {data.items.map((doc) => (
                            <tr key={doc.id} className="border-t">
                                <td className="px-4 py-3">
                                    <Link
                                        to={`/documents/${doc.id}`}
                                        className="font-medium underline-offset-4 hover:underline"
                                    >
                                        {t(`documentTypes.${doc.type}.label`)}
                                    </Link>
                                </td>
                                <td className="px-4 py-3"><Vendor doc={doc} /></td>
                                <td className="px-4 py-3"><Plain value={doc.documentNumber} /></td>
                                <td className="px-4 py-3"><Plain value={doc.issueDate} /></td>
                                <td className="px-4 py-3 text-end whitespace-nowrap"><Amount doc={doc} /></td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-col items-start gap-1">
                                        <StatusBadge status={doc.status} />
                                        <ExtractionNote doc={doc} />
                                    </div>
                                </td>
                                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                                    <span className="num">{formatUploaded(doc.createdAt)}</span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Phone: cards */}
                <ul className="space-y-3 md:hidden">
                    {data.items.map((doc) => (
                        <li
                            key={doc.id}
                            className="hover:bg-muted/30 relative space-y-2 rounded-lg border p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                {/* Stretched link: the whole card opens the document. */}
                                <Link
                                    to={`/documents/${doc.id}`}
                                    className="font-medium after:absolute after:inset-0"
                                >
                                    {t(`documentTypes.${doc.type}.label`)}
                                </Link>
                                <StatusBadge status={doc.status} />
                            </div>
                            <p><Vendor doc={doc} /></p>
                            <p className="text-muted-foreground text-sm">
                                <Plain value={doc.documentNumber} />
                                {' · '}
                                <Plain value={doc.issueDate} />
                            </p>
                            <p className="font-medium"><Amount doc={doc} /></p>
                            <div className="flex items-center justify-between gap-3">
                                <ExtractionNote doc={doc} />
                                <span className="text-muted-foreground num ms-auto text-xs">
                                    {formatUploaded(doc.createdAt)}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>

                {/* Pager */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-muted-foreground text-sm">
                        {t('documents.total', { count: data.totalCount })}
                        {' · '}
                        {t('documents.pageOf', { page: data.page, pages })}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            disabled={data.page <= 1}
                            onClick={() => filters.setPage(filters.page - 1)}
                        >
                            <ChevronLeft className="rtl:rotate-180" aria-hidden />
                            {t('documents.previous')}
                        </Button>
                        <Button
                            variant="outline"
                            disabled={data.page >= pages}
                            onClick={() => filters.setPage(filters.page + 1)}
                        >
                            {t('documents.next')}
                            <ChevronRight className="rtl:rotate-180" aria-hidden />
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold">{t('documents.title')}</h1>
                <Link to="/upload" className={buttonVariants()}>
                    {t('documents.upload')}
                </Link>
            </div>

            <div className="flex flex-wrap items-end gap-4">
                <label className="flex flex-col gap-1 text-sm font-medium">
                    {t('documents.filters.status')}
                    <select
                        className={selectClass}
                        value={filters.status ?? ''}
                        onChange={(e) => filters.setStatus(e.target.value)}
                    >
                        <option value="">{t('documents.filters.allStatuses')}</option>
                        {documentStatuses.map((s) => (
                            <option key={s} value={s}>
                                {t(`status.${s}`)}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium">
                    {t('documents.filters.type')}
                    <select
                        className={selectClass}
                        value={filters.type ?? ''}
                        onChange={(e) => filters.setType(e.target.value)}
                    >
                        <option value="">{t('documents.filters.allTypes')}</option>
                        {documentTypes.map((d) => (
                            <option key={d} value={d}>
                                {t(`documentTypes.${d}.label`)}
                            </option>
                        ))}
                    </select>
                </label>
                {filtered && (
                    <Button variant="ghost" onClick={filters.clear}>
                        {t('documents.filters.clear')}
                    </Button>
                )}
            </div>

            {renderBody()}
        </div>
    )
}