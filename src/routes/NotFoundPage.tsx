import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { FullScreenMessage } from '@/components/FullScreenMessage'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
    const { t } = useTranslation()
    return (
        <FullScreenMessage title={t('common.notFound')}>
            <Button asChild>
                <Link to="/">{t('common.backHome')}</Link>
            </Button>
        </FullScreenMessage>
    )
}