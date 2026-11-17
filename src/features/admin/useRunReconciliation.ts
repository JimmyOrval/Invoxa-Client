import { useMutation, useQueryClient } from '@tanstack/react-query'
import { runReconciliation, type ReconciliationSummary } from '@/api/reconciliation'
import { refreshReconciliationViews } from '@/features/cases/reconciliationRefresh'

export function summaryHasChanges(s: ReconciliationSummary): boolean {
    return (
        s.casesCreated + s.casesChanged + s.casesDeleted + s.discrepanciesRaised + s.documentsClosed > 0
    )
}

export function useRunReconciliation() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: runReconciliation,
        // A run can create, change or delete cases and close documents. An all-zero run changed
        // nothing, so there is nothing to refresh.
        onSuccess: (summary) =>
            summaryHasChanges(summary) ? refreshReconciliationViews(queryClient) : undefined,
    })
}