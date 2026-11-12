import { useMutation, useQueryClient } from '@tanstack/react-query'
import { rejectDocument, verifyDocument } from '@/api/documents'
import { ApiError } from '@/api/errors'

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
        // Returned, so the mutation stays pending until the new status is on screen.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
        onError: refreshOnStale,
    })
}

export function useRejectDocument(documentId: string) {
    const queryClient = useQueryClient()
    const refreshOnStale = useRefreshOnStale()
    return useMutation({
        mutationFn: (reason: string) => rejectDocument(documentId, reason),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
        onError: refreshOnStale,
    })
}