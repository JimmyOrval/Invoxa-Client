import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Camera, CircleCheck, FileText, Upload } from 'lucide-react'
import { ApiError, ErrorCodes, errorMessageKey } from '@/api/errors'
import type { DocumentType } from '@/api/documents'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DocumentTypeSelector } from '@/features/documents/DocumentTypeSelector'
import { useUploadDocument } from '@/features/documents/useUploadDocument'
import {
    ACCEPT_CAMERA,
    ACCEPT_FILE,
    checkUploadFile,
    formatFileSize,
    hasKnownSignature,
} from '@/features/documents/uploadRules'


export function UploadPage() {
    const { t } = useTranslation()
    const upload = useUploadDocument()

    const [type, setType] = useState<DocumentType | null>(null)
    const [file, setFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    // Result of the content (magic byte) check, tied to the file it was computed for.
    const [signature, setSignature] = useState<{ file: File; ok: boolean } | null>(null)

    const cameraInput = useRef<HTMLInputElement>(null)
    const fileInput = useRef<HTMLInputElement>(null)

    // The object URL is created when a file is picked (selectFile below); this only
    // revokes it when it is replaced or the page unmounts.
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl)
        }
    }, [previewUrl])

    function selectFile(next: File | null) {
        setFile(next)
        setSignature(null)
        setPreviewUrl(next ? URL.createObjectURL(next) : null)
        if (next && checkUploadFile(next) === null) {
            hasKnownSignature(next)
                .then((ok) => setSignature({ file: next, ok }))
                // If the file cannot be read here, let the server decide.
                .catch(() => setSignature({ file: next, ok: true }))
        }
    }

    const problem = file ? checkUploadFile(file) : null
    const contentChecked = signature !== null && signature.file === file
    const badContent = contentChecked && !signature.ok
    const canSubmit =
        type !== null && file !== null && problem === null && contentChecked && signature.ok && !upload.isPending

    function handlePicked(event: React.ChangeEvent<HTMLInputElement>) {
        const picked = event.target.files?.[0] ?? null
        event.target.value = '' // so picking the same file again still fires onChange
        if (!picked) return
        selectFile(picked)
        upload.reset()
    }

    function handleSubmit(event: React.SyntheticEvent) {
        event.preventDefault()
        if (!type || !file || problem) return
        upload.mutate({ file, type })
    }

    function startOver() {
        setType(null)
        selectFile(null)
        upload.reset()
    }

    if (upload.isSuccess) {
        return (
            <div className="mx-auto max-w-2xl space-y-6">
                <Card>
                    <CardContent className="flex flex-col items-start gap-4">
                        <CircleCheck className="text-status-verified size-8" aria-hidden />
                        <div className="space-y-1">
                            <h1 className="text-xl font-semibold">{t('upload.successTitle')}</h1>
                            <p className="text-muted-foreground">{t('upload.successBody')}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to={`/documents/${upload.data.documentId}`}
                                className={buttonVariants()}
                            >
                                {t('upload.openDocument')}
                            </Link>
                            <Button variant="outline" onClick={startOver}>
                                {t('upload.another')}
                            </Button>
                            <Link to="/documents" className={buttonVariants({ variant: 'outline' })}>
                                {t('upload.viewList')}
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const error = upload.error
    const errorKey =
        error instanceof ApiError && error.code === ErrorCodes.VALIDATION_ERROR
            ? 'upload.serverRejected'
            : errorMessageKey(error)

    const missingKey =
        type === null && file === null
            ? 'upload.needBoth'
            : type === null
                ? 'upload.needType'
                : file === null
                    ? 'upload.needFile'
                    : null

    return (
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">{t('upload.title')}</h1>
                <p className="text-muted-foreground">{t('upload.description')}</p>
            </div>

            <DocumentTypeSelector value={type} onChange={setType} disabled={upload.isPending} />

            <fieldset className="space-y-3" disabled={upload.isPending}>
                <legend className="text-sm font-medium">{t('upload.fileLegend')}</legend>

                <input
                    ref={cameraInput}
                    type="file"
                    accept={ACCEPT_CAMERA}
                    capture="environment"
                    onChange={handlePicked}
                    className="hidden"
                />
                <input
                    ref={fileInput}
                    type="file"
                    accept={ACCEPT_FILE}
                    onChange={handlePicked}
                    className="hidden"
                />

                <div className="flex flex-wrap gap-3">
                    <Button type="button" variant="outline" onClick={() => cameraInput.current?.click()}>
                        <Camera aria-hidden />
                        {t('upload.takePhoto')}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
                        <FileText aria-hidden />
                        {t('upload.chooseFile')}
                    </Button>
                </div>
                <p className="text-muted-foreground text-sm">{t('upload.formats')}</p>

                {file && (
                    <div className="flex items-center gap-4 rounded-lg border p-3">
                        {previewUrl && file.type.startsWith('image/') ? (
                            <img
                                src={previewUrl}
                                alt=""
                                className="size-20 shrink-0 rounded-md object-cover"
                            />
                        ) : (
                            <FileText className="text-muted-foreground size-10 shrink-0" aria-hidden />
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-medium" dir="auto">
                                {file.name}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                <span className="num">{formatFileSize(file.size)}</span>
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center">
                            {previewUrl && (
                                <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={buttonVariants({ variant: 'ghost' })}
                                >
                                    {t('upload.preview')}
                                </a>
                            )}
                            <Button type="button" variant="ghost" onClick={() => selectFile(null)}>
                                {t('upload.remove')}
                            </Button>
                        </div>
                    </div>
                )}

                {problem && (
                    <p role="alert" className="text-destructive text-sm">
                        {t(`upload.problems.${problem}`)}
                    </p>
                )}
                {badContent && (
                    <p role="alert" className="text-destructive text-sm">
                        {t('upload.problems.badContent')}
                    </p>
                )}
            </fieldset>

            {upload.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {t(errorKey)}
                </p>
            )}

            <div className="flex items-center gap-3">
                <Button type="submit" disabled={!canSubmit}>
                    <Upload aria-hidden />
                    {upload.isPending ? t('upload.submitting') : t('upload.submit')}
                </Button>
                {missingKey && !upload.isPending && (
                    <span className="text-muted-foreground text-sm">{t(missingKey)}</span>
                )}
            </div>
        </form>
    )
}