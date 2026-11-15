import { useQuery } from '@tanstack/react-query'
import { getExclusions } from '@/api/reconciliation'

export function useExclusions(documentId: string) {
    return useQuery({
        // Under 'cases', so every decision's invalidation reaches an open picker.
        queryKey: ['cases', 'exclusions', documentId],
        queryFn: () => getExclusions(documentId),
        staleTime: 0,
    })
}