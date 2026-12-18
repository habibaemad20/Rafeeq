import { useState } from 'react'
import type { FormEvent } from 'react'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import type { Priority, Status, Task } from '../types'
import Modal from './Modal'

const statusKey = ['s0', 's1', 's2'] as const
const priorityKey = ['pr0', 'pr1', 'pr2'] as const

interface Props {
  onClose: () => void
  task?: Task
  projectId?: string
}

export default function TaskDialog({ onClose, task, projectId }: Props) {
  const { t } = useLang()
  const { projects, addTask, updateTask } = useApp()
  const [title, setTitle] = useState(task?.title ?? '')
  const [pid, setPid] = useState(task?.projectId ?? projectId ?? projects[0]?.id ?? '')
  const [status, setStatus] = useState<Status>(task?.status ?? 0)
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 1)
  const [due, setDue] = useState(task?.due ?? '')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !pid) return
    const data = { title: title.trim(), projectId: pid, status, priority, due }
    if (task) updateTask(task.id, data)
    else addTask(data)
    onClose()
  }

  return (
    <Modal title={t(task ? 'editTask' : 'newTask')} onClose={onClose}>
      {!projects.length ? (
        <p className="text-slate">{t('noProjects')}</p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="tt" className="mb-1 block text-sm font-semibold">{t('taskTitle')}</label>
          <input id="tt" autoFocus className="field mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label htmlFor="tp" className="mb-1 block text-sm font-semibold">{t('project')}</label>
          <select id="tp" className="field mb-3" value={pid} onChange={(e) => setPid(e.target.value)}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ts" className="mb-1 block text-sm font-semibold">{t('status')}</label>
              <select id="ts" className="field" value={status} onChange={(e) => setStatus(+e.target.value as Status)}>
                {statusKey.map((k, i) => <option key={k} value={i}>{t(k)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="tr" className="mb-1 block text-sm font-semibold">{t('priority')}</label>
              <select id="tr" className="field" value={priority} onChange={(e) => setPriority(+e.target.value as Priority)}>
                {priorityKey.map((k, i) => <option key={k} value={i}>{t(k)}</option>)}
              </select>
            </div>
          </div>
          <label htmlFor="td" className="mb-1 block text-sm font-semibold">{t('due')}</label>
          <input id="td" type="date" dir="ltr" className="field mb-5" value={due} onChange={(e) => setDue(e.target.value)} />
          <div className="flex gap-2">
            <button className="btn" disabled={!title.trim()}>{t('save')}</button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>{t('cancel')}</button>
          </div>
        </form>
      )}
    </Modal>
  )
}