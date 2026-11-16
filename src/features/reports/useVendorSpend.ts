import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getVendorSpend, type VendorSpendParams, type VendorSpendRow } from '@/api/reports'

// null params = the range is invalid, so nothing is requested.
// Key is under 'reports' (not 'documents'), so document invalidations do not touch it;
// staleTime 0 means it refetches whenever the page is opened.
export function useVendorSpend(params: VendorSpendParams | null) {
    return useQuery<VendorSpendRow[]>({
        queryKey: ['reports', 'vendor-spend', params],
        queryFn: () => (params ? getVendorSpend(params) : Promise.resolve([])),
        enabled: params !== null,
        placeholderData: keepPreviousData,
        staleTime: 0,
    })
}