import type { Lang } from './dictionaries'

export function langName(l: Lang): string {
  const n = new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l
  return n.charAt(0).toUpperCase() + n.slice(1)
}