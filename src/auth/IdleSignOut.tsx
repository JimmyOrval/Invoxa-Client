import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from './auth-context'
import { useIdleSignOut } from './useIdleSignOut'

function formatClock(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function IdleSignOut() {
    const { t } = useTranslation()
    const { signOut } = useAuth()
    const { secondsLeft, stay } = useIdleSignOut()

    return (
        <Dialog
            open={secondsLeft !== null}
            onOpenChange={(open) => {
                if (!open) stay() // Esc or a click outside means "I am still here"
            }}
        >
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t('auth.idle.title')}</DialogTitle>
                    <DialogDescription>{t('auth.idle.description')}</DialogDescription>
                </DialogHeader>
                <p className="text-sm">
                    {t('auth.idle.timeLeft')}{' '}
                    <span className="num text-lg font-semibold">{formatClock(secondsLeft ?? 0)}</span>
                </p>
                <DialogFooter>
                    <Button variant="outline" onClick={() => void signOut()}>
                        {t('auth.idle.signOutNow')}
                    </Button>
                    <Button onClick={stay}>{t('auth.idle.stay')}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}