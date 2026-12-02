import { Section, SectionHeading } from '@/components/ui/Section'
import type { BarChartBlock } from '@/lib/cms/types'

// Schlichtes Säulendiagramm ohne Achsen: Wert über der Säule, Beschriftung darunter, höchster Wert in der Akzentfarbe
export default function BarChart({ block }: { block: BarChartBlock }) {
  const max = Math.max(...block.items.map((item) => item.value))
  return (
    <Section tone={block.tone}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <ul className="flex h-72 items-end gap-2 border-b border-line sm:gap-4">
        {block.items.map((item) => (
          <li key={item.label} className="flex h-full flex-1 flex-col justify-end">
            <span className="sr-only">
              {item.label}: {item.value} {block.unit}
            </span>
            <span aria-hidden="true" className="mb-1.5 text-center text-sm font-extrabold text-navy tabular-nums sm:text-base">
              {item.value}
            </span>
            <span aria-hidden="true" className={`block ${item.value === max ? 'bg-red' : 'bg-navy'}`} style={{ height: `${(item.value / max) * 85}%` }} />
          </li>
        ))}
      </ul>
      <ul aria-hidden="true" className="mt-2 flex gap-2 sm:gap-4">
        {block.items.map((item) => (
          <li key={item.label} className="flex-1 text-center text-xs font-semibold text-slate-blue tabular-nums sm:text-sm">
            {item.label}
          </li>
        ))}
      </ul>
    </Section>
  )
}
