import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { removeLinkExclusion } from '@/api/reconciliation'
import type { LinkPair } from '@/features/cases/useLinkDecision'
import { refreshReconciliationViews } from '@/features/cases/reconciliationRefresh'

export function useRemoveExclusion() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ upstreamId, downstreamId }: LinkPair) => removeLinkExclusion(upstreamId, downstreamId),
        // The pair may now match automatically in the background job: refresh now and shortly after.
        onSuccess: () => refreshReconciliationViews(queryClient),
        onError: (error) => {
            // A refused undo usually means the screen is stale (a document was reopened or closed).
            if (error instanceof ApiError && (error.code === 'BUSINESS_RULE' || error.status === 404)) {
                void queryClient.invalidateQueries({ queryKey: ['cases'] })
            }
        },
    })
}