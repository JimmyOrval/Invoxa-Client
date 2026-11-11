import { apiRequest } from './client'
import type { PagedResult } from './paging'

export type DocumentType = 'Invoice' | 'PurchaseOrder' | 'PaymentVoucher' | 'BankStatement'
export type DocumentStatus = 'Pending' | 'Verified' | 'Closed' | 'Rejected'
export type ExtractionStatus = 'Queued' | 'Processing' | 'Completed' | 'Failed'
export type Currency = 'USD' | 'LBP' | 'Other'
export type ImageQuality = 'Clear' | 'Degraded' | 'Poor'

export const documentTypes: DocumentType[] = [
    'Invoice',
    'PurchaseOrder',
    'PaymentVoucher',
    'BankStatement',
]

// Mirrors DocumentListItemDto (§6). Dates are yyyy-MM-dd, createdAt is ISO UTC.
export interface DocumentListItem {
    id: string
    type: DocumentType
    status: DocumentStatus
    extractionStatus: ExtractionStatus
    vendorName: string | null
    documentNumber: string | null
    issueDate: string | null
    totalAmount: number | null
    currency: Currency | null
    createdAt: string
}

// 202 body of POST /api/documents.
export interface UploadResponse {
    documentId: string
}

// POST /api/documents (multipart: file, type) -> 202 { documentId }.
// Field names `file` and `type` follow §6; the controller was not re-read for this.
export function uploadDocument(file: File, type: DocumentType): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    return apiRequest<UploadResponse>('/api/documents', { method: 'POST', formData })
}

export const documentStatuses: DocumentStatus[] = ['Pending', 'Verified', 'Closed', 'Rejected']

export interface DocumentListQuery {
    status?: DocumentStatus
    type?: DocumentType
    page: number
    pageSize: number
}

// GET /api/documents?status=&type=&page=&pageSize= (newest first; undefined filters are omitted).
export function listDocuments(query: DocumentListQuery): Promise<PagedResult<DocumentListItem>> {
    return apiRequest<PagedResult<DocumentListItem>>('/api/documents', {
        query: {
            status: query.status,
            type: query.type,
            page: query.page,
            pageSize: query.pageSize,
        },
    })
}