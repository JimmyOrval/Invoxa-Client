import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listCases, type ListCasesQuery } from '@/api/reconciliation'

export const CASES_PAGE_SIZE = 20

export function useCases(query: ListCasesQuery) {
    return useQuery({
        // Everything about cases lives under 'cases', so one invalidation reaches all of it (R4.7).
        queryKey: ['cases', 'list', query],
        queryFn: () => listCases(query),
        placeholderData: keepPreviousData,
    })
}