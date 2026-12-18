import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import { useApp } from '../contexts/app'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'

export default function Login() {
  const { t } = useLang()
  const { user, login } = useApp()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from ?? '/dashboard'
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<Key | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email) || pw.length < 8) return setErr('errCreds')
    setBusy(true)
    setErr(await login(email, pw))
    setBusy(false)
  }

  return (
    <AuthShell title={t('login')}>
      <form onSubmit={submit} noValidate>
        <Field label={t('email')} name="email" type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label={t('password')} name="password" type="password" autoComplete="current-password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} error={err ? t(err) : undefined} />
        <div className="mb-4 text-end">
          <Link to="/forgot-password" className="text-sm font-bold underline">{t('forgotLink')}</Link>
        </div>
        <button className="btn w-full disabled:opacity-60" disabled={busy}>{busy ? '…' : t('login')}</button>
      </form>
      <p className="mt-4 text-sm">
        {t('noAccount')} <Link to="/signup" className="font-bold underline">{t('signup')}</Link>
      </p>
    </AuthShell>
  )
}