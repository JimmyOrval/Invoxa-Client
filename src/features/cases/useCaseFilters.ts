import { useSearchParams } from 'react-router'
import { reconciliationStatuses, type ReconciliationStatus } from '@/api/reconciliation'

// The URL is the source of truth for the case list's filter and page.
export function useCaseFilters() {
    const [params, setParams] = useSearchParams()

    const status: ReconciliationStatus | undefined = reconciliationStatuses.find(
        (s) => s === params.get('status'),
    )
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
        page,
        // A filter change always goes back to page 1.
        setStatus: (value: string) => update({ status: value || null, page: null }),
        setPage: (value: number) => update({ page: value > 1 ? String(value) : null }),
        clear: () => update({ status: null, page: null }),
    }
}