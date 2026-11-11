// Fixed en-US so digits stay Latin in both languages (the caller wraps them in `num`).
const amountFormat = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})

export function formatAmount(value: number): string {
    return amountFormat.format(value)
}

// createdAt is ISO UTC; shown as the viewer's local "yyyy-MM-dd HH:mm".
export function formatUploaded(iso: string): string {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}