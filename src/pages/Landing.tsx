import { CalendarClock, CircleCheck, LayoutDashboard, Languages, Sparkles, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import Companion from '../components/Companion'
import Journey from '../components/Journey'
import LanguageSwitcher from '../components/LanguageSwitcher'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'

function Float({ icon: Icon, text, className, delay }: { icon: LucideIcon; text: string; className: string; delay: string }) {
  return (
    <div
      className={`absolute flex animate-float items-center gap-2 rounded-2xl border-2 border-slate bg-card px-3 py-2 text-sm font-bold shadow-[4px_4px_0_var(--color-sky)] ${className}`}
      style={{ animationDelay: delay }}
    >
      <Icon size={18} /> {text}
    </div>
  )
}

const feats: { icon: LucideIcon; title: Key; desc: Key; bg: string }[] = [
  { icon: Target, title: 'f1', desc: 'f1d', bg: 'bg-sky' },
  { icon: Languages, title: 'f2', desc: 'f2d', bg: 'bg-mint' },
  { icon: LayoutDashboard, title: 'f3', desc: 'f3d', bg: 'bg-coral' },
]

export default function Landing() {
  const { t } = useLang()

  return (
    <div className="mx-auto max-w-5xl px-4">
      <header className="flex items-center justify-between py-4">
        <span className="flex items-center gap-2 text-2xl font-bold"><Logo /> {t('brand')}</span>
        <div className="flex gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
          <Link to="/login" className="btn btn-ghost">{t('login')}</Link>
        </div>
      </header>

      <section className="grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
        <div className="animate-pop">
          <span className="chip mb-4 inline-flex items-center gap-1 bg-mint!">
            <Sparkles size={14} /> {t('heroBadge')}
          </span>
          <h1 className="text-4xl font-bold leading-snug md:text-6xl">
            <span className="bg-linear-to-b from-transparent from-60% to-mint to-60% px-1">{t('tag')}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-slate">{t('sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="btn">{t('start')}</Link>
            <a href="#journey" className="btn btn-ghost">{t('seeHow')}</a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md py-6">
          <div className="absolute inset-4 rounded-[2.5rem] border-2 border-slate bg-linear-to-br from-sky via-mint to-coral opacity-70" />
          <Companion mood="happy" className="relative mx-auto w-64 md:w-72" />
          <Float icon={CircleCheck} text={t('chipDone')} className="start-0 top-8" delay="0s" />
          <Float icon={CalendarClock} text={t('chipDue')} className="end-0 top-1/3" delay="1.2s" />
          <Float icon={Sparkles} text={t('chipNext')} className="bottom-4 start-4" delay="2.4s" />
        </div>
      </section>

      <section id="journey" className="py-10">
        <h2 className="text-center text-3xl font-bold">{t('journeyTitle')}</h2>
        <p className="mt-2 text-center text-slate">{t('journeySub')}</p>
        <div className="card mt-6 overflow-hidden">
          <Journey />
        </div>
      </section>

      <section className="grid gap-5 py-10 md:grid-cols-3">
        {feats.map((f, i) => (
          <div key={f.title} className="card animate-pop" style={{ animationDelay: `${i * 90}ms` }}>
            <span className={`mb-3 grid size-12 place-items-center rounded-2xl border-2 border-slate ${f.bg}`}>
              <f.icon size={24} />
            </span>
            <h3 className="text-xl font-bold">{t(f.title)}</h3>
            <p className="mt-1 text-slate">{t(f.desc)}</p>
          </div>
        ))}
      </section>

      <section className="my-10 flex flex-col items-center gap-4 overflow-hidden rounded-3xl border-2 border-slate bg-coral p-8 text-center md:flex-row md:text-start">
        <Companion mood="happy" className="w-36 shrink-0" />
        <div className="flex-1">
          <h2 className="text-3xl font-bold">{t('ctaTitle')}</h2>
          <p className="mt-1">{t('ctaSub')}</p>
        </div>
        <Link to="/signup" className="btn btn-ghost">{t('start')}</Link>
      </section>

      <footer className="flex items-center justify-between border-t-2 border-slate/30 py-6 text-sm text-slate">
        <span>{t('footer')}</span>
        <Link to="/login" className="underline">{t('login')}</Link>
      </footer>
    </div>
  )
}