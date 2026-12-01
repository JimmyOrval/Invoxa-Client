import { useEffect, useRef, useState } from 'react'
import { signOut as firebaseSignOut } from 'firebase/auth'
import { env } from '@/lib/env'
import { auth } from './firebase'
import {
    clearLastActivity,
    idlePhase,
    markIdleSignOut,
    readLastActivity,
    writeLastActivity,
} from './idle'

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
const WRITE_EVERY_MS = 1000

// secondsLeft is null while the person is active; a number while the warning is showing.
export function useIdleSignOut() {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
    const lastActivity = useRef(0) // this tab's own copy, so a blocked localStorage still works
    const lastWrite = useRef(0)

    useEffect(() => {
        const timeoutMs = env.idleTimeoutMinutes * 60_000
        const warningMs = Math.min(60_000, Math.round(timeoutMs / 4))
        let signingOut = false

        function expire() {
            if (signingOut) return
            signingOut = true
            clearLastActivity() // so the next sign-in never inherits a stale time
            markIdleSignOut()
            // Not the context's signOut: that function changes identity on every render.
            firebaseSignOut(auth).catch(() => {
                signingOut = false // try again on the next tick
            })
        }

        // The browser was closed and reopened (Firebase keeps the session): honour the timeout.
        const storedAtStart = readLastActivity()
        if (storedAtStart !== null && Date.now() - storedAtStart >= timeoutMs) {
            expire()
            return
        }

        const startedAt = Date.now()
        lastActivity.current = startedAt
        lastWrite.current = startedAt
        writeLastActivity(startedAt)

        function effectiveLast() {
            // Another tab may have been active more recently.
            return Math.max(lastActivity.current, readLastActivity() ?? 0)
        }

        function onActivity() {
            const now = Date.now()
            if (now - lastWrite.current < WRITE_EVERY_MS) return
            // While the warning shows, only the explicit "Stay signed in" button counts.
            if (idlePhase(now, effectiveLast(), timeoutMs, warningMs).kind !== 'active') return
            lastActivity.current = now
            lastWrite.current = now
            writeLastActivity(now)
        }

        function check() {
            const phase = idlePhase(Date.now(), effectiveLast(), timeoutMs, warningMs)
            if (phase.kind === 'expired') {
                expire()
            } else if (phase.kind === 'warning') {
                setSecondsLeft(Math.ceil(phase.msLeft / 1000))
            } else {
                setSecondsLeft(null)
            }
        }

        for (const type of ACTIVITY_EVENTS) {
            window.addEventListener(type, onActivity, { passive: true, capture: true })
        }
        document.addEventListener('visibilitychange', check)
        window.addEventListener('focus', check)
        const timer = window.setInterval(check, 1000)

        return () => {
            for (const type of ACTIVITY_EVENTS) {
                window.removeEventListener(type, onActivity, { capture: true })
            }
            document.removeEventListener('visibilitychange', check)
            window.removeEventListener('focus', check)
            window.clearInterval(timer)
            clearLastActivity() // the shell unmounts on every sign-out, whatever the cause
        }
    }, [])

    function stay() {
        const now = Date.now()
        lastActivity.current = now
        lastWrite.current = now
        writeLastActivity(now)
        setSecondsLeft(null)
    }

    return { secondsLeft, stay }
}