import { useLang } from '../i18n/useLang'
import Modal from './Modal'

interface Props {
  text: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmDialog({ text, onConfirm, onClose }: Props) {
  const { t } = useLang()
  return (
    <Modal title={t('confirmTitle')} onClose={onClose}>
      <p className="mb-5 text-slate">{text}</p>
      <div className="flex gap-2">
        <button
          className="btn bg-danger-soft!"
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {t('remove')}
        </button>
        <button className="btn btn-ghost" onClick={onClose} autoFocus>{t('cancel')}</button>
      </div>
    </Modal>
  )
}