import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

// Shown when a route crashes or its code fails to load. A reload fixes the usual cause
// (a chunk that did not download), so that is the one action offered.
export function RouteError() {
    const { t } = useTranslation()
    return (
        <div className="grid min-h-[50svh] place-items-center p-4">
            <div role="alert" className="max-w-md space-y-3 text-center">
                <h1 className="text-xl font-semibold">{t('common.somethingWrong')}</h1>
                <p className="text-muted-foreground text-sm">{t('common.routeErrorBody')}</p>
                <Button onClick={() => window.location.reload()}>{t('common.reloadPage')}</Button>
            </div>
        </div>
    )
}