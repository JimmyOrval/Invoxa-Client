import { useQuery } from '@tanstack/react-query'
import { getDocument } from '@/api/documents'

const POLL_MS = 3000

export function documentDetailKey(id: string) {
    // Starts with 'documents' so one invalidation reaches the list and the detail.
    return ['documents', 'detail', id] as const
}

export function useDocument(id: string | undefined) {
    return useQuery({
        queryKey: documentDetailKey(id ?? ''),
        queryFn: () => getDocument(id as string),
        enabled: Boolean(id),
        // Poll only while extraction is still running; Completed and Failed stop it.
        refetchInterval: (q) => {
            const status = q.state.data?.extractionStatus
            return status === 'Queued' || status === 'Processing' ? POLL_MS : false
        },
    })
}