import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DocumentDetail } from '@/api/documents'
import { useReadyUser } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { ReopenDialog } from '@/features/documents/ReopenDialog'

// Shown for Verified and Closed documents (the page decides). Only an Admin gets the button;
// the API (403) is the enforcement.
export function ReopenCard({ doc }: { doc: DocumentDetail }) {
    const { t } = useTranslation()
    const user = useReadyUser()
    const [open, setOpen] = useState(false)
    const isAdmin = user.role === 'Admin'
    const reopenable = doc.status === 'Verified'

    return (
        <section className="bg-card space-y-3 rounded-lg border p-4">
            <h2 className="text-lg font-semibold">{t('documents.detail.reopen.title')}</h2>
            {!reopenable ? (
                <p className="text-muted-foreground text-sm">{t('documents.detail.reopen.closedFinal')}</p>
            ) : isAdmin ? (
                <>
                    <p className="text-muted-foreground text-sm">
                        {t('documents.detail.reopen.description')}
                    </p>
                    <Button variant="outline" onClick={() => setOpen(true)}>
                        {t('documents.detail.reopen.button')}
                    </Button>
                </>
            ) : (
                <p className="text-muted-foreground text-sm">{t('documents.detail.reopen.adminOnly')}</p>
            )}

            {/* Only while the document is still Verified: if it closed meanwhile, the dialog goes away. */}
            {open && reopenable && isAdmin && (
                <ReopenDialog targets={[doc]} onClose={() => setOpen(false)} />
            )}
        </section>
    )
}