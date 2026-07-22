import { createContext, useContext, useState, useCallback } from 'react'
import id from '../i18n/id.json'
import en from '../i18n/en.json'
import ar from '../i18n/ar.json'

// ── Daftar bahasa yang tersedia ──────────────────────────────────
export const LANGUAGES = [
  { code: 'id', name: id.langName, flag: id.langFlag },
  { code: 'en', name: en.langName, flag: en.langFlag },
  { code: 'ar', name: ar.langName, flag: ar.langFlag },
]

const TRANSLATIONS = { id, en, ar }

// ── Context ──────────────────────────────────────────────────────
const LanguageContext = createContext(null)

// ── Provider ─────────────────────────────────────────────────────
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('danakita_lang')
    return saved && TRANSLATIONS[saved] ? saved : 'id'
  })

  const changeLang = useCallback((code) => {
    if (TRANSLATIONS[code]) {
      localStorage.setItem('danakita_lang', code)
      setLang(code)
    }
  }, [])

  const t = TRANSLATIONS[lang]

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t, LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  )
}

// ── Hook ─────────────────────────────────────────────────────────
export function useTranslation() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider')
  return ctx
}
