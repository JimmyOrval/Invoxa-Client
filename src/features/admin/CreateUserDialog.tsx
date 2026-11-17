import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError, errorMessageKey } from '@/api/errors'
import type { UserRole } from '@/api/users'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateUser } from '@/features/admin/useUsers'

// Same limits as CreateUserCommandValidator (a convenience; the server is the enforcement).
const NAME_MAX = 200
const UID_MAX = 128

const roles: UserRole[] = ['Accountant', 'Admin']

// Lives inside DialogContent, so the fields and any error reset every time it opens.
function CreateUserForm({ onDone }: { onDone: () => void }) {
    const { t } = useTranslation()
    const mutation = useCreateUser()
    const [displayName, setDisplayName] = useState('')
    const [firebaseUid, setFirebaseUid] = useState('')
    const [role, setRole] = useState<UserRole | ''>('')

    const name = displayName.trim()
    const uid = firebaseUid.trim()
    const complete = name !== '' && uid !== '' && role !== ''

    function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!complete || mutation.isPending) return
        mutation.mutate({ firebaseUid: uid, displayName: name, role }, { onSuccess: onDone })
    }

    // 409 BUSINESS_RULE is assumed to mean "this UID is already registered" (checked in Verify).
    const errorKey = mutation.isError
        ? mutation.error instanceof ApiError && mutation.error.code === 'BUSINESS_RULE'
            ? 'admin.users.create.errors.exists'
            : errorMessageKey(mutation.error)
        : null

    return (
        <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
                <DialogTitle>{t('admin.users.create.title')}</DialogTitle>
                <DialogDescription>{t('admin.users.create.description')}</DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
                <Label htmlFor="new-user-name">{t('admin.users.create.nameLabel')}</Label>
                <Input
                    id="new-user-name"
                    dir="auto"
                    value={displayName}
                    maxLength={NAME_MAX}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="off"
                    autoFocus
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="new-user-uid">{t('admin.users.create.uidLabel')}</Label>
                <Input
                    id="new-user-uid"
                    dir="ltr"
                    value={firebaseUid}
                    maxLength={UID_MAX}
                    onChange={(e) => setFirebaseUid(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    aria-describedby="new-user-uid-hint"
                />
                <p id="new-user-uid-hint" className="text-muted-foreground text-sm">
                    {t('admin.users.create.uidHint')}
                </p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="new-user-role">{t('admin.users.create.roleLabel')}</Label>
                <select
                    id="new-user-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole | '')}
                    className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
                >
                    <option value="" disabled>
                        {t('admin.users.create.rolePlaceholder')}
                    </option>
                    {roles.map((r) => (
                        <option key={r} value={r}>
                            {t(`roles.${r}`)}
                        </option>
                    ))}
                </select>
            </div>

            {errorKey !== null && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorKey)}
                </p>
            )}

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
                    {t('admin.users.create.cancel')}
                </Button>
                <Button type="submit" disabled={!complete || mutation.isPending}>
                    {mutation.isPending
                        ? t('admin.users.create.submitting')
                        : t('admin.users.create.submit')}
                </Button>
            </DialogFooter>
            {!complete && (
                <p className="text-muted-foreground text-end text-sm">{t('admin.users.create.incomplete')}</p>
            )}
        </form>
    )
}

// Rendered by its parent only while open, so nothing resets by accident and nothing runs in the background.
export function CreateUserDialog({ onClose }: { onClose: () => void }) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent showCloseButton={false}>
                <CreateUserForm onDone={onClose} />
            </DialogContent>
        </Dialog>
    )
}