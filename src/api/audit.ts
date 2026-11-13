import { apiRequest } from './client'

// Mirrors AuditAction (§4). The server can add values without a client release,
// so the UI falls back to the raw name for an action it has no text for.
export type AuditAction =
    | 'FieldCorrected'
    | 'DocumentVerified'
    | 'DocumentRejected'
    | 'DiscrepancyResolved'
    | 'DiscrepancyDismissed'
    | 'DocumentsLinked'
    | 'DocumentsUnlinked'
    | 'UserDeactivated'
    | 'UserActivated'
    | 'DocumentReopened'

// Mirrors AuditEntryDto. occurredAt is ISO UTC.
export interface AuditEntry {
    id: string
    userId: string
    userName: string
    action: AuditAction
    entityType: string
    entityId: string
    fieldName: string | null
    oldValue: string | null
    newValue: string | null
    occurredAt: string
}

// GET /api/audit?entityType=&entityId= (oldest first, with the user's display name).
export function listAuditTrail(entityType: string, entityId: string): Promise<AuditEntry[]> {
    return apiRequest<AuditEntry[]>('/api/audit', { query: { entityType, entityId } })
}