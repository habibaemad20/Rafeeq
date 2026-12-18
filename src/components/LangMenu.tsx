import { Globe } from 'lucide-react'
import { languages } from '../i18n/dictionaries'
import type { Lang } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'

export default function LangMenu() {
  const { lang, setLang, t } = useLang()
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t('language')}</span>
      <Globe size={16} className="pointer-events-none absolute start-3" />
      <select
        className="field w-auto cursor-pointer py-1.5 ps-9 pe-3 font-semibold"
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </label>
  )
}