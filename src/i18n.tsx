import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import english from './en.json';

type Locale = 'zh-CN' | 'en';
const storageKey = 'cardframe.locale';

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'en' || saved === 'zh-CN') return saved;
  } catch { /* Storage may be unavailable in private browsing. */ }
  return navigator.language.startsWith('en') ? 'en' : 'zh-CN';
}

const LocaleContext = createContext<{ locale: Locale; setLocale: (next: Locale) => void } | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState(initialLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = locale === 'en' ? 'Premium 3D Card Renderer' : '3D 卡牌展示与编辑';
    try { localStorage.setItem(storageKey, locale); } catch { /* Keep the session preference. */ }
  }, [locale]);
  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

const messages: Record<string, string> = english;
function translateEnglish(key: string) {
  return Object.hasOwn(messages, key) ? messages[key] : key;
}
function source(key: string) { return key; }

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('Missing LocaleProvider');
  return { ...context, t: context.locale === 'en' ? translateEnglish : source };
}
