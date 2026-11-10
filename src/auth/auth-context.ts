import { createContext, useContext } from 'react'
import type { ApiError } from '@/api/errors'
import type { CurrentUser } from '@/api/users'

export type AuthState =
    | { status: 'loading' }
    | { status: 'signedOut' }
    | { status: 'noAccess' } // valid Firebase user, but the API says 403 (no active app_user)
    | { status: 'error'; error: ApiError; retry: () => void }
    | { status: 'ready'; user: CurrentUser }

export type AuthContextValue = {
    state: AuthState
    signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
    const value = useContext(AuthContext)
    if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
    return value
}

// For screens that sit behind RequireAuth: the user is guaranteed to exist.
export function useReadyUser(): CurrentUser {
    const { state } = useAuth()
    if (state.status !== 'ready') {
        throw new Error('useReadyUser used outside a signed-in route')
    }
    return state.user
}