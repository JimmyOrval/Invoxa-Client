import { useTranslation } from 'react-i18next'
import type { DocumentDetail } from '@/api/documents'

// extraFields is display-only (§5): never read by matching, never correctable. Keys and
// values are text from the document itself (any language), so they are data, not UI text.
export function ExtraFieldsList({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const entries = Object.entries(doc.extraFields)
    if (entries.length === 0) return null

    return (
        <section aria-label={t('documents.detail.extraFields.title')} className="space-y-2">
            <h2 className="text-sm font-medium">{t('documents.detail.extraFields.title')}</h2>
            <p className="text-muted-foreground text-sm">
                {t('documents.detail.extraFields.description')}
            </p>
            <dl className="rounded-lg border px-4">
                {entries.map(([key, value]) => (
                    <div key={key} className="space-y-0.5 border-t py-3 first:border-t-0">
                        <dt className="text-muted-foreground text-xs" dir="auto">
                            {key}
                        </dt>
                        <dd className="break-words" dir="auto">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}