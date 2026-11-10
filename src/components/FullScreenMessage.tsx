import type { ReactNode } from 'react'

type Props = {
    title: string
    description?: string
    children?: ReactNode
}

export function FullScreenMessage({ title, description, children }: Props) {
    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
            <h1 className="text-lg font-medium">{title}</h1>
            {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
            {children && <div className="flex gap-2">{children}</div>}
        </main>
    )
}