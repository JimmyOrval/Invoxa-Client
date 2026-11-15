import { useQuery } from '@tanstack/react-query'
import { getCase } from '@/api/reconciliation'

export function useCase(id: string | undefined) {
    return useQuery({
        queryKey: ['cases', 'detail', id],
        queryFn: () => getCase(id as string),
        enabled: id !== undefined,
    })
}