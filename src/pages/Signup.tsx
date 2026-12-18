import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import { useApp } from '../contexts/app'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { passwordStrength } from '../lib/utils'

type Errors = Partial<Record<'name' | 'email' | 'pw' | 'pw2' | 'terms', Key>>
const bars = ['bg-[#ff8f86]', 'bg-sun2', 'bg-sky', 'bg-mint']

export default function Signup() {
  const { t } = useLang()
  const { user, signup } = useApp()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', terms: false })
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const strength = passwordStrength(f.pw)

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    const er: Errors = {}
    if (!f.name.trim()) er.name = 'errName'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'errEmail'
    if (f.pw.length < 8) er.pw = 'errPass'
    if (f.pw !== f.pw2) er.pw2 = 'errMatch'
    if (!f.terms) er.terms = 'errTerms'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    const r = await signup(f.name, f.email, f.pw)
    if (r) setErrors({ email: r })
    setBusy(false)
  }

  const err = (k: keyof Errors) => (errors[k] ? t(errors[k]) : undefined)

  return (
    <AuthShell title={t('signup')}>
      <form onSubmit={submit} noValidate>
        <Field label={t('name')} name="name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err('name')} />
        <Field label={t('email')} name="email" type="email" autoComplete="email" dir="ltr" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err('email')} />
        <Field label={t('password')} name="pw" type="password" autoComplete="new-password" dir="ltr" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} error={err('pw')} />
        <div className="-mt-1 mb-3 flex gap-1" role="img" aria-label={`${t('strength')}: ${strength}/4`}>
          {bars.map((c, i) => (
            <span key={i} className={`h-2 flex-1 rounded border border-slate ${i < strength ? c : 'bg-card'}`} />
          ))}
        </div>
        <Field label={t('confirmPassword')} name="pw2" type="password" autoComplete="new-password" dir="ltr" value={f.pw2} onChange={(e) => setF({ ...f, pw2: e.target.value })} error={err('pw2')} />
        <label className="mb-1 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} /> {t('terms')}
        </label>
        {errors.terms && <p role="alert" className="mb-2 text-sm text-danger">{err('terms')}</p>}
        <button className="btn mt-3 w-full disabled:opacity-60" disabled={busy}>{busy ? '…' : t('signup')}</button>
      </form>
      <p className="mt-4 text-sm">
        {t('haveAccount')} <Link to="/login" className="font-bold underline">{t('login')}</Link>
      </p>
    </AuthShell>
  )
}