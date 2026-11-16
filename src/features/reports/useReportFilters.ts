import { useSearchParams } from 'react-router'
import { useState } from 'react'
import type { VendorSpendParams } from '@/api/reports'

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// 60 months inclusive is the longest span that always fits the server's "to <= from + 5 years"
// (the server measures from the first day of the start month).
const MAX_MONTHS = 60
const DEFAULT_MONTHS = 12

function toIndex(month: string): number {
    const [year, mo] = month.split('-').map(Number)
    return year * 12 + (mo - 1)
}

function fromIndex(index: number): string {
    const year = Math.floor(index / 12)
    const mo = (index % 12) + 1
    return `${year}-${String(mo).padStart(2, '0')}`
}

function validMonth(raw: string | null): string | undefined {
    if (!raw) return undefined
    const match = MONTH.exec(raw)
    if (!match) return undefined
    const year = Number(match[1])
    return year >= 1990 && year <= 2100 ? raw : undefined
}

function lastDayOf(month: string): string {
    const [year, mo] = month.split('-').map(Number)
    const day = new Date(year, mo, 0).getDate() // day 0 of the next month = last day of this one
    return `${month}-${String(day).padStart(2, '0')}`
}

export type RangeError = 'order' | 'tooLong' | null

// The URL is the source of truth: ?from=yyyy-MM&to=yyyy-MM&vendor=<guid>.
// Anything missing or malformed falls back to the default (last 12 months, all vendors).
export function useReportFilters() {
    const [params, setParams] = useSearchParams()

    // The clock is read once, on mount (a lazy initializer may be impure). The default
    // range therefore stays stable while the page is open.
    const [currentIndex] = useState(() => {
        const now = new Date()
        return now.getFullYear() * 12 + now.getMonth()
    })
    const defaultTo = fromIndex(currentIndex)
    const defaultFrom = fromIndex(currentIndex - (DEFAULT_MONTHS - 1))

    const fromParam = validMonth(params.get('from'))
    const toParam = validMonth(params.get('to'))
    const from = fromParam ?? defaultFrom
    const to = toParam ?? defaultTo

    const rawVendor = params.get('vendor')
    const vendorId = rawVendor && GUID.test(rawVendor) ? rawVendor : undefined

    const span = toIndex(to) - toIndex(from) + 1
    const rangeError: RangeError = span < 1 ? 'order' : span > MAX_MONTHS ? 'tooLong' : null

    // null = do not ask the server (the range is invalid).
    const query: VendorSpendParams | null =
        rangeError === null ? { from: `${from}-01`, to: lastDayOf(to), vendorId } : null

    function update(changes: Record<string, string | null>) {
        const next = new URLSearchParams(params)
        for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value)
            else next.delete(key)
        }
        setParams(next)
    }

    // A month input gives "" when cleared (back to the default) or "yyyy-MM"; anything else is ignored.
    function setMonth(key: 'from' | 'to', value: string) {
        if (value === '') update({ [key]: null })
        else if (validMonth(value)) update({ [key]: value })
    }

    return {
        from,
        to,
        vendorId,
        rangeError,
        query,
        isDefault: fromParam === undefined && toParam === undefined && vendorId === undefined,
        setFrom: (value: string) => setMonth('from', value),
        setTo: (value: string) => setMonth('to', value),
        setVendor: (value: string) => update({ vendor: value || null }),
        clear: () => update({ from: null, to: null, vendor: null }),
    }
}