const ACTIVITY_KEY = 'invoxa.lastActivity'
const NOTICE_KEY = 'invoxa.idleSignOut'

export type IdlePhase =
    | { kind: 'active' }
    | { kind: 'warning'; msLeft: number }
    | { kind: 'expired' }

// Pure: where are we, given when the last activity happened?
export function idlePhase(
    now: number,
    lastActivity: number,
    timeoutMs: number,
    warningMs: number,
): IdlePhase {
    const idle = now - lastActivity // negative if the clock moved backwards: counts as active
    if (idle >= timeoutMs) return { kind: 'expired' }
    if (idle >= timeoutMs - warningMs) return { kind: 'warning', msLeft: timeoutMs - idle }
    return { kind: 'active' }
}

// The last-activity time is shared between tabs through localStorage.
// Storage can throw (private mode, blocked): then null / no-op, and each tab uses its own memory copy.
export function readLastActivity(): number | null {
    try {
        const raw = localStorage.getItem(ACTIVITY_KEY)
        if (raw === null) return null
        const value = Number(raw)
        return Number.isFinite(value) ? value : null
    } catch {
        return null
    }
}

export function writeLastActivity(ms: number): void {
    try {
        localStorage.setItem(ACTIVITY_KEY, String(ms))
    } catch {
        // storage unavailable: the in-memory copy still protects this tab
    }
}

export function clearLastActivity(): void {
    try {
        localStorage.removeItem(ACTIVITY_KEY)
    } catch {
        // nothing to clear
    }
}

// A one-shot note for the sign-in page ("you were signed out because of inactivity").
export function markIdleSignOut(): void {
    try {
        sessionStorage.setItem(NOTICE_KEY, '1')
    } catch {
        // the notice is a courtesy only
    }
}

export function hasIdleSignOutNotice(): boolean {
    try {
        return sessionStorage.getItem(NOTICE_KEY) === '1'
    } catch {
        return false
    }
}

export function clearIdleSignOutNotice(): void {
    try {
        sessionStorage.removeItem(NOTICE_KEY)
    } catch {
        // nothing to clear
    }
}