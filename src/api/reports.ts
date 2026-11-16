import { apiRequest } from './client'

// Same members as the backend `Currency` enum. Declared here so this file does not
// depend on a name I have not seen in documents.ts.
export type SpendCurrency = 'USD' | 'LBP' | 'Other'

// One row = one vendor, one month of IssueDate, one currency.
// `total` is null for `Other` (never summed): show a count, never 0.
export type VendorSpendRow = {
    vendorId: string
    vendorName: string
    month: string // "yyyy-MM"
    currency: SpendCurrency
    total: number | null
    invoiceCount: number
}

export type VendorSpendParams = {
    from: string // yyyy-MM-dd, inclusive
    to: string // yyyy-MM-dd, inclusive, not before `from`, range at most 5 years
    vendorId?: string
}

export function getVendorSpend(params: VendorSpendParams): Promise<VendorSpendRow[]> {
    return apiRequest<VendorSpendRow[]>('/api/reports/vendor-spend', { query: params })
}