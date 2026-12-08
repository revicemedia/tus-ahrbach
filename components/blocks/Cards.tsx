import Image from 'next/image'
import PhotoCredit from '@/components/ui/PhotoCredit'
import Link from 'next/link'
import Icon from '@/components/Icon/Icon'
import { personAnchor } from '@/components/people/PersonCard'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getPeople } from '@/lib/cms'
import type { CardsBlock } from '@/lib/cms/types'

const columnClasses = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }

// Kacheln mit Icon, Titel und Text, optional verlinkt (z. B. Unterseiten, Schritte, Jahresplan)
export default async function Cards({ block }: { block: CardsBlock }) {
  // Ansprechpartner aller Kacheln auf einmal laden, Namen kommen aus der Sammlung Personen
  const contacts = await getPeople([...new Set(block.items.flatMap((item) => item.people ?? []))])
  return (
    <Section tone={block.tone} id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <ul className={`grid gap-6 ${columnClasses[block.columns ?? 3]}`}>
        {block.items.map((item) => {
          const content = (
            <>
              {/* optionales Foto randlos oben in der Kachel, z. B. Mannschaftsfoto */}
              {item.image && (
                <div className="relative -mx-6 -mt-6 mb-6 aspect-[3/2] overflow-hidden bg-navy">
                  <Image
                    src={item.image.url}
                    alt={item.image.alt}
                    fill
                    sizes={`(min-width: 1024px) ${Math.round(100 / (block.columns ?? 3))}vw, (min-width: 640px) 50vw, 100vw`}
                    style={{ objectPosition: item.image.focus }}
                    className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <PhotoCredit image={item.image} />
                </div>
              )}
              <div className="flex items-start justify-between gap-4">
                {item.icon && (
                  <span className="flex size-12 items-center justify-center rounded-inner bg-navy text-white transition-colors group-hover:bg-red">
                    <Icon name={item.icon} className="size-6" />
                  </span>
                )}
                {item.meta && <span className="text-xs font-semibold tracking-[0.2em] text-red uppercase">{item.meta}</span>}
              </div>
              <h3 className="mt-6 flex items-center gap-2 text-lg font-extrabold tracking-tight text-navy uppercase group-hover:text-red">
                {item.title}
                {item.href && <Icon name="arrow_forward" className="size-5 transition-transform group-hover:translate-x-1" />}
              </h3>
              <p className="mt-2 text-sm/6 text-slate-blue">{item.text}</p>
              {item.note && (
                <div className="mt-auto pt-6">
                  <p className="border-t border-line pt-4 text-sm font-bold text-navy">{item.note}</p>
                </div>
              )}
              {/* Ansprechpartner als Sprunglinks zu ihrer Personenkarte. Nur in Kacheln ohne eigenen Link, sonst wären Links verschachtelt. */}
              {item.people && !item.href && (
                <div className="mt-auto pt-6">
                  <p className="border-t border-line pt-4 text-xs font-semibold tracking-[0.15em] text-slate-blue uppercase">Ansprechpartner</p>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
                    {item.people.flatMap((id) => contacts.find((person) => person.id === id) ?? []).map((person) => (
                      <li key={person.id}>
                        <a href={`#${personAnchor(person.id)}`} className="text-navy underline decoration-navy/25 underline-offset-4 transition-colors hover:text-red hover:decoration-red">
                          {person.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )
          const classes = 'group flex h-full flex-col overflow-hidden rounded-tile border border-line bg-white p-6 transition-colors'
          return (
            <li key={item.title}>
              {item.href ? (
                item.href.startsWith('/') && !item.href.endsWith('.pdf') ? (
                  <Link href={item.href} className={`${classes} hover:border-navy`}>
                    {content}
                  </Link>
                ) : (
                  <a href={item.href} className={`${classes} hover:border-navy`}>
                    {content}
                  </a>
                )
              ) : (
                <div className={classes}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
