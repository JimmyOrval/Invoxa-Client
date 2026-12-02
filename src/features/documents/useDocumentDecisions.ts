import { useMutation, useQueryClient } from '@tanstack/react-query'
import { rejectDocument, reopenDocument, verifyDocument } from '@/api/documents'
import { ApiError } from '@/api/errors'
import { refreshReconciliationViews } from '@/features/cases/reconciliationRefresh'

// A 409 BUSINESS_RULE usually means the page is stale (another tab already decided
// the document), so refresh it. 'documents' also reaches the list.
function useRefreshOnStale() {
    const queryClient = useQueryClient()
    return (error: unknown) => {
        if (error instanceof ApiError && error.code === 'BUSINESS_RULE') {
            void queryClient.invalidateQueries({ queryKey: ['documents'] })
        }
    }
}

export function useVerifyDocument(documentId: string) {
    const queryClient = useQueryClient()
    const refreshOnStale = useRefreshOnStale()
    return useMutation({
        mutationFn: (expectedVersion: number) => verifyDocument(documentId, expectedVersion),
        // Verify enqueues reconciliation in the background, so the document's case appears a few seconds
        // later. This refreshes 'documents' and 'cases' now and again shortly after; the returned promise
        // keeps the mutation pending until the new status is on screen.
        onSuccess: () => refreshReconciliationViews(queryClient),
        onError: refreshOnStale,
    })
}

export function useRejectDocument(documentId: string) {
    const queryClient = useQueryClient()
    const refreshOnStale = useRefreshOnStale()
    return useMutation({
        mutationFn: (reason: string) => rejectDocument(documentId, reason),
        // Only a Pending document can be rejected, and Pending documents are in no case.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
        onError: refreshOnStale,
    })
}
// Reopen changes cases (the document leaves its case), so it refreshes like Verify does.
export function useReopenDocument() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, reason }: { id: string; reason: string }) => reopenDocument(id, reason),
        onSuccess: () => refreshReconciliationViews(queryClient),
        onError: (error) => {
            // The page is probably stale (already reopened, or closed meanwhile): show the real state.
            if (
                error instanceof ApiError &&
                (error.code === 'BUSINESS_RULE' || error.code === 'CONCURRENT_MODIFICATION')
            ) {
                void queryClient.invalidateQueries({ queryKey: ['documents'] })
                void queryClient.invalidateQueries({ queryKey: ['cases'] })
            }
        },
    })
}