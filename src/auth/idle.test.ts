import { describe, expect, it } from 'vitest'
import { idlePhase } from './idle'

const timeout = 15 * 60_000
const warning = 60_000

describe('idlePhase', () => {
    it('is active right after activity', () => {
        expect(idlePhase(1_000, 1_000, timeout, warning)).toEqual({ kind: 'active' })
        expect(idlePhase(1_000 + 13 * 60_000, 1_000, timeout, warning)).toEqual({ kind: 'active' })
    })

    it('warns during the last minute and reports the time left', () => {
        expect(idlePhase(1_000 + 14 * 60_000, 1_000, timeout, warning)).toEqual({
            kind: 'warning',
            msLeft: 60_000,
        })
        expect(idlePhase(1_000 + timeout - 1, 1_000, timeout, warning)).toEqual({
            kind: 'warning',
            msLeft: 1,
        })
    })

    it('expires exactly at the timeout, and stays expired (a laptop that slept)', () => {
        expect(idlePhase(1_000 + timeout, 1_000, timeout, warning)).toEqual({ kind: 'expired' })
        expect(idlePhase(1_000 + 5 * timeout, 1_000, timeout, warning)).toEqual({ kind: 'expired' })
    })

    it('treats a clock that moved backwards as active, never as expired', () => {
        expect(idlePhase(500, 1_000, timeout, warning)).toEqual({ kind: 'active' })
    })
})