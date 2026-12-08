import type { CSSProperties } from 'react'
import Image from 'next/image'
import PhotoCredit from '@/components/ui/PhotoCredit'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { TimelineBlock } from '@/lib/cms/types'
import TimelineReveal from './TimelineReveal'

// Zeitleiste, links bündig: am Desktop Jahr | Linie mit Marker | Text, mobil Linie links und Jahr über dem Text.
// Beim Scrollen blenden die Meilensteine ein und die Linie füllt sich rot (TimelineReveal).
// Optional pro Eintrag: Datumszeile, Zitat, Bild und Schlagworte (z. B. für die Cup-Geschichte).
export default function Timeline({ block }: { block: TimelineBlock }) {
  // Breitere Jahresspalte, sobald ein Eintrag mehr als eine Jahreszahl hat, z. B. „2018/19“.
  // Die Linie in TimelineReveal richtet sich über --year-col an derselben Breite aus.
  const yearColumn = block.items.some((item) => item.year.length > 4) ? '7.5rem' : '5rem'
  return (
    <Section>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <div style={{ '--year-col': yearColumn } as CSSProperties}>
        <TimelineReveal>
          {block.items.map((item) => (
            <li
              key={item.year + item.title}
              className="relative grid grid-cols-[0.75rem_1fr] gap-x-5 pb-10 duration-700 ease-out last:pb-0 group-data-animate/timeline:transition sm:grid-cols-[var(--year-col)_0.75rem_1fr] sm:gap-x-6 group-data-ready/timeline:not-data-visible:translate-y-6 group-data-ready/timeline:not-data-visible:opacity-0"
            >
              <span aria-hidden="true" className="relative col-start-1 row-start-1 mt-2 size-3 bg-red sm:col-start-2" />
              <p className="col-start-2 row-start-1 text-2xl/7 font-extrabold text-red tabular-nums sm:col-start-1">{item.year}</p>
              <div className="col-start-2 mt-1 max-w-3xl sm:col-start-3 sm:row-start-1 sm:mt-0">
                {item.meta && <p className="mb-1 text-xs font-semibold tracking-[0.15em] text-slate-blue uppercase">{item.meta}</p>}
                <h3 className="text-lg/7 font-extrabold tracking-tight text-navy">{item.title}</h3>
                <p className="mt-1 text-base/7 text-slate-blue">{item.text}</p>
                {item.quote && (
                  <figure className="mt-4 border-l-2 border-red pl-4">
                    <blockquote className="text-base/7 font-semibold text-navy italic">„{item.quote.text}“</blockquote>
                    {item.quote.cite && <figcaption className="mt-1 text-sm text-slate-blue">{item.quote.cite}</figcaption>}
                  </figure>
                )}
                {item.tags && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag} className="rounded-btn border border-line px-2.5 py-1 text-xs font-medium text-navy">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                {item.image && (
                  <div className="relative mt-5 max-w-xl">
                    <Image
                      src={item.image.url}
                      alt={item.image.alt}
                      width={item.image.width}
                      height={item.image.height}
                      sizes="(min-width: 768px) 36rem, 100vw"
                      className="w-full object-cover"
                    />
                    <PhotoCredit image={item.image} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </TimelineReveal>
      </div>
    </Section>
  )
}
