import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export default function Field({ label, error, id, ...rest }: Props) {
  const fid = id ?? rest.name
  return (
    <div className="mb-3">
      <label htmlFor={fid} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={fid} className="field" aria-invalid={!!error} {...rest} />
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}