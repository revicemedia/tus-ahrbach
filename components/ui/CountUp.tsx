'use client'

import { useLayoutEffect, useRef } from 'react'

// Zahl zählt direkt nach dem Laden hoch, z. B. „30+“ → 0+, 1+, … 30+. Text um die Zahl bleibt stehen.
// Jahreszahlen (ab 1000) zählen nur die letzten 100 hoch. Im HTML steht immer der Endwert:
// ohne JavaScript und bei reduzierter Bewegung ändert sich nichts.
export default function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const match = value.match(/^(\D*)(\d+)(.*)$/)
    if (!element || !match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [, before, digits, after] = match
    const end = Number(digits)
    const start = end >= 1000 ? end - 100 : 0
    const show = (number: number) => (element.textContent = `${before}${number}${after}`)

    let frame = 0
    const run = () => {
      const begin = performance.now()
      const step = (now: number) => {
        const progress = Math.min((now - begin) / duration, 1)
        // schnell los, sanft am Ziel
        show(Math.round(start + (end - start) * (1 - Math.pow(1 - progress, 3))))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    // vor dem ersten Zeichnen auf den Startwert setzen, sonst blitzt kurz der Endwert auf
    show(start)
    run()
    return () => {
      cancelAnimationFrame(frame)
      element.textContent = value
    }
  }, [value, duration])

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  )
}
