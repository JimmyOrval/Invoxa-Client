import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { signOut } from 'firebase/auth'
import { auth } from '@/auth/firebase'
import { ApiError } from './errors'

// A 401 means the server did not accept the token at all. Sign out; the route guards
// then send the user to /sign-in. Only when a Firebase user exists: a client-side
// UNAUTHORIZED while signed out is expected and needs no action.
function handleUnauthorized(error: unknown) {
    if (error instanceof ApiError && error.code === 'UNAUTHORIZED' && auth.currentUser) {
        void signOut(auth)
    }
}

export const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleUnauthorized }),
    mutationCache: new MutationCache({ onError: handleUnauthorized }),
    defaultOptions: {
        queries: {
            // A 4xx will not change by asking again (403, 404, 409...). Network and 5xx get two retries.
            retry: (failureCount, error) => {
                if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false
                return failureCount < 2
            },
            staleTime: 15_000,
        },
        mutations: { retry: false },
    },
})