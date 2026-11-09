import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import ar from './ar.json'

export type Language = 'en' | 'ar'

const STORAGE_KEY = 'invoxa.language'

function initialLanguage(): Language {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'ar' || saved === 'en' ? saved : 'en'
}

// One place that flips direction. Components never touch dir themselves.
function applyDocumentLanguage(language: string) {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
}

void i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, ar: { translation: ar } },
    lng: initialLanguage(),
    fallbackLng: false, // a missing Arabic key must be visible, not hidden behind English
    interpolation: { escapeValue: false }, // React already escapes
    parseMissingKeyHandler: (key) => (import.meta.env.DEV ? `⚠ ${key}` : key),
})

applyDocumentLanguage(i18n.language)
i18n.on('languageChanged', applyDocumentLanguage)

export function setLanguage(language: Language) {
    localStorage.setItem(STORAGE_KEY, language)
    void i18n.changeLanguage(language)
}

export default i18n