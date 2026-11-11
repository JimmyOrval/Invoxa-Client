import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listDocuments, type DocumentListQuery } from '@/api/documents'

export const DOCUMENTS_PAGE_SIZE = 20
const POLL_MS = 3000

export function useDocuments(query: DocumentListQuery) {
    return useQuery({
        // Starts with 'documents' so the upload mutation's invalidation reaches it.
        queryKey: ['documents', 'list', query],
        queryFn: () => listDocuments(query),
        placeholderData: keepPreviousData,
        // Poll only while something on this page is still being extracted.
        refetchInterval: (q) =>
            q.state.data?.items.some(
                (d) => d.extractionStatus === 'Queued' || d.extractionStatus === 'Processing',
            )
                ? POLL_MS
                : false,
    })
}