import { useTranslation } from 'react-i18next'
import { documentTypes, type DocumentType } from '@/api/documents'

type Props = {
    value: DocumentType | null
    onChange: (type: DocumentType) => void
    disabled?: boolean
}

export function DocumentTypeSelector({ value, onChange, disabled }: Props) {
    const { t } = useTranslation()

    return (
        <fieldset className="space-y-3" disabled={disabled}>
            <legend className="text-sm font-medium">{t('upload.typeLegend')}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
                {documentTypes.map((type) => (
                    <label
                        key={type}
                        className="has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-ring flex cursor-pointer flex-col gap-1 rounded-lg border p-4 has-disabled:cursor-not-allowed has-disabled:opacity-60"
                    >
                        <input
                            type="radio"
                            name="documentType"
                            value={type}
                            checked={value === type}
                            onChange={() => onChange(type)}
                            className="sr-only"
                        />
                        <span className="font-medium">{t(`documentTypes.${type}.label`)}</span>
                        <span className="text-muted-foreground text-sm">
                            {t(`documentTypes.${type}.hint`)}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}