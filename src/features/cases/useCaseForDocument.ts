
import { useQuery } from '@tanstack/react-query'
import { listCases } from '@/api/reconciliation'
import type { CaseListItem } from '@/api/reconciliation'

// The case a document is in, or null when reconciliation has not placed it yet.
export function useCaseForDocument(documentId: string) {
    return useQuery<CaseListItem | null>({
        // Under 'cases', so every decision's invalidation reaches it.
        queryKey: ['cases', 'forDocument', documentId],
        queryFn: async (): Promise<CaseListItem | null> => {
            const page = await listCases({ documentId, page: 1, pageSize: 1 })
            return page.items[0] ?? null
        },
    })
}
