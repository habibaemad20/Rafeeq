import { Check } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import type { Project } from '../types'
import Modal from './Modal'

const colors = ['var(--color-coral)', 'var(--color-sky)', 'var(--color-mint)', '#f2c879', '#5e6472', '#c9b6e4']

export default function ProjectDialog({ onClose, project }: { onClose: () => void; project?: Project }) {
  const { t } = useLang()
  const { addProject, updateProject } = useApp()
  const [name, setName] = useState(project?.name ?? '')
  const [desc, setDesc] = useState(project?.desc ?? '')
  const [color, setColor] = useState(project?.color ?? colors[0])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const data = { name: name.trim(), desc: desc.trim(), color }
    if (project) updateProject(project.id, data)
    else addProject(data)
    onClose()
  }

  return (
    <Modal title={t(project ? 'edit' : 'newProject')} onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor="pn" className="mb-1 block text-sm font-semibold">{t('projectName')}</label>
        <input id="pn" autoFocus className="field mb-3" value={name} onChange={(e) => setName(e.target.value)} />
        <label htmlFor="pd" className="mb-1 block text-sm font-semibold">{t('projectDesc')}</label>
        <input id="pd" className="field mb-3" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <p className="mb-1 text-sm font-semibold">{t('color')}</p>
        <div className="mb-5 flex gap-2">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              aria-label={c}
              onClick={() => setColor(c)}
              className="grid size-9 place-items-center rounded-full border-2 border-slate"
              style={{ background: c }}
            >
              {color === c && <Check size={16} color={c === '#5e6472' ? '#fff' : '#343a48'} />}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn" disabled={!name.trim()}>{t('save')}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{t('cancel')}</button>
        </div>
      </form>
    </Modal>
  )
}