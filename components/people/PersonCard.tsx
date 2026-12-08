import Image from 'next/image'
import Icon from '@/components/Icon/Icon'
import InstagramIcon from '@/components/Icon/InstagramIcon'
import type { Contact, Person } from '@/lib/cms/types'
import { telHref } from '@/lib/format'

// Visitenkarte für Vorstand, Abteilungsleitung oder Trainer. Ohne Foto erscheinen die Initialen.
// anchor: Karte ist Sprungziel #person-<id> und wird hervorgehoben, wenn sie angesprungen wird (z. B. aus den Arbeitsgruppen)
export default function PersonCard({ person, compact = false, anchor = false }: { person: Person | Contact; compact?: boolean; anchor?: boolean }) {
  const image = 'image' in person ? person.image : undefined
  // eigenes Profil gibt es nur bei Personen, nicht bei einfachen Kontakten
  const link = 'link' in person ? person.link : undefined
  const initials = person.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')

  return (
    <div
      id={anchor && 'id' in person ? personAnchor(person.id) : undefined}
      className={`flex h-full scroll-mt-28 gap-4 rounded-tile border border-line bg-white transition-colors duration-500 target:border-red target:bg-red/5 target:ring-2 target:ring-red ${compact ? 'items-center p-4' : 'p-5'}`}
    >
      {/* Immer Hochformat 3:4, mit und ohne Foto gleich groß */}
      <div className={`relative aspect-[3/4] shrink-0 overflow-hidden rounded-inner bg-navy ${compact ? 'w-12' : 'w-20 self-start'}`}>
        {image ? (
          <Image src={image.url} alt="" fill sizes={compact ? '48px' : '80px'} style={{ objectPosition: image.focus }} className="object-cover" />
        ) : (
          <span aria-hidden="true" className={`flex h-full items-center justify-center font-extrabold text-white ${compact ? 'text-base' : 'text-xl'}`}>
            {initials}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-extrabold text-navy">{person.name}</p>
        {person.role && <p className="text-sm text-slate-blue">{person.role}</p>}
        {(person.email || person.phone || link) && (
          <ul className={`space-y-1 text-sm ${compact ? 'mt-1' : 'mt-1.5'}`}>
            {person.email && (
              <li>
                <a href={`mailto:${person.email}`} className="flex items-center gap-1.5 font-semibold [overflow-wrap:anywhere] text-red transition-colors hover:text-navy">
                  <Icon name="mail" className="size-4 shrink-0" />
                  {person.email}
                </a>
              </li>
            )}
            {person.phone && (
              <li>
                <a href={telHref(person.phone)} className="flex items-center gap-1.5 font-semibold text-red tabular-nums transition-colors hover:text-navy">
                  <Icon name="call" className="size-4 shrink-0" />
                  {person.phone}
                </a>
              </li>
            )}
            {link && (
              <li>
                <a href={link.href} target="_blank" rel="noopener" className="flex items-center gap-1.5 font-semibold [overflow-wrap:anywhere] text-red transition-colors hover:text-navy">
                  {link.href.includes('instagram.com') ? <InstagramIcon className="size-4 shrink-0" /> : <Icon name="open_in_new" className="size-4 shrink-0" />}
                  {link.label}
                </a>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  )
}

// Sprungmarke einer Personenkarte, z. B. für Links aus den Arbeitsgruppen
export function personAnchor(id: string) {
  return `person-${id}`
}
