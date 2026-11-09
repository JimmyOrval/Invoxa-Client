import { useState } from 'react'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { auth } from '@/auth/firebase'
import { apiRequest } from '@/api/client'
import { errorMessageKey, ApiError } from '@/api/errors'
import { setLanguage } from '@/i18n'

const inputClass = 'block w-full rounded-md border px-3 py-2 text-sm'

export default function App() {
    const { t, i18n } = useTranslation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [signInFailed, setSignInFailed] = useState(false)

    const me = useQuery({
        queryKey: ['me'],
        queryFn: () => apiRequest<unknown>('/api/users'),
        enabled: false, // only when the button is pressed
        retry: false,
    })

    async function handleSignIn() {
        setSignInFailed(false)
        try {
            await signInWithEmailAndPassword(auth, email, password)
            setPassword('')
        } catch {
            setSignInFailed(true)
        }
    }

    return (
        <div className="mx-auto max-w-md space-y-4 p-8">
            <h1 className="text-xl font-semibold">Invoxa</h1>
            <p className="text-muted-foreground">{t('app.tagline')}</p>

            <Button variant="outline" onClick={() => setLanguage(i18n.language === 'ar' ? 'en' : 'ar')}>
                {i18n.language === 'ar' ? 'English' : 'العربية'}
            </Button>

            <div className="space-y-2">
                <input className={inputClass} placeholder="email" value={email}
                       onChange={(e) => setEmail(e.target.value)} />
                <input className={inputClass} placeholder="password" type="password" value={password}
                       onChange={(e) => setPassword(e.target.value)} />
                <div className="flex gap-2">
                    <Button onClick={() => void handleSignIn()}>Sign in</Button>
                    <Button variant="outline" onClick={() => void signOut(auth)}>Sign out</Button>
                </div>
                {signInFailed && <p className="text-destructive">Sign-in failed</p>}
            </div>

            <Button variant="secondary" onClick={() => void me.refetch()}>
                GET /api/users/me
            </Button>

            {me.isSuccess && (
                <pre dir="ltr" className="rounded-md bg-muted p-3 text-sm">
          {JSON.stringify(me.data, null, 2)}
        </pre>
            )}
            {me.isError && (
                <p className="text-destructive">
                    {t(errorMessageKey(me.error))}
                    {me.error instanceof ApiError && ` (${me.error.code}, ${me.error.status})`}
                </p>
            )}
        </div>
    )
}