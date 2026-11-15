import { useTranslation } from 'react-i18next'
import type { ReconciliationStatus } from '@/api/reconciliation'

// Reuses the document status tokens; the text always carries the meaning.
const styles: Record<ReconciliationStatus, string> = {
    InProgress: 'bg-status-pending text-status-pending-foreground',
    FullyReconciled: 'bg-status-verified text-status-verified-foreground',
    HasDiscrepancy: 'bg-status-rejected text-status-rejected-foreground',
}

export function CaseStatusBadge({ status }: { status: ReconciliationStatus }) {
    const { t } = useTranslation()
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
        >
            {t(`cases.status.${status}`)}
        </span>
    )
}