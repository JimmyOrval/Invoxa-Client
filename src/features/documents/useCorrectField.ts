import { useMutation, useQueryClient } from '@tanstack/react-query'
import { correctField, type CorrectableField } from '@/api/documents'
import { ApiError } from '@/api/errors'

export function useCorrectField(documentId: string) {
    const queryClient = useQueryClient()
    return useMutation({
            mutationFn: (v: {
                field: CorrectableField
                value: string
                confirmLargeChange: boolean
                expectedVersion: number
            }) => correctField(documentId, v.field, v.value, v.confirmLargeChange, v.expectedVersion),
        // Returning the promise keeps the mutation pending until the detail is refetched,
        // so the row closes only once the new value is on screen. 'documents' also
        // reaches the list.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
        // 409 BUSINESS_RULE: the document is probably no longer Pending. Refresh the page.
        onError: (error) => {
            if (error instanceof ApiError && error.code === 'BUSINESS_RULE') {
                void queryClient.invalidateQueries({ queryKey: ['documents'] })
            }
        },
    })
}