import { useMutation, useQueryClient } from '@tanstack/react-query'
import { retryExtraction } from '@/api/documents'
import { documentDetailKey } from '@/features/documents/useDocument'

export function useRetryExtraction(documentId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: () => retryExtraction(documentId),
        // The document goes back to Queued; the detail query then polls by itself.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: documentDetailKey(documentId) }),
    })
}