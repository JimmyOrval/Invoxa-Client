import type { VendorSpendRow } from '@/api/reports'

export type MonthPoint = { month: string; total: number; invoiceCount: number }
export type VendorTotal = { vendorId: string; vendorName: string; total: number; invoiceCount: number }

// USD or LBP: real totals, never mixed with each other.
export type CurrencySpend = {
    currency: 'USD' | 'LBP'
    months: MonthPoint[] // every month of the range, gaps filled with 0
    vendors: VendorTotal[] // period totals per vendor, largest first
    total: number
    invoiceCount: number
}

// Other (EUR, GBP, ...): a catch-all, so only counts. There is deliberately no `total` field.
export type OtherSpend = {
    months: { month: string; invoiceCount: number }[]
    vendors: { vendorId: string; vendorName: string; invoiceCount: number }[]
    invoiceCount: number
}

export type SpendModel = { currencies: CurrencySpend[]; other: OtherSpend | null }

function monthIndex(month: string): number {
    const [year, mo] = month.split('-').map(Number)
    return year * 12 + (mo - 1)
}

function monthLabel(index: number): string {
    const year = Math.floor(index / 12)
    return `${year}-${String((index % 12) + 1).padStart(2, '0')}`
}

// "yyyy-MM" to "yyyy-MM", inclusive.
export function monthsBetween(from: string, to: string): string[] {
    const result: string[] = []
    for (let i = monthIndex(from); i <= monthIndex(to); i++) result.push(monthLabel(i))
    return result
}

const toCents = (value: number) => Math.round(value * 100)

function byNameThen<T extends { vendorName: string; vendorId: string }>(a: T, b: T) {
    return a.vendorName.localeCompare(b.vendorName) || a.vendorId.localeCompare(b.vendorId)
}

export function buildSpendModel(rows: VendorSpendRow[], from: string, to: string): SpendModel {
    const months = monthsBetween(from, to)
    const inRange = new Set(months)

    const currencies: CurrencySpend[] = []
    for (const currency of ['USD', 'LBP'] as const) {
        const mine = rows.filter((r) => r.currency === currency && inRange.has(r.month))
        if (mine.length === 0) continue

        const perMonth = new Map<string, { cents: number; count: number }>()
        const perVendor = new Map<string, { name: string; cents: number; count: number }>()
        for (const r of mine) {
            const cents = toCents(r.total ?? 0)
            const m = perMonth.get(r.month) ?? { cents: 0, count: 0 }
            m.cents += cents
            m.count += r.invoiceCount
            perMonth.set(r.month, m)

            const v = perVendor.get(r.vendorId) ?? { name: r.vendorName, cents: 0, count: 0 }
            v.cents += cents
            v.count += r.invoiceCount
            perVendor.set(r.vendorId, v)
        }

        const points = months.map((month) => {
            const m = perMonth.get(month)
            return { month, total: (m?.cents ?? 0) / 100, invoiceCount: m?.count ?? 0 }
        })
        const vendors = [...perVendor.entries()]
            .map(([vendorId, v]) => ({
                vendorId,
                vendorName: v.name,
                total: v.cents / 100,
                invoiceCount: v.count,
            }))
            .sort((a, b) => b.total - a.total || byNameThen(a, b))

        currencies.push({
            currency,
            months: points,
            vendors,
            total: points.reduce((cents, p) => cents + toCents(p.total), 0) / 100,
            invoiceCount: points.reduce((n, p) => n + p.invoiceCount, 0),
        })
    }

    // Anything that is not USD or LBP is "Other": counted, never added. row.total is ignored on purpose.
    const others = rows.filter((r) => r.currency !== 'USD' && r.currency !== 'LBP' && inRange.has(r.month))
    let other: OtherSpend | null = null
    if (others.length > 0) {
        const perMonth = new Map<string, number>()
        const perVendor = new Map<string, { name: string; count: number }>()
        for (const r of others) {
            perMonth.set(r.month, (perMonth.get(r.month) ?? 0) + r.invoiceCount)
            const v = perVendor.get(r.vendorId) ?? { name: r.vendorName, count: 0 }
            v.count += r.invoiceCount
            perVendor.set(r.vendorId, v)
        }
        other = {
            months: months.map((month) => ({ month, invoiceCount: perMonth.get(month) ?? 0 })),
            vendors: [...perVendor.entries()]
                .map(([vendorId, v]) => ({ vendorId, vendorName: v.name, invoiceCount: v.count }))
                .sort((a, b) => b.invoiceCount - a.invoiceCount || byNameThen(a, b)),
            invoiceCount: [...perMonth.values()].reduce((n, c) => n + c, 0),
        }
    }

    return { currencies, other }
}