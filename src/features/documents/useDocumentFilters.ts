import { useSearchParams } from 'react-router'
import {
    documentStatuses,
    documentTypes,
    type DocumentStatus,
    type DocumentType,
} from '@/api/documents'

// The URL is the source of truth for the list's filters and page.
export function useDocumentFilters() {
    const [params, setParams] = useSearchParams()

    const status: DocumentStatus | undefined = documentStatuses.find(
        (s) => s === params.get('status'),
    )
    const type: DocumentType | undefined = documentTypes.find((d) => d === params.get('type'))
    const rawPage = Number(params.get('page'))
    const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

    function update(changes: Record<string, string | null>) {
        const next = new URLSearchParams(params)
        for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value)
            else next.delete(key)
        }
        setParams(next)
    }

    return {
        status,
        type,
        page,
        // A filter change always goes back to page 1.
        setStatus: (value: string) => update({ status: value || null, page: null }),
        setType: (value: string) => update({ type: value || null, page: null }),
        setPage: (value: number) => update({ page: value > 1 ? String(value) : null }),
        clear: () => update({ status: null, type: null, page: null }),
    }
}