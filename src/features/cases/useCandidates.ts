import { useQuery } from '@tanstack/react-query'
import { getCandidates } from '@/api/reconciliation'

export function useCandidates(documentId: string) {
    return useQuery({
        // Under 'cases', so every decision's invalidation reaches an open picker.
        queryKey: ['cases', 'candidates', documentId],
        queryFn: () => getCandidates(documentId),
        // Candidates depend on stored decisions and other documents: always fetch fresh on open.
        staleTime: 0,
    })
}