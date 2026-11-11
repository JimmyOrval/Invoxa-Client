import { useTranslation } from 'react-i18next'
import type { DocumentStatus } from '@/api/documents'

const styles: Record<DocumentStatus, string> = {
    Pending: 'bg-status-pending text-status-pending-foreground',
    Verified: 'bg-status-verified text-status-verified-foreground',
    Closed: 'bg-status-closed text-status-closed-foreground',
    Rejected: 'bg-status-rejected text-status-rejected-foreground',
}

export function StatusBadge({ status }: { status: DocumentStatus }) {
    const { t } = useTranslation()
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
        >
            {t(`status.${status}`)}
        </span>
    )
}