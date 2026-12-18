import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { useLang } from '../i18n/useLang'
import { supabase } from '../lib/supabase'

export default function ForgotPassword() {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [failed, setFailed] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setFailed(false)
    setBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setBusy(false)
    if (error) setFailed(true)
    else setSent(true)
  }

  return (
    <AuthShell title={t('fpTitle')}>
      {sent ? (
        <p className="rounded-2xl border-2 border-slate bg-mint/60 px-4 py-3" role="status">{t('fpSent')}</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-slate">{t('fpText')}</p>
          <label className="block text-sm font-bold">
            {t('fpEmail')}
            <input
              type="email"
              required
              autoComplete="email"
              className="field mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
            />
          </label>
          {failed && <p role="alert" className="text-sm font-bold text-[#b8433a]">{t('errGeneric')}</p>}
          <button className="btn w-full" disabled={busy}>{t('fpSend')}</button>
        </form>
      )}
      <Link to="/login" className="mt-5 inline-block text-sm font-bold underline">{t('fpBack')}</Link>
    </AuthShell>
  )
}