import { useEffect, useState, type FormEvent } from 'react'
import { FirebaseError } from 'firebase/app'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useTranslation } from 'react-i18next'
import { auth } from '@/auth/firebase'
import { clearIdleSignOutNotice, hasIdleSignOutNotice } from '@/auth/idle'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Firebase error code -> translation key. Wrong password and unknown email both arrive as
// auth/invalid-credential when email-enumeration protection is on, so one message covers them.
function signInErrorKey(error: unknown): string {
    if (error instanceof FirebaseError) {
        switch (error.code) {
            case 'auth/invalid-credential':
            case 'auth/invalid-email':
            case 'auth/wrong-password':
            case 'auth/user-not-found':
                return 'auth.signIn.errors.invalidCredentials'
            case 'auth/too-many-requests':
                return 'auth.signIn.errors.tooManyRequests'
            case 'auth/network-request-failed':
                return 'auth.signIn.errors.network'
            case 'auth/user-disabled':
                return 'auth.signIn.errors.userDisabled'
        }
    }
    return 'auth.signIn.errors.generic'
}

export function SignInPage() {
    const { t } = useTranslation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [pending, setPending] = useState(false)
    const [errorKey, setErrorKey] = useState<string | null>(null)

    // Read without side effects (StrictMode runs initializers twice), cleared in an effect.
    const [idleNotice] = useState(hasIdleSignOutNotice)
    useEffect(() => {
        clearIdleSignOutNotice()
    }, [])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setPending(true)
        setErrorKey(null)
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password)
            // No navigation here: RequireGuest redirects when the auth state changes.
        } catch (error) {
            setErrorKey(signInErrorKey(error))
        } finally {
            setPending(false)
        }
    }

    const canSubmit = email.trim() !== '' && password !== '' && !pending

    return (
        <main className="relative flex min-h-svh items-center justify-center p-4">
            <div className="absolute end-4 top-4">
                <LanguageSwitch />
            </div>

            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-xl">Invoxa</CardTitle>
                    <CardDescription>{t('app.tagline')}</CardDescription>
                </CardHeader>
                <CardContent>
                    {idleNotice && (
                        <p role="status" className="mb-4 rounded-md border bg-muted px-3 py-2 text-sm">
                            {t('auth.idle.signedOutNotice')}
                        </p>
                    )}
                    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="email">{t('auth.signIn.email')}</Label>
                            <Input
                                id="email"
                                type="email"
                                dir="ltr"
                                autoComplete="email"
                                inputMode="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">{t('auth.signIn.password')}</Label>
                            <Input
                                id="password"
                                type="password"
                                dir="ltr"
                                autoComplete="current-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                            />
                        </div>

                        {errorKey && (
                            <p role="alert" className="text-sm text-destructive">
                                {t(errorKey)}
                            </p>
                        )}

                        <Button type="submit" className="w-full" disabled={!canSubmit}>
                            {pending ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </main>
    )
}