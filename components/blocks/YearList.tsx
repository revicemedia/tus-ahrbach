import Image from 'next/image'
import { Section, SectionHeading } from '@/components/ui/Section'
import PhotoCredit from '@/components/ui/PhotoCredit'
import type { YearListBlock } from '@/lib/cms/types'

type Item = YearListBlock['items'][number]

// Einträge nach Jahrzehnt in Spalten teilen. Einträge ohne Jahreszahl (z. B. „Jetzt“) gehören zur letzten Spalte,
// ein Jahrzehnt mit nur ein, zwei Einträgen (z. B. 1999) wandert in die nächste Spalte.
function byDecade(items: Item[]) {
  const columns: Item[][] = []
  let decade: number | undefined
  for (const item of items) {
    const year = parseInt(item.year, 10)
    const next = Number.isNaN(year) ? decade : Math.floor(year / 10)
    if (next !== decade || columns.length === 0) {
      if (columns.length > 0 && columns.at(-1)!.length < 3) columns.at(-1)!.push(item)
      else columns.push([item])
      decade = next
    } else columns.at(-1)!.push(item)
  }
  return columns
}

function label(column: Item[], isLast: boolean) {
  const first = column[0].year.slice(0, 4)
  if (isLast) return `Seit ${first}`
  const years = column.map((item) => item.year.slice(0, 4))
  return `${first}–${years.at(-1)}`
}

// Jahresliste auf dunklem Grund, z. B. die Show-Themen einer Tanzgruppe: Spalten je Jahrzehnt,
// je Zeile Jahr und Stichwort. Der letzte Eintrag (meist „Jetzt“) ist hervorgehoben, optional mit Foto daneben.
export default function YearList({ block }: { block: YearListBlock }) {
  const columns = byDecade(block.items)
  const current = block.items.at(-1)
  return (
    <Section tone="navy" id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} inverted />
      <div className={`grid gap-x-10 gap-y-12 sm:grid-cols-2 ${block.image ? 'lg:grid-cols-[1fr_1fr_1fr_17rem]' : 'lg:grid-cols-3'}`}>
        {columns.map((column, index) => (
          <div key={column[0].year}>
            <h3 className="border-b border-white/20 pb-3 text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">{label(column, index === columns.length - 1)}</h3>
            <ol>
              {column.map((item) => {
                const isCurrent = item === current
                return (
                  <li key={item.year} className={`flex items-baseline gap-4 border-b border-white/10 py-2.5 ${isCurrent ? '-mx-3 rounded-btn border-transparent bg-red px-3' : ''}`}>
                    <span className={`w-16 shrink-0 text-sm font-semibold tabular-nums ${isCurrent ? 'tracking-[0.1em] text-white uppercase' : 'text-white/45'}`}>{item.year}</span>
                    <span className={`font-bold ${isCurrent ? 'text-white' : 'text-white/90'}`}>{item.title}</span>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
        {block.image && (
          <figure className="relative sm:col-span-2 lg:col-span-1">
            <div className="relative aspect-4/5 overflow-hidden">
              <Image src={block.image.url} alt={block.image.alt} fill sizes="(min-width: 1024px) 17rem, 100vw" className="object-cover" />
              <PhotoCredit image={block.image} />
            </div>
            {current && <figcaption className="mt-3 text-sm text-white/60">{current.year}: {current.title}</figcaption>}
          </figure>
        )}
      </div>
    </Section>
  )
}
