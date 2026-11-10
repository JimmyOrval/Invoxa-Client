import { Button } from '@/components/ui/button'
import { useAuth, useReadyUser } from '@/auth/auth-context'

export function HomePlaceholder() {
    const user = useReadyUser()
    const { signOut } = useAuth()
    return (
        <div className="space-y-4 p-8">
            <p>
                {user.displayName} ({user.role})
            </p>
            <Button onClick={() => void signOut()}>Sign out</Button>
        </div>
    )
}