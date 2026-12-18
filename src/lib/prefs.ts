const KEY = 'rafeeq-focus'
export const FOCUS_OPTIONS = [15, 25, 45, 50]

export function getFocus(): number {
  const n = Number(localStorage.getItem(KEY))
  return FOCUS_OPTIONS.includes(n) ? n : 25
}

export function setFocus(n: number): void {
  localStorage.setItem(KEY, String(n))
}