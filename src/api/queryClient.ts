import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './errors'

export const queryClient = new QueryClient({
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