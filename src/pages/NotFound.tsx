import { Link } from 'react-router-dom'
import Companion from '../components/Companion'
import { useLang } from '../i18n/useLang'

export default function NotFound() {
  const { t } = useLang()
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Companion mood="worried" className="mx-auto w-40" />
        <h1 className="mt-6 text-3xl font-bold">{t('notFoundTitle')}</h1>
        <p className="mt-2 text-slate">{t('notFoundText')}</p>
        <Link to="/" className="btn mt-6 inline-flex">
          {t('backHome')}
        </Link>
      </div>
    </div>
  )
}