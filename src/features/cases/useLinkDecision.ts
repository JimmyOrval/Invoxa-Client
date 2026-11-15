import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { confirmLink, forbidLink } from '@/api/reconciliation'
import { refreshReconciliationViews } from '@/features/cases/reconciliationRefresh'

export type LinkDecisionKind = 'confirm' | 'forbid'

// upstream = the earlier document in the chain.
export type LinkPair = { upstreamId: string; downstreamId: string }

export function useLinkDecision(kind: LinkDecisionKind) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ upstreamId, downstreamId }: LinkPair) =>
            kind === 'confirm'
                ? confirmLink(upstreamId, downstreamId)
                : forbidLink(upstreamId, downstreamId),
        // Reconciliation is a background job: refresh now and again shortly after (R4.4).
        onSuccess: () => refreshReconciliationViews(queryClient),
        onError: (error) => {
            // A refused decision usually means the screen is stale (a document was closed or the case changed).
            if (error instanceof ApiError && (error.code === 'BUSINESS_RULE' || error.status === 404)) {
                void queryClient.invalidateQueries({ queryKey: ['cases'] })
            }
        },
    })
}