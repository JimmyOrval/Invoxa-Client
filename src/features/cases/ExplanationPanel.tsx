import { useTranslation } from 'react-i18next'
import { errorMessageKey } from '@/api/errors'
import type { Discrepancy, ExplanationLanguage } from '@/api/reconciliation'
import { Button } from '@/components/ui/button'
import { useExplainDiscrepancy } from '@/features/cases/useExplainDiscrepancy'
import { formatUploaded } from '@/features/documents/format'

export function ExplanationPanel({ item }: { item: Discrepancy }) {
    const { t, i18n } = useTranslation()
    const uiLanguage: ExplanationLanguage = i18n.language.startsWith('ar') ? 'Arabic' : 'English'
    const mutation = useExplainDiscrepancy(item.id)

    // The freshest text wins; it can be newer than the stored one if a human decided meanwhile.
    const shown = mutation.data ?? item.explanation
    const needsButton = shown === null || shown.language !== uiLanguage
    const other = shown && shown.language !== uiLanguage ? uiLanguage : null

    return (
        <div className="space-y-2 border-t pt-3">
            {shown && (
                <div className="bg-muted/30 space-y-2 rounded-md border p-3">
                    <p className="text-muted-foreground text-xs font-medium">{t('cases.explain.label')}</p>
                    <p className="text-sm" dir="auto">
                        {shown.text}
                    </p>
                    <p className="text-muted-foreground text-xs">
                        {t('cases.explain.hint')}{' '}
                        {t('cases.explain.generatedAt', { date: formatUploaded(shown.explainedAt) })}
                    </p>
                </div>
            )}

            {mutation.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorMessageKey(mutation.error))}
                </p>
            )}

            {needsButton && (
                <div className="space-y-1">
                    <Button
                        variant="outline"
                        onClick={() => mutation.mutate(uiLanguage)}
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending
                            ? t('cases.explain.explaining')
                            : other
                                ? t('cases.explain.regenerate', { language: t(`cases.explain.languages.${other}`) })
                                : t('cases.explain.button')}
                    </Button>
                    {other && <p className="text-muted-foreground text-xs">{t('cases.explain.replaces')}</p>}
                </div>
            )}
        </div>
    )
}