import type { VendorSpendRow } from '@/api/reports'
import { monthsBetween } from './spendModel'

export type CsvLabels = {
    month: string
    vendor: string
    currency: string
    total: string
    invoices: string
}

// The same rows the screen is built from: only months inside the chosen range ("yyyy-MM").
export function spendRowsInRange(rows: VendorSpendRow[], from: string, to: string): VendorSpendRow[] {
    const inRange = new Set(monthsBetween(from, to))
    return rows.filter((r) => inRange.has(r.month))
}

// A text cell that starts with = + - @ (or a tab / carriage return) can run as a formula when the
// file is opened in a spreadsheet. A leading apostrophe keeps it plain text.
function safeText(value: string): string {
    return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

function cell(value: string): string {
    return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export function buildSpendCsv(rows: VendorSpendRow[], from: string, to: string, labels: CsvLabels): string {
    const lines: string[] = [
        [labels.month, labels.vendor, labels.currency, labels.total, labels.invoices]
            .map((h) => cell(safeText(h)))
            .join(','),
    ]
    for (const r of spendRowsInRange(rows, from, to)) {
        const isMoney = r.currency === 'USD' || r.currency === 'LBP'
        lines.push(
            [
                cell(r.month),
                cell(safeText(r.vendorName)),
                isMoney ? r.currency : 'Other',
                // Other is never summed: an empty cell, never 0, whatever the data layer supplied.
                isMoney && r.total !== null ? r.total.toFixed(2) : '',
                String(r.invoiceCount),
            ].join(','),
        )
    }
    return lines.join('\r\n') + '\r\n'
}

// invoxa-vendor-spend_2026-10_to_2026-10.csv, plus the vendor when one is selected.
export function spendCsvFilename(from: string, to: string, vendorName: string | null): string {
    const base = `invoxa-vendor-spend_${from}_to_${to}`
    if (vendorName === null) return `${base}.csv`
    const slug = vendorName
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 30)
    return `${base}_${slug || 'vendor'}.csv`
}