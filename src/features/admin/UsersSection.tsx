import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import type { UserListItem } from '@/api/users'
import { useReadyUser } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { useSetUserActive, useUsers } from '@/features/admin/useUsers'
import { formatUploaded } from '@/features/documents/format'
import { CreateUserDialog } from '@/features/admin/CreateUserDialog'

function ActiveBadge({ active }: { active: boolean }) {
    const { t } = useTranslation()
    const style = active
        ? 'bg-status-verified text-status-verified-foreground'
        : 'bg-status-closed text-status-closed-foreground'
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
        >
            {t(active ? 'admin.users.active' : 'admin.users.inactive')}
        </span>
    )
}

// Lives inside DialogContent, so its mutation (and any error) resets every time it opens.
function DeactivateForm({ user, onDone }: { user: UserListItem; onDone: () => void }) {
    const { t } = useTranslation()
    const mutation = useSetUserActive()

    return (
        <>
            <DialogHeader>
                <DialogTitle>{t('admin.users.deactivateDialog.title')}</DialogTitle>
                <DialogDescription>{t('admin.users.deactivateDialog.description')}</DialogDescription>
            </DialogHeader>
            <p dir="auto" className="text-lg font-medium break-words">
                {user.displayName}
            </p>
            {mutation.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(mutation.error))}
                </p>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={onDone} disabled={mutation.isPending}>
                    {t('admin.users.deactivateDialog.cancel')}
                </Button>
                <Button
                    variant="destructive"
                    disabled={mutation.isPending}
                    onClick={() =>
                        mutation.mutate({ id: user.id, active: false }, { onSuccess: onDone })
                    }
                >
                    {mutation.isPending
                        ? t('admin.users.deactivateDialog.confirming')
                        : t('admin.users.deactivateDialog.confirm')}
                </Button>
            </DialogFooter>
        </>
    )
}

function UserRow({
                     user,
                     isSelf,
                     onDeactivate,
                 }: {
    user: UserListItem
    isSelf: boolean
    onDeactivate: (user: UserListItem) => void
}) {
    const { t } = useTranslation()
    const activate = useSetUserActive()

    return (
        <li className="bg-card space-y-2 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span dir="auto" className="font-medium break-words">
                            {user.displayName}
                        </span>
                        {isSelf && (
                            <span className="text-muted-foreground text-xs">{t('admin.users.you')}</span>
                        )}
                        <ActiveBadge active={user.isActive} />
                    </div>
                    <p className="text-muted-foreground text-sm">
                        {t(`roles.${user.role}`)}
                        {' · '}
                        {t('admin.users.created')} <span className="num">{formatUploaded(user.createdAt)}</span>
                    </p>
                </div>

                {user.isActive ? (
                    <Button
                        variant="outline"
                        disabled={isSelf}
                        aria-describedby={isSelf ? `self-hint-${user.id}` : undefined}
                        onClick={() => onDeactivate(user)}
                    >
                        {t('admin.users.deactivate')}
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        disabled={activate.isPending}
                        onClick={() => activate.mutate({ id: user.id, active: true })}
                    >
                        {activate.isPending ? t('admin.users.activating') : t('admin.users.activate')}
                    </Button>
                )}
            </div>
            {isSelf && user.isActive && (
                <p id={`self-hint-${user.id}`} className="text-muted-foreground text-sm">
                    {t('admin.users.selfHint')}
                </p>
            )}
            {activate.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(activate.error))}
                </p>
            )}
        </li>
    )
}

export function UsersSection() {
    const { t } = useTranslation()
    const me = useReadyUser()
    const users = useUsers()
    const [target, setTarget] = useState<UserListItem | null>(null)
    const [creating, setCreating] = useState(false)

    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">{t('admin.users.title')}</h2>
                    <p className="text-muted-foreground text-sm">{t('admin.users.description')}</p>
                </div>
                <Button onClick={() => setCreating(true)}>{t('admin.users.create.button')}</Button>
            </div>

            {users.isPending ? (
                <p className="text-muted-foreground text-sm">{t('common.loading')}</p>
            ) : users.isError ? (
                <div role="alert" className="space-y-2">
                    <p className="text-destructive text-sm">{t(errorMessageKey(users.error))}</p>
                    <Button variant="outline" onClick={() => void users.refetch()}>
                        {t('common.retry')}
                    </Button>
                </div>
            ) : (
                <ul className="space-y-3">
                    {users.data.map((u) => (
                        <UserRow
                            key={u.id}
                            user={u}
                            isSelf={u.id === me.userId}
                            onDeactivate={setTarget}
                        />
                    ))}
                </ul>
            )}

            {/* Renders only while a target is chosen, so the form's state resets each time. */}
            {target !== null && (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open) setTarget(null)
                    }}
                >
                    <DialogContent showCloseButton={false}>
                        <DeactivateForm user={target} onDone={() => setTarget(null)} />
                    </DialogContent>
                </Dialog>
            )}

            {creating && <CreateUserDialog onClose={() => setCreating(false)} />}
        </section>
    )
}