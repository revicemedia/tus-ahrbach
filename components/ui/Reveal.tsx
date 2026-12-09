'use client'

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'

// Scroll-Animationen: Elemente mit data-reveal blenden beim Hineinscrollen ein. Was gleichzeitig sichtbar wird,
// erscheint leicht gestaffelt. Die Art steht im Attribut (siehe globals.css): leer = von unten,
// "left" = von links, "right" = von rechts, "frame" = versetzter Rahmen schiebt sich in Position.
// Wie bei TimelineReveal: Ohne JavaScript, bei reduzierter Bewegung und für alles, was beim Laden schon
// im Fenster ist, bleibt der Inhalt einfach stehen.
// stagger: Versatz in ms zwischen Elementen, die gleichzeitig sichtbar werden (z. B. Kacheln einer Reihe).
export default function Reveal({ children, className = 'contents', stagger = 110 }: { children: ReactNode; className?: string; stagger?: number }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const items = [...root.querySelectorAll<HTMLElement>('[data-reveal]')]
    for (const item of items) if (item.getBoundingClientRect().top < window.innerHeight) item.dataset.revealed = ''
    root.dataset.revealReady = ''
    // Übergänge erst nach dem Verstecken einschalten, sonst wäre das Verstecken selbst animiert
    let enable = requestAnimationFrame(() => {
      enable = requestAnimationFrame(() => (root.dataset.revealAnimate = ''))
    })

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        visible.forEach((entry, index) => {
          const item = entry.target as HTMLElement
          item.style.setProperty('--reveal-i', String(index))
          item.dataset.revealed = ''
          observer.unobserve(item)
        })
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    for (const item of items) if (!('revealed' in item.dataset)) observer.observe(item)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(enable)
    }
  }, [])

  return (
    <div ref={ref} className={className} style={{ '--reveal-step': `${stagger}ms` } as CSSProperties}>
      {children}
    </div>
  )
}
