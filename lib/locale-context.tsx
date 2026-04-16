'use client'
import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { Locale, TranslationKey, t as translate } from './i18n'

interface LocaleCtx {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: TranslationKey) => string
}

const Ctx = createContext<LocaleCtx>({
  locale: 'ko',
  setLocale: () => {},
  t: (key) => key,
})

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Always start with 'ko' to match server render, then sync from localStorage
  const [locale, setLocaleState] = useState<Locale>('ko')

  useEffect(() => {
    const saved = localStorage.getItem('ops-locale') as Locale
    if (saved && saved !== 'ko') setLocaleState(saved)
  }, [])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    localStorage.setItem('ops-locale', l)
  }, [])

  const t = useCallback((key: TranslationKey) => translate(key, locale), [locale])

  return <Ctx.Provider value={{ locale, setLocale, t }}>{children}</Ctx.Provider>
}

export function useLocale() {
  return useContext(Ctx)
}
