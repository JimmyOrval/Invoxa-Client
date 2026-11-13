import { useQuery } from '@tanstack/react-query'
import { listAuditTrail } from '@/api/audit'

// Under 'documents' so a correction, Verify or Reject refreshes it while it is open.
// `enabled` is the panel's open state: nothing is fetched until the reviewer asks.
export function useAuditTrail(documentId: string, enabled: boolean) {
    return useQuery({
        queryKey: ['documents', 'audit', documentId],
        queryFn: () => listAuditTrail('Document', documentId),
        enabled,
    })
}