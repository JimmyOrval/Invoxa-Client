import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LoaderCircle } from 'lucide-react'
import { errorMessageKey } from '@/api/errors'
import { Button, buttonVariants } from '@/components/ui/button'
import { useDocumentScan } from '@/features/documents/useDocumentScan'
import { cn } from '@/lib/utils'

// Widths relative to the fitted width; the image scrolls inside its own box.
const zoomClass = { fit: 'w-full', x2: 'w-[200%]', x3: 'w-[300%]' } as const
type Zoom = keyof typeof zoomClass
const zooms: Zoom[] = ['fit', 'x2', 'x3']

const boxHeight = 'max-h-[70svh] lg:max-h-[calc(100svh-9rem)]'

export function ScanViewer({ documentId }: { documentId: string }) {
    const { t } = useTranslation()
    const scan = useDocumentScan(documentId)
    const [zoom, setZoom] = useState<Zoom>('fit')

    function body() {
        if (scan.isPending) {
            return (
                <p className="text-muted-foreground flex items-center gap-2 p-4 text-sm">
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    {t('documents.detail.scan.loading')}
                </p>
            )
        }
        if (!scan.data) {
            return (
                <div className="space-y-3 p-4">
                    <p role="alert" className="text-destructive text-sm">
                        {t('documents.detail.scan.failed')} {t(errorMessageKey(scan.error))}
                    </p>
                    <Button variant="outline" size="sm" onClick={() => scan.refetch()}>
                        {t('common.retry')}
                    </Button>
                </div>
            )
        }
        if (scan.data.isPdf) {
            return (
                <iframe
                    src={scan.data.url}
                    title={t('documents.detail.scan.pdfTitle')}
                    className="h-[70svh] w-full lg:h-[calc(100svh-9rem)]"
                />
            )
        }
        return (
            <div className={cn('overflow-auto', boxHeight)}>
                <img
                    src={scan.data.url}
                    alt={t('documents.detail.scan.alt')}
                    className={cn('block h-auto max-w-none', zoomClass[zoom])}
                />
            </div>
        )
    }

    const isImage = scan.data !== undefined && !scan.data.isPdf

    return (
        <section aria-label={t('documents.detail.scan.title')} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium">{t('documents.detail.scan.title')}</h2>
                <div className="flex flex-wrap items-center gap-2">
                    {isImage && (
                        <div
                            role="group"
                            aria-label={t('documents.detail.scan.zoomLabel')}
                            className="flex gap-1"
                        >
                            {zooms.map((z) => (
                                <Button
                                    key={z}
                                    size="sm"
                                    variant={zoom === z ? 'default' : 'outline'}
                                    aria-pressed={zoom === z}
                                    onClick={() => setZoom(z)}
                                >
                                    {t(`documents.detail.scan.${z}`)}
                                </Button>
                            ))}
                        </div>
                    )}
                    {scan.data && (
                        <a
                            href={scan.data.url}
                            target="_blank"
                            rel="noreferrer"
                            className={buttonVariants({ variant: 'outline', size: 'sm' })}
                        >
                            {t('documents.detail.scan.openNew')}
                        </a>
                    )}
                </div>
            </div>
            <div className="bg-muted/30 overflow-hidden rounded-lg border">{body()}</div>
        </section>
    )
}