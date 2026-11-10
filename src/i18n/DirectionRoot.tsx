import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DirectionProvider } from '@/components/ui/direction'

// Tells Radix components (menus, popovers) which way is "start". The <html dir> attribute is set
// in i18n/index.ts from the same language; this only mirrors it into React context.
export function DirectionRoot({ children }: { children: ReactNode }) {
    const { i18n } = useTranslation()
    return (
        <DirectionProvider dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
            {children}
        </DirectionProvider>
    )
}