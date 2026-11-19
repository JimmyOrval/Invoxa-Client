import { useTranslation } from 'react-i18next'

// Shown only while the first page's code loads (a deep link or a reload).
export function PageLoading() {
    const { t } = useTranslation()
    return (
        <div className="grid min-h-svh place-items-center">
            <p role="status" className="text-muted-foreground">
                {t('common.loading')}
            </p>
        </div>
    )
}