import { Navigate, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import { FullScreenMessage } from '@/components/FullScreenMessage'
import { Button } from '@/components/ui/button'
import { useAuth, useReadyUser } from './auth-context'
import type { UserRole } from '@/api/users'

// Wraps every screen that needs a signed-in, authorized user.
export function RequireAuth() {
    const { state, signOut } = useAuth()
    const location = useLocation()
    const { t } = useTranslation()

    switch (state.status) {
        case 'loading':
            return <FullScreenMessage title={t('common.loading')} />
        case 'signedOut':
            return (
                <Navigate
                    to="/sign-in"
                    replace
                    state={{ from: location.pathname + location.search }}
                />
            )
        case 'noAccess':
            return (
                <FullScreenMessage
                    title={t('auth.noAccess.title')}
                    description={t('auth.noAccess.description')}
                >
                    <Button variant="outline" onClick={() => void signOut()}>
                        {t('auth.signOut')}
                    </Button>
                </FullScreenMessage>
            )
        case 'error':
            return (
                <FullScreenMessage
                    title={t('common.somethingWrong')}
                    description={t(errorMessageKey(state.error))}
                >
                    <Button onClick={state.retry}>{t('common.retry')}</Button>
                    <Button variant="outline" onClick={() => void signOut()}>
                        {t('auth.signOut')}
                    </Button>
                </FullScreenMessage>
            )
        case 'ready':
            return <Outlet />
    }
}

// Wraps the sign-in route: only reachable when signed out.
export function RequireGuest() {
    const { state } = useAuth()
    const location = useLocation()
    const { t } = useTranslation()

    if (state.status === 'loading') {
        return <FullScreenMessage title={t('common.loading')} />
    }
    if (state.status === 'signedOut') return <Outlet />

    // Signed in at Firebase: go where the guard bounced them from (internal paths only), else home.
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from && from.startsWith('/') ? from : '/'} replace />
}

// Inside RequireAuth only. A convenience for the UI: the API (403) is the real enforcement.
export function RequireRole({ role }: { role: UserRole }) {
    const user = useReadyUser()
    return user.role === role ? <Outlet /> : <Navigate to="/" replace />
}