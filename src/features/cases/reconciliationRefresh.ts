import { useSyncExternalStore } from 'react'
import type { QueryClient } from '@tanstack/react-query'

// Reconciliation runs in a background job, so a case (or a document closing) changes a few seconds
// after the decision that caused it. Refresh now, then again at these delays, then stop.
const REFRESH_DELAYS_MS = [2000, 6000]

// A decision can change cases, and a FullyReconciled case closes its documents.
function invalidateViews(queryClient: QueryClient) {
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['cases'] }),
        queryClient.invalidateQueries({ queryKey: ['documents'] }),
    ])
}

let activeWindows = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

// Returned promise = the immediate refetch, so a mutation stays pending until fresh data is on screen.
export function refreshReconciliationViews(queryClient: QueryClient) {
    const immediate = invalidateViews(queryClient)

    activeWindows += 1
    emit()
    REFRESH_DELAYS_MS.forEach((ms, i) => {
        setTimeout(() => {
            void invalidateViews(queryClient)
            if (i === REFRESH_DELAYS_MS.length - 1) {
                activeWindows -= 1
                emit()
            }
        }, ms)
    })

    return immediate
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

// True while a refresh window is open, for the quiet "Updating…" line.
export function useReconciliationRefreshing() {
    return useSyncExternalStore(
        subscribe,
        () => activeWindows > 0,
        () => false,
    )
}