'use client'

import { useId, useState } from 'react'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { VisitsBlock } from '@/lib/cms/types'

// Alle Besuche hin und her, nach Jahrzehnt gefiltert. Ein Punkt zeigt, wo die Begegnung stattfand.
export default function Visits({ block }: { block: VisitsBlock }) {
  const decades = [...new Set(block.items.map((item) => Math.floor(item.year / 10) * 10))].sort((a, b) => a - b)
  const [active, setActive] = useState(decades[0])
  const id = useId()
  const visible = block.items.filter((item) => Math.floor(item.year / 10) * 10 === active)

  return (
    <Section>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div role="tablist" aria-label="Jahrzehnt" className="flex flex-wrap gap-2">
          {decades.map((decade) => {
            const count = block.items.filter((item) => Math.floor(item.year / 10) * 10 === decade).length
            return (
              <button
                key={decade}
                type="button"
                role="tab"
                id={`${id}-tab-${decade}`}
                aria-selected={decade === active}
                aria-controls={`${id}-panel`}
                onClick={() => setActive(decade)}
                className="flex items-baseline gap-2 rounded-btn border border-navy px-4 py-2 text-sm font-bold text-navy transition-colors hover:bg-navy hover:text-white aria-selected:bg-navy aria-selected:text-white"
              >
                {decadeLabel(decade)}
                <span className="text-xs font-semibold opacity-60">{count}</span>
              </button>
            )
          })}
        </div>
        <ul className="flex gap-5 text-sm text-slate-blue">
          <li className="flex items-center gap-2">
            <Dot away /> {block.awayLabel}
          </li>
          <li className="flex items-center gap-2">
            <Dot away={false} /> {block.homeLabel}
          </li>
        </ul>
      </div>

      <ol id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="mt-8 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, index) => (
          <li key={`${item.year}-${index}`} className="grid grid-cols-[3.5rem_1fr] gap-x-3 border-b border-line py-3">
            <span className="text-lg font-extrabold text-navy tabular-nums">{item.year}</span>
            <span>
              <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] text-slate-blue uppercase">
                <Dot away={item.away} />
                {[item.month, item.away ? block.awayLabel : block.homeLabel].filter(Boolean).join(' · ')}
              </span>
              <span className="mt-0.5 block text-sm/6 font-semibold text-navy">{item.label || 'Besuch'}</span>
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Dot({ away }: { away: boolean }) {
  return <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${away ? 'bg-slate-blue' : 'bg-red'}`} />
}

function decadeLabel(decade: number) {
  return decade < 2000 ? `${String(decade).slice(2)}er` : `${decade}er`
}
