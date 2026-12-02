import { apiBlob, apiRequest } from './client'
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

// Mirrors DocumentListItemDto. Dates are yyyy-MM-dd, createdAt is ISO UTC.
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
// Field names `file` and `type` follow "the controller was not re-read for this".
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

// document detail (mirrors DocumentDetailDto)

export type FieldSource = 'Printed' | 'Handwritten' | 'NotPresent'

// Mirrors ReviewFlagCode. Every code needs en and ar text.
export type ReviewFlagCode =
    | 'RequiredFieldMissing'
    | 'ImplausibleDate'
    | 'NonPositiveTotal'
    | 'CurrencyOther'
    | 'LineItemsExceedTotal'
    | 'HandwrittenField'
    | 'ImageQualityDegraded'
    | 'ImageQualityPoor'
    | 'LowConfidence'
    | 'PossibleDuplicate'

// fieldName is null for document-level flags (image quality, duplicate, line items).
export interface ReviewFlag {
    code: ReviewFlagCode
    fieldName: string | null
}

export interface VendorRef {
    id: string
    name: string
    taxId: string | null
}

export interface LineItem {
    description: string
    quantity: number
    unitPrice: number
}

export interface FieldReview {
    fieldName: string
    aiValue: string | null
    confidence: number
    source: FieldSource
    wasCorrected: boolean
    correctedValue: string | null
}

export interface DocumentDetail {
    id: string
    type: DocumentType
    status: DocumentStatus
    extractionStatus: ExtractionStatus
    extractionError: string | null
    rejectionReason: string | null
    imageQuality: ImageQuality | null
    createdAt: string
    vendorName: string | null
    vendorTaxId: string | null
    vendor: VendorRef | null // null until Verified, and again after a Reopen
    documentNumber: string | null
    issueDate: string | null // yyyy-MM-dd
    totalAmount: number | null
    currency: Currency | null
    upstreamReferenceNumber: string | null
    checkNumber: string | null
    extraFields: Record<string, string>
    lineItems: LineItem[]
    fieldReviews: FieldReview[]
    flags: ReviewFlag[]
    version: number // opaque: sent back with a correction or a Verify so the server can refuse a stale screen
}

// GET /api/documents/{id}
export function getDocument(id: string): Promise<DocumentDetail> {
    return apiRequest<DocumentDetail>(`/api/documents/${id}`)
}

// GET /api/documents/{id}/file: the scan as a blob (an <img> cannot send the bearer header).
export function getDocumentFile(id: string): Promise<Blob> {
    return apiBlob(`/api/documents/${id}/file`)
}

// POST /api/documents/{id}/retry-extraction (Admin only, Failed extraction only) -> 202, no body.
export function retryExtraction(id: string): Promise<void> {
    return apiRequest<void>(`/api/documents/${id}/retry-extraction`, { method: 'POST' })
}

// corrections:

// Mirrors the CorrectableField enum; the name goes into the URL.
export type CorrectableField =
    | 'Vendor'
    | 'VendorTaxId'
    | 'DocumentNumber'
    | 'IssueDate'
    | 'TotalAmount'
    | 'Currency'
    | 'UpstreamReferenceNumber'
    | 'CheckNumber'

// PUT /api/documents/{id}/fields/{field} body { value, confirmLargeChange } -> 204.
// An empty string clears the field. A large change answers 409 CONFIRMATION_REQUIRED;
// resend with confirmLargeChange: true.
export function correctField(
    id: string,
    field: CorrectableField,
    value: string,
    confirmLargeChange: boolean,
    expectedVersion: number,
): Promise<void> {
    return apiRequest<void>(`/api/documents/${id}/fields/${field}`, {
        method: 'PUT',
        body: { value, confirmLargeChange, expectedVersion },
    })
}

// decisions:

// POST /api/documents/{id}/verify -> 204 (409 BUSINESS_RULE if a required field is missing).
export function verifyDocument(id: string, expectedVersion: number): Promise<void> {
    return apiRequest<void>(`/api/documents/${id}/verify`, {
        method: 'POST',
        body: { expectedVersion },
    })
}

// POST /api/documents/{id}/reject body { reason } -> 204 (reason required, at most 500).
export function rejectDocument(id: string, reason: string): Promise<void> {
    return apiRequest<void>(`/api/documents/${id}/reject`, { method: 'POST', body: { reason } })
}


// reopen:

// POST /api/documents/{id}/reopen body { reason } -> 204.
// Admin only; a Verified document only (409 BUSINESS_RULE otherwise; Closed is final).
export function reopenDocument(id: string, reason: string): Promise<void> {
    return apiRequest<void>(`/api/documents/${id}/reopen`, { method: 'POST', body: { reason } })
}