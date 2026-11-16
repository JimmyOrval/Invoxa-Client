import { apiRequest } from './client'

export type VendorListItem = {
    id: string
    name: string
    taxId: string | null
}

// Ordered by name then id; feeds the report's vendor filter.
export function listVendors(): Promise<VendorListItem[]> {
    return apiRequest<VendorListItem[]>('/api/vendors')
}