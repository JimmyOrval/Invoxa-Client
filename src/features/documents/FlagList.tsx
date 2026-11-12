import { useTranslation } from 'react-i18next'
import type { CorrectableField, DocumentType, ReviewFlag } from '@/api/documents'
import { fieldsFor, labelKey } from '@/features/documents/fieldRules'
import { isBlocking } from '@/features/documents/flags'
import { cn } from '@/lib/utils'

interface Props {
    flags: ReviewFlag[]
    docType: DocumentType
    showField: boolean // prefix with the field's label (banner and dialog, not under a row)
}

export function FlagList({ flags, docType, showField }: Props) {
    const { t } = useTranslation()
    const rows: string[] = fieldsFor(docType)

    return (
        <ul className="space-y-1.5">
            {flags.map((flag) => {
                const blocking = isBlocking(flag)
                // A prefix only for a field this type actually shows; otherwise none
                // (never a missing translation key).
                const field =
                    showField && flag.fieldName !== null && rows.includes(flag.fieldName)
                        ? (flag.fieldName as CorrectableField)
                        : null
                return (
                    <li
                        key={`${flag.code}-${flag.fieldName ?? ''}`}
                        className="flex items-start gap-2 text-sm"
                    >
                        <span
                            className={cn(
                                'shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium',
                                blocking
                                    ? 'bg-status-rejected text-status-rejected-foreground'
                                    : 'bg-status-pending text-status-pending-foreground',
                            )}
                        >
                            {t(
                                blocking
                                    ? 'documents.detail.flags.blocking'
                                    : 'documents.detail.flags.advisory',
                            )}
                        </span>
                        <span>
                            {field && (
                                <span className="font-medium">{t(labelKey(docType, field))}: </span>
                            )}
                            {t(`documents.detail.flags.messages.${flag.code}`)}
                        </span>
                    </li>
                )
            })}
        </ul>
    )
}