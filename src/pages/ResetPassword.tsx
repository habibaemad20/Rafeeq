import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import Companion from '../components/Companion'
import { useApp } from '../contexts/app'
import { useToast } from '../contexts/toast'
import { useLang } from '../i18n/useLang'
import { supabase } from '../lib/supabase'

export default function ResetPassword() {
  const { t } = useLang()
  const { user, loading } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Companion interactive={false} mood="happy" className="w-24" />
      </div>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      setMsg(t('fpShort'))
      return
    }
    setMsg('')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) {
      setMsg(t('errGeneric'))
      return
    }
    toast(t('fpDone'))
    navigate('/dashboard', { replace: true })
  }

  return (
    <AuthShell title={t('fpNewTitle')}>
      {user ? (
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-bold">
            {t('fpNewPassword')}
            <input
              type="password"
              required
              autoComplete="new-password"
              className="field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
            />
          </label>
          {msg && <p role="alert" className="text-sm font-bold text-[#b8433a]">{msg}</p>}
          <button className="btn w-full" disabled={busy}>{t('fpSave')}</button>
        </form>
      ) : (
        <>
          <p role="alert" className="font-bold">{t('fpInvalid')}</p>
          <Link to="/forgot-password" className="btn mt-4 inline-flex">{t('fpSend')}</Link>
        </>
      )}
    </AuthShell>
  )
}