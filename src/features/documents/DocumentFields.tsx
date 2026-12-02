import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CircleCheck } from 'lucide-react'
import type { CorrectableField, DocumentDetail, FieldReview, ReviewFlag } from '@/api/documents'
import { ApiError, errorMessageKey } from '@/api/errors'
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
import {
    currentRaw,
    fieldSpec,
    fieldsFor,
    labelKey,
    parseFieldInput,
    type FieldProblem,
} from '@/features/documents/fieldRules'
import { formatAmount } from '@/features/documents/format'
import { FlagList } from '@/features/documents/FlagList'
import { useCorrectField } from '@/features/documents/useCorrectField'

const selectClass = 'bg-background h-9 w-full rounded-md border px-3 text-sm'

interface Editing {
    field: CorrectableField
    draft: string
    problem: FieldProblem | null
    version: number // the document version the reviewer saw when this row was opened
}
interface Confirming {
    field: CorrectableField
    value: string
    version: number
}

// One stored or typed value, shown the same way everywhere (row, "AI read", dialog).
export function ValueText({ field, raw }: { field: CorrectableField; raw: string | null }) {
    const { t } = useTranslation()
    if (raw === null || raw === '') return <>—</>
    switch (field) {
        case 'Vendor':
            return <span dir="auto">{raw}</span>
        case 'TotalAmount': {
            const n = Number(raw)
            return <span className="num">{Number.isFinite(n) ? formatAmount(n) : raw}</span>
        }
        case 'Currency':
            return <>{raw === 'Other' ? t('documents.currencyOther') : raw}</>
        default:
            return <span className="num">{raw}</span>
    }
}

function FieldMarkers({
                          field,
                          review,
                      }: {
    field: CorrectableField
    review: FieldReview | undefined
}) {
    const { t } = useTranslation()
    if (!review) return null

    if (review.wasCorrected) {
        return (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium">
                    <CircleCheck className="size-3" aria-hidden />
                    {t('documents.detail.fields.corrected')}
                </span>
                <span className="text-muted-foreground">
                    {t('documents.detail.fields.aiRead')}:{' '}
                    <ValueText field={field} raw={review.aiValue} />
                </span>
            </div>
        )
    }

    if (review.source === 'NotPresent') {
        return (
            <p className="text-muted-foreground text-xs">{t('documents.detail.fields.notFound')}</p>
        )
    }

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            {review.source === 'Handwritten' && (
                <span className="bg-status-pending text-status-pending-foreground rounded-md px-1.5 py-0.5 font-medium">
                    {t('documents.detail.fields.handwritten')}
                </span>
            )}
            <span className="text-muted-foreground">
                {t('documents.detail.fields.confidence')}{' '}
                <span className="num">{Math.round(review.confidence * 100)}%</span>
            </span>
        </div>
    )
}

interface FieldRowProps {
    doc: DocumentDetail
    field: CorrectableField
    review: FieldReview | undefined
    flags: ReviewFlag[] // the flags of this row only
    editable: boolean
    editing: Editing | null // non-null only for THIS row
    otherRowEditing: boolean
    saving: boolean
    error: unknown
    onEdit: () => void
    onChange: (draft: string) => void
    onSubmit: () => void
    onCancel: () => void
}

function FieldRow(p: FieldRowProps) {
    const { t } = useTranslation()
    const spec = fieldSpec(p.field)
    const labelId = `field-label-${p.field}`
    const inputId = `field-input-${p.field}`

    // The amber "Handwritten" tag already shows HandwrittenField (same condition),
    // so it is not listed twice.
    const shownFlags = p.flags.filter((f) => f.code !== 'HandwrittenField')

    return (
        <div className="space-y-1 border-t py-3 first:border-t-0">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                    <dt id={labelId} className="text-muted-foreground text-xs">
                        {t(labelKey(p.doc.type, p.field))}
                    </dt>
                    {p.editing ? (
                        <dd>
                            <form
                                className="space-y-2"
                                onSubmit={(e) => {
                                    e.preventDefault()
                                    p.onSubmit()
                                }}
                            >
                                {spec.kind === 'currency' ? (
                                    <select
                                        id={inputId}
                                        aria-labelledby={labelId}
                                        className={selectClass}
                                        value={p.editing.draft}
                                        onChange={(e) => p.onChange(e.target.value)}
                                    >
                                        <option value="">—</option>
                                        <option value="USD">USD</option>
                                        <option value="LBP">LBP</option>
                                        <option value="Other">{t('documents.currencyOther')}</option>
                                    </select>
                                ) : (
                                    <Input
                                        id={inputId}
                                        aria-labelledby={labelId}
                                        type={spec.kind === 'date' ? 'date' : 'text'}
                                        inputMode={spec.kind === 'amount' ? 'decimal' : undefined}
                                        dir={spec.kind === 'text' ? 'auto' : 'ltr'}
                                        maxLength={spec.maxLength}
                                        value={p.editing.draft}
                                        onChange={(e) => p.onChange(e.target.value)}
                                        autoFocus
                                    />
                                )}
                                {p.editing.problem && (
                                    <p role="alert" className="text-destructive text-sm">
                                        {t(`documents.detail.fields.problems.${p.editing.problem}`)}
                                    </p>
                                )}
                                {p.error !== null && p.error !== undefined && (
                                    <p role="alert" className="text-destructive text-sm">
                                        {t(errorMessageKey(p.error))}
                                    </p>
                                )}
                                <div className="flex gap-2">
                                    <Button type="submit" size="sm" disabled={p.saving}>
                                        {p.saving
                                            ? t('documents.detail.fields.saving')
                                            : t('documents.detail.fields.save')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={p.saving}
                                        onClick={p.onCancel}
                                    >
                                        {t('documents.detail.fields.cancel')}
                                    </Button>
                                </div>
                            </form>
                        </dd>
                    ) : (
                        <dd className="break-words">
                            <ValueText field={p.field} raw={currentRaw(p.doc, p.field)} />
                        </dd>
                    )}
                    {!p.editing && <FieldMarkers field={p.field} review={p.review} />}
                    {!p.editing && shownFlags.length > 0 && (
                        <FlagList flags={shownFlags} docType={p.doc.type} showField={false} />
                    )}
                </div>
                {p.editable && !p.editing && (
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={p.otherRowEditing}
                        onClick={p.onEdit}
                    >
                        {t('documents.detail.fields.edit')}
                    </Button>
                )}
            </div>
        </div>
    )
}

interface DocumentFieldsProps {
    doc: DocumentDetail
    flags: ReviewFlag[] // the flags that belong to a row (the page shows the others)
    locked: boolean // true while the conflict banner is up
    onEditingChange: (editing: boolean) => void
    onConflict: () => void
}

export function DocumentFields({
   doc,
   flags,
   locked,
   onEditingChange,
   onConflict,
}: DocumentFieldsProps) {
    const { t } = useTranslation()
    const save = useCorrectField(doc.id)
    const [editing, setEditingState] = useState<Editing | null>(null)
    // Every change goes through here so the page can disable Verify while a row is open.
    function setEditing(next: Editing | null) {
        setEditingState(next)
        onEditingChange(next !== null)
    }
    const [confirming, setConfirming] = useState<Confirming | null>(null)

    // Same rule as the server: only a Pending document with finished extraction.
    const canEdit = doc.status === 'Pending' && doc.extractionStatus === 'Completed'
    const editable = canEdit && !locked
    const reviews = new Map(doc.fieldReviews.map((r) => [r.fieldName, r]))

    // CONFIRMATION_REQUIRED is not a failure to show: it opens the dialog instead.
    const failure =
        save.isError &&
        !(save.error instanceof ApiError && save.error.code === 'CONFIRMATION_REQUIRED')
            ? save.error
            : null

    function startEdit(field: CorrectableField) {
        save.reset()
        setEditing({ field, draft: currentRaw(doc, field), problem: null, version: doc.version })
    }

    function cancelEdit() {
        save.reset()
        setEditing(null)
    }

    function send(
        field: CorrectableField,
        value: string,
        confirmLargeChange: boolean,
        version: number,
    ) {
        save.mutate(
            { field, value, confirmLargeChange, expectedVersion: version },
            {
                onSuccess: () => {
                    setEditing(null)
                    setConfirming(null)
                },
                onError: (error) => {
                    if (error instanceof ApiError && error.code === 'CONFIRMATION_REQUIRED') {
                        setConfirming({ field, value, version })
                    } else if (
                        error instanceof ApiError &&
                        error.code === 'CONCURRENT_MODIFICATION'
                    ) {
                        setEditing(null)
                        setConfirming(null)
                        onConflict()
                    }
                },
            },
        )
    }

    function submit() {
        if (!editing) return
        const parsed = parseFieldInput(editing.field, editing.draft)
        if (!parsed.ok) {
            setEditing({ ...editing, problem: parsed.problem })
            return
        }
        if (parsed.value === currentRaw(doc, editing.field)) {
            cancelEdit() // nothing changed: no request, no audit row
            return
        }
        send(editing.field, parsed.value, false, editing.version)
    }

    function cancelConfirm() {
        save.reset()
        setConfirming(null) // the row stays open so the value can be adjusted
    }

    return (
        <section aria-label={t('documents.detail.fields.title')} className="space-y-2">
            <h2 className="text-sm font-medium">{t('documents.detail.fields.title')}</h2>
            {!canEdit && (
                <p className="text-muted-foreground text-sm">
                    {t('documents.detail.fields.readOnly')}
                </p>
            )}
            <dl className="rounded-lg border px-4">
                {fieldsFor(doc.type).map((field) => {
                    const isEditing = editing?.field === field
                    return (
                        <FieldRow
                            key={field}
                            doc={doc}
                            field={field}
                            review={reviews.get(field)}
                            flags={flags.filter((f) => f.fieldName === field)}
                            editable={editable}
                            editing={isEditing ? editing : null}
                            otherRowEditing={editing !== null && !isEditing}
                            saving={save.isPending}
                            error={isEditing && confirming === null ? failure : null}
                            onEdit={() => startEdit(field)}
                            onChange={(draft) => {
                                if (editing) setEditing({ ...editing, draft, problem: null })
                            }}
                            onSubmit={submit}
                            onCancel={cancelEdit}
                        />
                    )
                })}
            </dl>

            <Dialog
                open={confirming !== null}
                onOpenChange={(open) => {
                    if (!open && !save.isPending) cancelConfirm()
                }}
            >
                <DialogContent showCloseButton={false}>
                    {confirming && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{t('documents.detail.fields.confirm.title')}</DialogTitle>
                                <DialogDescription>
                                    {t('documents.detail.fields.confirm.description', {
                                        field: t(labelKey(doc.type, confirming.field)),
                                    })}
                                </DialogDescription>
                            </DialogHeader>
                            <dl className="space-y-2 text-sm">
                                <div>
                                    <dt className="text-muted-foreground text-xs">
                                        {t('documents.detail.fields.confirm.old')}
                                    </dt>
                                    <dd className="text-base">
                                        <ValueText
                                            field={confirming.field}
                                            raw={currentRaw(doc, confirming.field)}
                                        />
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">
                                        {t('documents.detail.fields.confirm.new')}
                                    </dt>
                                    <dd className="text-base font-medium">
                                        <ValueText field={confirming.field} raw={confirming.value} />
                                    </dd>
                                </div>
                            </dl>
                            {failure && (
                                <p role="alert" className="text-destructive text-sm">
                                    {t(errorMessageKey(failure))}
                                </p>
                            )}
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    disabled={save.isPending}
                                    onClick={cancelConfirm}
                                >
                                    {t('documents.detail.fields.confirm.cancel')}
                                </Button>
                                <Button
                                    disabled={save.isPending}
                                    onClick={() =>
                                        send(confirming.field, confirming.value, true, confirming.version)
                                    }
                                >
                                    {save.isPending
                                        ? t('documents.detail.fields.saving')
                                        : t('documents.detail.fields.confirm.confirm')}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    )
}