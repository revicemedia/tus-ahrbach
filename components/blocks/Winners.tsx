'use client'

import { useId, useState } from 'react'
import Icon from '@/components/Icon/Icon'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { WinnersBlock } from '@/lib/cms/types'

// Siegerlisten mit einem Reiter je Jahr. Eigene Teams (block.highlight) erscheinen in der Akzentfarbe.
export default function Winners({ block }: { block: WinnersBlock }) {
  const [active, setActive] = useState(0)
  const id = useId()
  const edition = block.editions[active]
  const isOwn = (team: string) => block.highlight?.some((part) => team.includes(part)) ?? false

  return (
    <Section tone="muted" id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />

      <div role="tablist" aria-label="Jahrgang" className="flex flex-wrap gap-2">
        {block.editions.map((entry, index) => (
          <button
            key={entry.year}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel`}
            onClick={() => setActive(index)}
            className="rounded-btn border border-navy px-4 py-2 text-sm font-bold text-navy tabular-nums transition-colors hover:bg-navy hover:text-white aria-selected:bg-navy aria-selected:text-white"
          >
            {entry.year}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="mt-8">
        <p className="text-sm font-semibold tracking-[0.15em] text-slate-blue uppercase">{edition.label}</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {edition.competitions.map((competition) => (
            <li key={competition.name} className="rounded-tile border border-line bg-white p-5">
              <h3 className="text-sm font-extrabold tracking-[0.1em] text-navy uppercase">{competition.name}</h3>
              <ol className="mt-3 space-y-1.5">
                {competition.places.map((team, index) => (
                  <li key={team + index} className="grid grid-cols-[1.5rem_1fr] items-baseline gap-2 text-sm/6">
                    <span className="font-bold text-slate-blue tabular-nums">
                      {index === 0 ? (
                        <>
                          <Icon name="trophy" className="size-4 translate-y-0.5 text-red" />
                          <span className="sr-only">1.</span>
                        </>
                      ) : (
                        `${index + 1}.`
                      )}
                    </span>
                    <span className={`${isOwn(team) ? 'font-bold text-red' : index === 0 ? 'font-bold text-navy' : 'text-navy'}`}>{team}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
        {block.note && <p className="mt-6 text-sm text-slate-blue">{block.note}</p>}
      </div>
    </Section>
  )
}
