import { useTranslation } from 'react-i18next'
import { UsersSection } from '@/features/admin/UsersSection'
import { ReconciliationSection } from '@/features/admin/ReconciliationSection'

export function AdminPage() {
    const { t } = useTranslation()
    return (
        <div className="space-y-8">
            <div className="space-y-1">
                <h1 className="text-xl font-semibold">{t('admin.title')}</h1>
                <p className="text-muted-foreground">{t('admin.description')}</p>
            </div>
            <UsersSection />
            <ReconciliationSection />
        </div>
    )
}