import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { setLanguage } from '@/i18n'

// Shows the OTHER language, in its own script, on purpose: it is not translated.
export function LanguageSwitch() {
    const { i18n } = useTranslation()
    const isArabic = i18n.language === 'ar'
    const target = isArabic ? 'en' : 'ar'

    return (
        <Button variant="ghost" size="sm" lang={target} onClick={() => setLanguage(target)}>
            {isArabic ? 'English' : 'العربية'}
        </Button>
    )
}