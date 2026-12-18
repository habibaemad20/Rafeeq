const colors = ['var(--color-coral)', 'var(--color-mint)', 'var(--color-sky)', '#f6e9b4', '#5e6472']

export function burst(x: number, y: number): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('i')
    Object.assign(el.style, {
      position: 'fixed', left: `${x}px`, top: `${y}px`, width: '10px', height: '10px',
      background: colors[i % colors.length], border: '1.5px solid #5e6472',
      borderRadius: i % 2 ? '50%' : '2px', zIndex: '100', pointerEvents: 'none',
    })
    document.body.appendChild(el)
    const a = Math.random() * Math.PI * 2
    const d = 60 + Math.random() * 100
    const anim = el.animate(
      [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 50}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 900, easing: 'ease-out' },
    )
    anim.onfinish = () => el.remove()
  }
}

export function burstFrom(el: Element): void {
  const r = el.getBoundingClientRect()
  burst(r.left + r.width / 2, r.top + r.height / 2)
}