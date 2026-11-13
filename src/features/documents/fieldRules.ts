import type { CorrectableField, DocumentDetail, DocumentType } from '@/api/documents'

export type FieldKind = 'text' | 'date' | 'amount' | 'currency'

// Limits mirror CorrectedValueParser (§8): vendor name 200, other text 100.
const specs: Record<CorrectableField, { kind: FieldKind; maxLength: number }> = {
    Vendor: { kind: 'text', maxLength: 200 },
    VendorTaxId: { kind: 'text', maxLength: 100 },
    DocumentNumber: { kind: 'text', maxLength: 100 },
    IssueDate: { kind: 'date', maxLength: 10 },
    TotalAmount: { kind: 'amount', maxLength: 20 },
    Currency: { kind: 'currency', maxLength: 5 },
    UpstreamReferenceNumber: { kind: 'text', maxLength: 100 },
    CheckNumber: { kind: 'text', maxLength: 100 },
}

export function fieldSpec(field: CorrectableField) {
    return specs[field]
}

// The rows a type shows, in order. The server refuses the other combinations
// (CheckNumber only on a voucher, an upstream reference never on a purchase order).
export function fieldsFor(type: DocumentType): CorrectableField[] {
    const fields: CorrectableField[] = [
        'Vendor',
        'VendorTaxId',
        'DocumentNumber',
        'IssueDate',
        'TotalAmount',
        'Currency',
    ]
    if (type !== 'PurchaseOrder') fields.push('UpstreamReferenceNumber')
    if (type === 'PaymentVoucher') fields.push('CheckNumber')
    return fields
}

// The upstream reference means a different thing per type (§7), so its label does too.
export function labelKey(type: DocumentType, field: CorrectableField): string {
    return field === 'UpstreamReferenceNumber'
        ? `documents.detail.fields.upstream.${type}`
        : `documents.detail.fields.labels.${field}`
}

// The stored value as the editable text ('' = not recorded).
export function currentRaw(doc: DocumentDetail, field: CorrectableField): string {
    switch (field) {
        case 'Vendor':
            return doc.vendorName ?? ''
        case 'VendorTaxId':
            return doc.vendorTaxId ?? ''
        case 'DocumentNumber':
            return doc.documentNumber ?? ''
        case 'IssueDate':
            return doc.issueDate ?? ''
        case 'TotalAmount':
            return doc.totalAmount === null ? '' : String(doc.totalAmount)
        case 'Currency':
            return doc.currency ?? ''
        case 'UpstreamReferenceNumber':
            return doc.upstreamReferenceNumber ?? ''
        case 'CheckNumber':
            return doc.checkNumber ?? ''
    }
}

export type FieldProblem = 'amount' | 'date'
export type ParsedField = { ok: true; value: string } | { ok: false; problem: FieldProblem }

// An Arabic keyboard types Arabic-Indic digits and an Arabic decimal mark.
function toLatinDigits(text: string): string {
    return text
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/\u066b/g, '.')
}

// A convenience, never stricter than the server (CorrectedValueParser): it rejects only
// what is certainly wrong, and the server's 400 covers the rest. Blank = clear the field.
export function parseFieldInput(field: CorrectableField, raw: string): ParsedField {
    const kind = specs[field].kind
    if (kind === 'amount') {
        const text = toLatinDigits(raw.trim())
        if (text === '') return { ok: true, value: '' }
        const decimals = text.split('.')[1]?.length ?? 0
        if (
            !/^\d*\.?\d*$/.test(text) ||
            !/\d/.test(text) ||
            decimals > 2 ||
            Number(text) >= 1e12
        ) {
            return { ok: false, problem: 'amount' }
        }
        return { ok: true, value: text }
    }
    const text = raw.trim()
    if (kind === 'date' && text !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return { ok: false, problem: 'date' }
    }
    return { ok: true, value: text }
}

// True for a name the audit trail may carry that has a row and a label in the UI.
export function isCorrectableField(name: string | null): name is CorrectableField {
    return name !== null && (Object.keys(specs) as string[]).includes(name)
}