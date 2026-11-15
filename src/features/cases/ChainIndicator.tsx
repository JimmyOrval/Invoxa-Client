import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import type { DocumentType } from '@/api/documents'
import type { CaseListItem } from '@/api/reconciliation'

const chain: DocumentType[] = ['PurchaseOrder', 'Invoice', 'PaymentVoucher', 'BankStatement']

// Which of the four documents the case has so far. Present = solid chip, missing = dashed chip
// plus hidden text, so it never relies on color or style alone.
export function ChainIndicator({ item }: { item: CaseListItem }) {
    const { t } = useTranslation()

    const present: Record<DocumentType, boolean> = {
        PurchaseOrder: item.purchaseOrderId !== null,
        Invoice: item.invoiceId !== null,
        PaymentVoucher: item.paymentVoucherId !== null,
        BankStatement: item.bankStatementId !== null,
    }

    return (
        <ul aria-label={t('cases.chain.label')} className="flex flex-wrap items-center gap-1">
            {chain.map((type, i) => (
                <Fragment key={type}>
                    <li
                        className={
                            present[type]
                                ? 'border-primary/40 bg-primary/10 rounded-md border px-2 py-0.5 text-xs font-medium'
                                : 'text-muted-foreground rounded-md border border-dashed px-2 py-0.5 text-xs'
                        }
                    >
                        {t(`documentTypes.${type}.label`)}
                        <span className="sr-only">
                            {' '}
                            ({present[type] ? t('cases.chain.present') : t('cases.chain.missing')})
                        </span>
                    </li>
                    {i < chain.length - 1 && (
                        <li aria-hidden className="text-muted-foreground">
                            <ChevronRight className="size-3.5 rtl:rotate-180" />
                        </li>
                    )}
                </Fragment>
            ))}
        </ul>
    )
}