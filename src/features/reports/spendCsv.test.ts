import { describe, expect, it } from 'vitest'
import type { VendorSpendRow } from '@/api/reports'
import { buildSpendCsv, spendCsvFilename } from './spendCsv'

const labels = {
    month: 'Month',
    vendor: 'Vendor',
    currency: 'Currency',
    total: 'Total',
    invoices: 'Invoices',
}

const row = (over: Partial<VendorSpendRow>): VendorSpendRow => ({
    vendorId: 'v1',
    vendorName: 'Acme',
    month: '2026-10',
    currency: 'USD',
    total: 100,
    invoiceCount: 1,
    ...over,
})

const build = (rows: VendorSpendRow[]) => buildSpendCsv(rows, '2026-10', '2026-10', labels)

describe('buildSpendCsv', () => {
    it('writes a header and one line per row, with two decimals', () => {
        expect(build([row({ total: 1234.5, invoiceCount: 2 })])).toBe(
            'Month,Vendor,Currency,Total,Invoices\r\n2026-10,Acme,USD,1234.50,2\r\n',
        )
    })

    it('leaves Other without a total, never 0, even if a number is supplied', () => {
        const csv = build([row({ currency: 'Other', total: 999, invoiceCount: 3 })])
        expect(csv).toContain('2026-10,Acme,Other,,3')
        expect(csv).not.toContain('999')
    })

    it('drops rows outside the chosen range', () => {
        const csv = build([row({ month: '2026-09' }), row({ month: '2026-10', vendorName: 'Kept' })])
        expect(csv).toContain('Kept')
        expect(csv).not.toContain('2026-09')
    })

    it('keeps text that could run as a formula as plain text', () => {
        expect(build([row({ vendorName: '=SUM(A1)' })])).toContain(",'=SUM(A1),USD,")
    })

    it('quotes commas and quotation marks', () => {
        expect(build([row({ vendorName: 'Smith, "Sons"' })])).toContain('"Smith, ""Sons""",USD')
    })

    it('keeps Arabic names unchanged', () => {
        expect(build([row({ vendorName: 'مؤسسة النور' })])).toContain('مؤسسة النور')
    })
})

describe('spendCsvFilename', () => {
    it('carries the range, and the vendor only when one is selected', () => {
        expect(spendCsvFilename('2026-10', '2026-10', null)).toBe('invoxa-vendor-spend_2026-10_to_2026-10.csv')
        expect(spendCsvFilename('2026-10', '2026-12', 'Acme & Sons Ltd.')).toBe(
            'invoxa-vendor-spend_2026-10_to_2026-12_Acme-Sons-Ltd.csv',
        )
    })

    it('falls back to a generic label for a name with no letters or digits', () => {
        expect(spendCsvFilename('2026-10', '2026-10', '***')).toBe('invoxa-vendor-spend_2026-10_to_2026-10_vendor.csv')
    })
})