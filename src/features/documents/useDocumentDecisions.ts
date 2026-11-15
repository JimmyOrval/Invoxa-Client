import { useMutation, useQueryClient } from '@tanstack/react-query'
import { rejectDocument, verifyDocument } from '@/api/documents'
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
        mutationFn: () => verifyDocument(documentId),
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