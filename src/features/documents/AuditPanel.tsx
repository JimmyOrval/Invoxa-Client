import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { AuditEntry } from '@/api/audit'
import type { DocumentDetail } from '@/api/documents'
import { errorMessageKey } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { ValueText } from '@/features/documents/DocumentFields'
import { isCorrectableField, labelKey } from '@/features/documents/fieldRules'
import { formatUploaded } from '@/features/documents/format'
import { useAuditTrail } from '@/features/documents/useAuditTrail'
import { cn } from '@/lib/utils'

function EntryDetail({ entry, docType }: { entry: AuditEntry; docType: DocumentDetail['type'] }) {
    const { t } = useTranslation()

    if (entry.action === 'FieldCorrected' && isCorrectableField(entry.fieldName)) {
        return (
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm">
                <span className="text-muted-foreground">
                    {t(labelKey(docType, entry.fieldName))}:
                </span>
                <ValueText field={entry.fieldName} raw={entry.oldValue} />
                <ChevronRight className="size-3 rtl:rotate-180" aria-hidden />
                <ValueText field={entry.fieldName} raw={entry.newValue} />
            </p>
        )
    }

    // Reject and Reopen keep their reason in newValue: user text, shown as data.
    if (
        (entry.action === 'DocumentRejected' || entry.action === 'DocumentReopened') &&
        entry.newValue
    ) {
        return (
            <p className="text-sm">
                <span className="text-muted-foreground">{t('documents.detail.audit.reason')}: </span>
                <span dir="auto">{entry.newValue}</span>
            </p>
        )
    }

    // Verify and the link actions carry only ids in newValue: nothing useful to a person.
    return null
}

export function AuditPanel({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const [open, setOpen] = useState(false)
    const query = useAuditTrail(doc.id, open)
    const panelId = 'audit-panel'

    function body() {
        if (query.isPending) {
            return <p className="text-muted-foreground text-sm">{t('common.loading')}</p>
        }
        if (!query.data) {
            return (
                <div className="space-y-2">
                    <p role="alert" className="text-destructive text-sm">
                        {t(errorMessageKey(query.error))}
                    </p>
                    <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                        {t('common.retry')}
                    </Button>
                </div>
            )
        }
        if (query.data.length === 0) {
            return <p className="text-muted-foreground text-sm">{t('documents.detail.audit.empty')}</p>
        }
        // The API sends oldest first; the reviewer wants the latest action on top.
        const entries = [...query.data].reverse()
        return (
            <ol className="space-y-3">
                {entries.map((entry) => (
                    <li key={entry.id} className="space-y-0.5 border-s-2 ps-3">
                        <p className="text-sm font-medium">
                            {t(`documents.detail.audit.actions.${entry.action}`, {
                                defaultValue: entry.action,
                            })}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {t('documents.detail.audit.by')} <span dir="auto">{entry.userName}</span>
                            {' · '}
                            <span className="num">{formatUploaded(entry.occurredAt)}</span>
                        </p>
                        <EntryDetail entry={entry} docType={doc.type} />
                    </li>
                ))}
            </ol>
        )
    }

    return (
        <section className="rounded-lg border">
            <h2>
                <Button
                    variant="ghost"
                    className="w-full justify-between"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((v) => !v)}
                >
                    {t('documents.detail.audit.title')}
                    <ChevronDown className={cn('transition-transform', open && 'rotate-180')} aria-hidden />
                </Button>
            </h2>
            {open && (
                <div id={panelId} className="border-t p-4">
                    {body()}
                </div>
            )}
        </section>
    )
}