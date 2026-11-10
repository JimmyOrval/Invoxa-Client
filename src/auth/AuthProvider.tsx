import { useEffect, useRef, useState, type ReactNode } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { getCurrentUser } from '@/api/users'
import { auth } from './firebase'
import { AuthContext, type AuthState } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
    const queryClient = useQueryClient()

    // undefined = Firebase has not reported yet; null = signed out; string = signed-in uid
    const [uid, setUid] = useState<string | null | undefined>(undefined)
    const lastUid = useRef<string | null | undefined>(undefined)

    useEffect(() => {
        return onAuthStateChanged(auth, (user) => {
            const next = user?.uid ?? null
            if (lastUid.current !== next) {
                // A different person (or nobody): the previous user's cached data must not survive.
                queryClient.clear()
                lastUid.current = next
            }
            setUid(next)
        })
    }, [queryClient])

    const me = useQuery({
        queryKey: ['me', uid],
        queryFn: getCurrentUser,
        enabled: typeof uid === 'string',
    })

    let state: AuthState
    if (uid === undefined) {
        state = { status: 'loading' }
    } else if (uid === null) {
        state = { status: 'signedOut' }
    } else if (me.error instanceof ApiError && me.error.code === 'FORBIDDEN') {
        state = { status: 'noAccess' } // checked before cached data, so a deactivation shows at once
    } else if (me.data) {
        state = { status: 'ready', user: me.data }
    } else if (me.error) {
        const error =
            me.error instanceof ApiError ? me.error : new ApiError('UNKNOWN_ERROR', 0, 'Unknown error')
        state = { status: 'error', error, retry: () => void me.refetch() }
    } else {
        state = { status: 'loading' }
    }

    return (
        <AuthContext.Provider value={{ state, signOut: () => firebaseSignOut(auth) }}>
            {children}
        </AuthContext.Provider>
    )
}