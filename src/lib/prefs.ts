const FOCUS = 'rafeeq-focus'
const FOCUS_SEC = 'rafeeq-focus-sec'
const ROAM = 'rafeeq-roam'
const SOUND = 'rafeeq-sound'

export const FOCUS_OPTIONS = [15, 25, 45, 50]
export const MAX_FOCUS_SECONDS = 12 * 3600

export function getFocusSeconds(): number {
  const s = Number(localStorage.getItem(FOCUS_SEC))
  if (s >= 60 && s <= MAX_FOCUS_SECONDS) return Math.round(s)
  const m = Number(localStorage.getItem(FOCUS))
  return FOCUS_OPTIONS.includes(m) ? m * 60 : 25 * 60
}

export function setFocusSeconds(s: number): void {
  const v = Math.min(MAX_FOCUS_SECONDS, Math.max(60, Math.round(s)))
  localStorage.setItem(FOCUS_SEC, String(v))
}

export function getFocus(): number {
  return Math.round(getFocusSeconds() / 60)
}

export function setFocus(n: number): void {
  setFocusSeconds(n * 60)
}

export function getRoam(): boolean {
  return localStorage.getItem(ROAM) !== '0'
}

export function setRoam(on: boolean): void {
  localStorage.setItem(ROAM, on ? '1' : '0')
  window.dispatchEvent(new Event('rafeeq-prefs'))
}

export function getSound(): boolean {
  return localStorage.getItem(SOUND) !== '0'
}

export function setSound(on: boolean): void {
  localStorage.setItem(SOUND, on ? '1' : '0')
}