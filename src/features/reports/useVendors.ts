import { useQuery } from '@tanstack/react-query'
import { listVendors, type VendorListItem } from '@/api/vendors'

export function useVendors() {
    return useQuery<VendorListItem[]>({
        queryKey: ['vendors'],
        queryFn: listVendors,
    })
}