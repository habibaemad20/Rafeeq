import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../i18n/useLang'
import Companion from './Companion'
import LanguageSwitcher from './LanguageSwitcher'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

export default function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useLang()
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <main className="flex flex-col justify-center px-6 py-10 md:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 text-2xl font-bold">
            <Logo /> {t('brand')}
          </Link>
          <h1 className="mb-4 text-3xl font-bold">{title}</h1>
          {children}
          <div className="mt-6 flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <p className="mt-2 text-xs text-slate">{t('demoNote')}</p>
        </div>
      </main>
      <aside className="relative hidden overflow-hidden border-s-2 border-slate bg-linear-to-br from-sky/30 via-mint/20 to-coral/25 p-12 md:flex md:flex-col md:justify-center">
        <span className="absolute -end-16 -top-16 size-64 animate-float rounded-full bg-sky/30" />
        <span className="absolute -bottom-10 -start-10 size-40 animate-float rounded-full bg-coral/25 [animation-delay:2s]" />
        <h2 className="relative max-w-sm text-3xl font-bold leading-snug">{t('sideTitle')}</h2>
        <p className="relative mt-3 max-w-sm">{t('sideText')}</p>
        <Companion mood="happy" className="relative mt-8 w-52" />
      </aside>
    </div>
  )
}