import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { dismissDiscrepancy, resolveDiscrepancy } from '@/api/reconciliation'
import { refreshReconciliationViews } from '@/features/cases/reconciliationRefresh'

export type DecisionKind = 'resolve' | 'dismiss'

export function useDecideDiscrepancy(discrepancyId: string, kind: DecisionKind) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (note: string) =>
            kind === 'resolve'
                ? resolveDiscrepancy(discrepancyId, note)
                : dismissDiscrepancy(discrepancyId, note),
        onSuccess: () => refreshReconciliationViews(queryClient),
        onError: (error) => {
            // Both mean the screen is stale: reload what is behind the banner.
            if (
                error instanceof ApiError &&
                (error.code === 'BUSINESS_RULE' || error.code === 'CONCURRENT_MODIFICATION')
            ) {
                void queryClient.invalidateQueries({ queryKey: ['cases'] })
            }
        },
    })
}