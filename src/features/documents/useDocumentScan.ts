import { useQuery } from '@tanstack/react-query'
import { getDocumentFile } from '@/api/documents'
import { queryClient } from '@/api/queryClient'

export interface ScanData {
    url: string // blob: URL, valid until the cache entry is removed
    isPdf: boolean
}

// The URL's lifetime equals the cache entry's. When the entry is removed (unused for
// gcTime, or the whole cache cleared at sign-out) the URL is revoked here. An effect
// cleanup would be wrong: StrictMode runs mount, cleanup, mount in dev and would
// revoke a URL that is still on screen.
queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'removed' || event.query.queryKey[0] !== 'scan') return
    const data = event.query.state.data as ScanData | undefined
    if (data) URL.revokeObjectURL(data.url)
})

export function useDocumentScan(id: string) {
    return useQuery({
        // Deliberately NOT under 'documents': invalidating documents must not refetch
        // the scan (a refetch would create a second blob URL and leak the first).
        queryKey: ['scan', id],
        queryFn: async (): Promise<ScanData> => {
            const blob = await getDocumentFile(id)
            return { url: URL.createObjectURL(blob), isPdf: blob.type === 'application/pdf' }
        },
        staleTime: Infinity, // the stored scan never changes
    })
}