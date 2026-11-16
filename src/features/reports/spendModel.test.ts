import { describe, expect, it } from 'vitest'
import type { VendorSpendRow } from '@/api/reports'
import { buildSpendModel, monthsBetween } from './spendModel'

function row(partial: Partial<VendorSpendRow> & Pick<VendorSpendRow, 'month' | 'currency'>): VendorSpendRow {
    return { vendorId: 'v1', vendorName: 'Acme', total: null, invoiceCount: 1, ...partial }
}

describe('buildSpendModel', () => {
    it('never sums Other: counts only, even if a total is supplied', () => {
        const model = buildSpendModel(
            [
                row({ month: '2026-01', currency: 'Other', total: 500, invoiceCount: 2 }),
                row({ month: '2026-02', currency: 'Other', total: null, invoiceCount: 1, vendorId: 'v2' }),
            ],
            '2026-01',
            '2026-02',
        )
        expect(model.currencies).toEqual([])
        expect(model.other?.invoiceCount).toBe(3)
        expect(model.other).not.toHaveProperty('total')
    })

    it('keeps USD and LBP apart', () => {
        const model = buildSpendModel(
            [
                row({ month: '2026-01', currency: 'USD', total: 100 }),
                row({ month: '2026-01', currency: 'LBP', total: 9_000_000 }),
            ],
            '2026-01',
            '2026-01',
        )
        expect(model.currencies.map((c) => [c.currency, c.total])).toEqual([
            ['USD', 100],
            ['LBP', 9_000_000],
        ])
    })

    it('fills months with no invoices with zero', () => {
        const model = buildSpendModel([row({ month: '2026-03', currency: 'USD', total: 50 })], '2026-01', '2026-04')
        expect(model.currencies[0].months).toEqual([
            { month: '2026-01', total: 0, invoiceCount: 0 },
            { month: '2026-02', total: 0, invoiceCount: 0 },
            { month: '2026-03', total: 50, invoiceCount: 1 },
            { month: '2026-04', total: 0, invoiceCount: 0 },
        ])
    })

    it('adds vendors in whole cents', () => {
        const model = buildSpendModel(
            [
                row({ month: '2026-01', currency: 'USD', total: 0.1, vendorId: 'a' }),
                row({ month: '2026-01', currency: 'USD', total: 0.2, vendorId: 'b' }),
            ],
            '2026-01',
            '2026-01',
        )
        expect(model.currencies[0].total).toBe(0.3)
    })
})

describe('monthsBetween', () => {
    it('crosses a year boundary', () => {
        expect(monthsBetween('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02'])
    })
})