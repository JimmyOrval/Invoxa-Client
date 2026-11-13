import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import type { DocumentDetail, ReviewFlag } from '@/api/documents'
import { Button } from '@/components/ui/button'
import { DocumentActions } from '@/features/documents/DocumentActions'
import { DocumentFields } from '@/features/documents/DocumentFields'
import { FlagList } from '@/features/documents/FlagList'
import { fieldsFor } from '@/features/documents/fieldRules'
import { documentDetailKey } from '@/features/documents/useDocument'
import { LineItemsTable } from '@/features/documents/LineItemsTable'
import { ExtraFieldsList } from '@/features/documents/ExtraFieldsList'

function ConflictBanner({ reloading, onReload }: { reloading: boolean; onReload: () => void }) {
    const { t } = useTranslation()
    return (
        <div
            role="alert"
            className="bg-status-pending text-status-pending-foreground space-y-2 rounded-lg p-4"
        >
            <h2 className="font-medium">{t('documents.detail.conflict.title')}</h2>
            <p className="text-sm">{t('documents.detail.conflict.body')}</p>
            <Button variant="outline" size="sm" disabled={reloading} onClick={onReload}>
                {reloading
                    ? t('documents.detail.conflict.reloading')
                    : t('documents.detail.conflict.reload')}
            </Button>
        </div>
    )
}

// Everything the reviewer does on a document whose extraction finished: flags, field
// editing, Verify and Reject. It owns the two pieces of state they share: "a row is
// open" (Verify waits) and "someone else changed the document" (everything locks).
export function DocumentReview({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    const [editing, setEditing] = useState(false)
    const [conflict, setConflict] = useState(false)
    const [reloading, setReloading] = useState(false)

    const rowFields = new Set<string>(fieldsFor(doc.type))
    const isRowFlag = (f: ReviewFlag) => f.fieldName !== null && rowFields.has(f.fieldName)
    const rowFlags = doc.flags.filter(isRowFlag)
    // Document-level flags, plus any field flag whose field has no row (never dropped).
    const generalFlags = doc.flags.filter((f) => !isRowFlag(f))

    async function reload() {
        setReloading(true)
        try {
            const key = documentDetailKey(doc.id)
            await queryClient.invalidateQueries({ queryKey: key })
            // A failed refetch leaves the query in 'error': keep the banner so it can be retried.
            if (queryClient.getQueryState(key)?.status !== 'error') setConflict(false)
        } finally {
            setReloading(false)
        }
    }

    return (
        <div className="space-y-4">
            {conflict && <ConflictBanner reloading={reloading} onReload={() => void reload()} />}

            {generalFlags.length > 0 && (
                <section
                    aria-label={t('documents.detail.flags.generalTitle')}
                    className="space-y-2 rounded-lg border p-4"
                >
                    <h2 className="text-sm font-medium">{t('documents.detail.flags.generalTitle')}</h2>
                    <FlagList flags={generalFlags} docType={doc.type} showField />
                </section>
            )}

            <DocumentFields
                doc={doc}
                flags={rowFlags}
                locked={conflict}
                onEditingChange={setEditing}
                onConflict={() => setConflict(true)}
            />

            <ExtraFieldsList doc={doc} />
            <LineItemsTable doc={doc} />

            <DocumentActions
                doc={doc}
                blockedByEdit={editing}
                locked={conflict}
                onConflict={() => setConflict(true)}
            />
        </div>
    )
}