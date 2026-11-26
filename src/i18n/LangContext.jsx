import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { content } from './content.js'

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ar')

  // Flip the whole page direction whenever the language changes.
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  const toggleLang = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), [])

  // t('nav.home') -> text in current language
  const t = useCallback(
    (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), content[lang]) ?? path,
    [lang]
  )

  // pick({ ar: 'x', en: 'y' }) or pick(obj, 'name') -> obj.nameAr / obj.nameEn
  const pick = useCallback(
    (obj, base) => (base ? obj[base + (lang === 'ar' ? 'Ar' : 'En')] : obj[lang]),
    [lang]
  )

  return (
    <LangContext.Provider value={{ lang, isRtl: lang === 'ar', toggleLang, t, pick }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
