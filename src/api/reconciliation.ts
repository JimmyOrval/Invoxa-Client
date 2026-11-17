import { apiRequest } from '@/api/client'
import type { Currency, DocumentStatus, DocumentType } from '@/api/documents'
import type { PagedResult } from '@/api/paging'

// Enums arrive as names (see the backend's Domain/Enums).
export const reconciliationStatuses = ['InProgress', 'FullyReconciled', 'HasDiscrepancy'] as const
export type ReconciliationStatus = (typeof reconciliationStatuses)[number]

export type LinkType =
    | 'PurchaseOrderToInvoice'
    | 'InvoiceToPaymentVoucher'
    | 'PaymentVoucherToBankStatement'

export type LinkBasis = 'Reference' | 'Fallback' | 'Manual'

export type DiscrepancyType = 'AmountMismatch' | 'MissingLink' | 'DuplicateReference' | 'DateAnomaly'
export type DiscrepancyStatus = 'Open' | 'Resolved' | 'Dismissed'
export type ExplanationLanguage = 'English' | 'Arabic'

export interface CaseListItem {
    id: string
    status: ReconciliationStatus
    vendorName: string | null
    purchaseOrderId: string | null
    invoiceId: string | null
    paymentVoucherId: string | null
    bankStatementId: string | null
    openDiscrepancies: number
    createdAt: string
}

export interface CaseDocument {
    id: string
    type: DocumentType
    status: DocumentStatus
    vendorName: string | null
    documentNumber: string | null
    issueDate: string | null // yyyy-MM-dd
    totalAmount: number | null
    currency: Currency | null
    upstreamReferenceNumber: string | null
    checkNumber: string | null
}

export interface CaseLink {
    type: LinkType
    upstreamId: string
    downstreamId: string
    basis: LinkBasis
}

export interface Explanation {
    text: string
    language: ExplanationLanguage
    explainedAt: string
}

export interface Discrepancy {
    id: string
    type: DiscrepancyType
    link: LinkType
    status: DiscrepancyStatus
    documentId: string
    relatedDocumentIds: string[]
    reference: string | null
    resolutionNote: string | null
    resolvedByUserId: string | null
    resolvedByName: string | null
    resolvedAt: string | null
    detectedAt: string
    explanation: Explanation | null
}

export interface CaseDetail {
    id: string
    status: ReconciliationStatus
    createdAt: string
    documents: CaseDocument[] // chain order: PO, Invoice, Voucher, Bank
    links: CaseLink[]
    discrepancies: Discrepancy[]
}

export interface Candidate {
    id: string
    type: DocumentType
    vendorName: string
    documentNumber: string | null
    issueDate: string // yyyy-MM-dd
    totalAmount: number
    currency: Currency
    sameVendor: boolean
    amountMatches: boolean
    daysAfterUpstream: number // negative = dated before its upstream
    linkedElsewhere: boolean
}

export interface Candidates {
    upstream: Candidate[] // documents this one could be linked TO
    downstream: Candidate[] // documents that could be linked to THIS one
}

export interface ListCasesQuery {
    status?: ReconciliationStatus
    documentId?: string
    page: number
    pageSize: number
}

// One pair a person excluded that involves the asked-about document (mirrors ExclusionDto).
// upstreamId/downstreamId are what the undo call needs; the other fields describe the OTHER document.
export interface Exclusion {
    upstreamId: string
    downstreamId: string
    otherDocumentId: string
    type: DocumentType
    status: DocumentStatus
    vendorName: string | null
    documentNumber: string | null
    issueDate: string | null // yyyy-MM-dd
    totalAmount: number | null
    currency: Currency | null
    excludedAt: string
}

export function listCases(q: ListCasesQuery) {
    const query: Record<string, string | number> = { page: q.page, pageSize: q.pageSize }
    if (q.status) query.status = q.status
    if (q.documentId) query.documentId = q.documentId
    return apiRequest<PagedResult<CaseListItem>>('/api/reconciliation/cases', { query })
}

export function getCase(id: string) {
    return apiRequest<CaseDetail>(`/api/reconciliation/cases/${id}`)
}

export function getCandidates(documentId: string) {
    return apiRequest<Candidates>(`/api/reconciliation/documents/${documentId}/candidates`)
}

// Confirm a link: upstream is the earlier document in the chain.
export function confirmLink(upstreamDocumentId: string, downstreamDocumentId: string) {
    return apiRequest<undefined>('/api/reconciliation/links', {
        method: 'POST',
        body: { upstreamDocumentId, downstreamDocumentId },
    })
}

// "Unlink": forbid the pair for good.
export function forbidLink(upstreamDocumentId: string, downstreamDocumentId: string) {
    return apiRequest<undefined>('/api/reconciliation/unlinks', {
        method: 'POST',
        body: { upstreamDocumentId, downstreamDocumentId },
    })
}

export function resolveDiscrepancy(id: string, note: string) {
    return apiRequest<undefined>(`/api/reconciliation/discrepancies/${id}/resolve`, {
        method: 'POST',
        body: { note },
    })
}

export function dismissDiscrepancy(id: string, note: string) {
    return apiRequest<undefined>(`/api/reconciliation/discrepancies/${id}/dismiss`, {
        method: 'POST',
        body: { note },
    })
}

export function explainDiscrepancy(id: string, language: ExplanationLanguage) {
    return apiRequest<Explanation>(`/api/reconciliation/discrepancies/${id}/explain`, {
        method: 'POST',
        body: { language },
    })
}

// Plain array, newest first. Unknown document = empty list.
export function getExclusions(documentId: string) {
    return apiRequest<Exclusion[]>(`/api/reconciliation/documents/${documentId}/exclusions`)
}

// Undo an "unlink": the pair is no longer forbidden, the next recompute decides again.
export function removeLinkExclusion(upstreamDocumentId: string, downstreamDocumentId: string) {
    return apiRequest<undefined>('/api/reconciliation/unexclude', {
        method: 'POST',
        body: { upstreamDocumentId, downstreamDocumentId },
    })
}

// run reconciliation

// Mirrors ReconciliationSummary. All zeros = everything was already up to date.
export interface ReconciliationSummary {
    casesCreated: number
    casesChanged: number
    casesDeleted: number
    discrepanciesRaised: number
    documentsClosed: number
}

// POST /api/reconciliation/run (Admin only) -> 200 summary. Runs inline, so it can take a moment.
// 409 CONCURRENT_MODIFICATION if it overlapped another run.
export function runReconciliation() {
    return apiRequest<ReconciliationSummary>('/api/reconciliation/run', { method: 'POST' })
}