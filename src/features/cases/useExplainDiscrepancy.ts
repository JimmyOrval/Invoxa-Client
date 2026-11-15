import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { explainDiscrepancy, type ExplanationLanguage } from '@/api/reconciliation'

export function useExplainDiscrepancy(discrepancyId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (language: ExplanationLanguage) => explainDiscrepancy(discrepancyId, language),
        // The stored text is part of the case detail; no status changes, so no bounded refresh needed.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cases', 'detail'] }),
        onError: (error) => {
            // The discrepancy may be gone (case merged): reload so the page shows the truth.
            if (error instanceof ApiError && error.status === 404) {
                void queryClient.invalidateQueries({ queryKey: ['cases'] })
            }
        },
    })
}