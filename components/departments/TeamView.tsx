import type { Metadata } from 'next'
import Image from 'next/image'
import PhotoCredit from '@/components/ui/PhotoCredit'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CoachList from '@/components/groups/CoachList'
import FussballDeWidgets from '@/components/groups/FussballDeWidgets'
import GroupTile from '@/components/groups/GroupTile'
import Icon from '@/components/Icon/Icon'
import PersonCard from '@/components/people/PersonCard'
import RichText from '@/components/RichText/RichText'
import ActionLink, { ActionLinks } from '@/components/ui/ActionLink'
import { Eyebrow, Section, SectionHeading } from '@/components/ui/Section'
import { getDepartment, getGroup, getGroups, getSite } from '@/lib/cms'
import { sessionTime, weekdayLabel } from '@/lib/format'
import { shareMetadata } from '@/lib/seo'

export async function teamMetadata(abteilung: string, team: string): Promise<Metadata> {
  const [group, department, site] = await Promise.all([getGroup(abteilung, team), getDepartment(abteilung), getSite()])
  if (!group || !department) return {}
  return {
    // ohne Teamfoto das Bild der Abteilung
    ...shareMetadata({ siteName: site.legalName, image: group.image ?? department.image }),
    title: `${group.name} · ${department.name}`,
    description:
      group.teaser ?? `${department.name} im TuS Ahrbach: ${group.name}${group.team ? ` (${group.team})` : ''}. Trainingszeiten, Trainerteam und Kontakt.`,
    alternates: { canonical: `/${department.slug}/${group.slug}` },
  }
}

// Teamseite unter /<abteilung>/<team>: Steckbrief, Training, Trainerteam und Kontakt einer Mannschaft oder Gruppe.
// Aufgerufen von der Catch-all-Route app/[[...slug]], die Adresse ist dort schon gelesen.
export default async function TeamView({ abteilung, team }: { abteilung: string; team: string }) {
  const [group, department] = await Promise.all([getGroup(abteilung, team), getDepartment(abteilung)])
  if (!group || !department) notFound()
  const siblings = (await getGroups(department.slug)).filter((other) => other.section === group.section && other.slug !== group.slug)

  const partnership = department.partnerships?.find((entry) => entry.name === group.team)

  const facts = [
    group.team && {
      label: 'Spielgemeinschaft',
      value: group.team,
      // eigene Unterseite der SG, sonst die Übersicht auf der Abteilungsseite
      href: partnership && (partnership.href ?? `/${department.slug}#spielgemeinschaften`),
    },
    group.league && { label: 'Spielklasse', value: group.league },
    group.ageLabel && { label: 'Alter', value: group.ageLabel },
    group.squads && { label: 'Mannschaften', value: `${group.squads} Teams` },
    group.season && { label: 'Saison', value: group.season },
  ].filter((fact) => !!fact)

  return (
    <div data-bereich={department.slug}>
      <section className="relative flex flex-col overflow-hidden bg-navy">
        {/* Text in der Inhaltsbreite, Foto ab Desktop randlos in der rechten Hälfte */}
        <div className="order-last mx-auto w-full max-w-7xl lg:order-first">
          <div className="px-6 py-12 sm:py-16 lg:w-1/2 lg:px-8 lg:py-20 lg:pr-16">
            <Link
              href={`/${department.slug}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-white/70 transition-colors hover:text-white"
            >
              <Icon name="chevron_left" className="size-5" />
              {department.name}
            </Link>
            <p className="mt-8 text-xs font-semibold tracking-[0.25em] text-white/60 uppercase">
              {department.name} · {group.section}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-balance text-white uppercase sm:text-6xl">{group.name}</h1>
            {group.notice && <p className="mt-5 inline-block rounded-btn bg-red px-3 py-1.5 text-sm font-semibold text-white">{group.notice}</p>}
            {group.teaser && <p className="mt-5 max-w-xl text-base/7 text-white/75 sm:text-lg/8">{group.teaser}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-6 sm:grid-cols-3">
                {facts.map((fact) => (
                  // min-w-0 + truncate: zu lange Angaben enden mit „…“ statt in die Nachbarspalte zu laufen, voller Text als Tooltip
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-xs font-semibold tracking-[0.15em] text-white/50 uppercase">{fact.label}</dt>
                    <dd title={fact.value} className="mt-1 truncate font-semibold text-white">
                      {'href' in fact && fact.href ? (
                        <Link href={fact.href} className="underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
                          {fact.value}
                        </Link>
                      ) : (
                        fact.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
        <div className="relative aspect-[3/2] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2">
          {group.image ? (
            <>
              <Image
                src={group.image.url}
                alt={group.image.alt}
                fill
                preload
                loading="eager"
                sizes="(min-width: 1024px) 50vw, 100vw"
                style={{ objectPosition: group.image.focus }}
                className="object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-navy to-transparent to-30% lg:block" />
              <PhotoCredit image={group.image} className="right-2 bottom-2" />
            </>
          ) : (
            <div className="flex h-full items-center justify-center bg-linear-to-br from-navy-800 to-navy">
              <Icon name={department.icon} className="size-40 text-white/10" />
            </div>
          )}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-red" />
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div className="min-w-0 space-y-14">
            {group.description && (
              <div>
                <Eyebrow>Über das Team</Eyebrow>
                <RichText content={group.description} className="mt-4 text-lg/8" />
              </div>
            )}

            {/* bei jedem Fußballteam mit Liga; fehlende Widgets erscheinen ausgegraut */}
            {Boolean(group.fussballDe?.length || (group.department === 'fussball' && group.league)) && (
              <div>
                <SectionHeading eyebrow="Saison & Liga" title="Tabelle & Spielplan" />
                <FussballDeWidgets widgets={group.fussballDe ?? []} />
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-26 lg:self-start">
            <div className="rounded-tile border border-line bg-paper p-6">
              <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-red uppercase">
                <Icon name="schedule" className="size-4" />
                Training
              </h2>
              {group.sessions.length > 0 ? (
                <ul className="mt-4 divide-y divide-line">
                  {group.sessions.map((session) => (
                    <li key={`${session.day}-${session.start}-${session.location}`} className="py-3 first:pt-0 last:pb-0">
                      <p className="flex justify-between gap-4 font-bold text-navy">
                        {weekdayLabel(session.day)}
                        <span className="tabular-nums">{sessionTime(session)}</span>
                      </p>
                      {session.location && (
                        <p className="mt-1 flex items-start gap-1 text-sm text-slate-blue">
                          <Icon name="location_on" className="mt-0.5 size-4 shrink-0 text-navy/40" />
                          {session.location}
                        </p>
                      )}
                      {session.note && <p className="mt-1 text-sm text-slate-blue">{session.note}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm/6 text-slate-blue">Die Trainingszeiten werden saisonweise abgestimmt. Fragt einfach beim Trainerteam nach.</p>
              )}
            </div>

            <ActionLinks links={[{ label: 'Mitglied werden', href: '/mitglied-werden' }, ...(group.links ?? [])]} className="sm:flex-col" />
          </aside>
        </div>
      </Section>

      {/* Ansprechpartner unten, über die volle Breite */}
      <Section className="border-t border-line">
        <div>
          <SectionHeading eyebrow="Trainerteam" title={group.coaches.length > 0 ? 'Eure Ansprechpartner' : 'Trainer gesucht'} />
          {group.coaches.length > 0 ? (
            <CoachList coaches={group.coaches} />
          ) : (
            <div className="space-y-6">
              <p className="text-slate-blue">Für diese Gruppe suchen wir aktuell Verstärkung im Trainerteam. Interesse? {group.contact ? 'Meldet euch hier:' : 'Meldet euch beim Verein.'}</p>
              {group.contact && (
                <div className="max-w-md">
                  <PersonCard person={group.contact} />
                </div>
              )}
            </div>
          )}
        </div>
      </Section>

      {siblings.length > 0 && (
        <Section tone="muted">
          <SectionHeading
            eyebrow={`${department.name} · ${group.section}`}
            title="Weitere Teams"
            action={<ActionLink link={{ label: `Alle Teams ${department.name}`, href: `/${department.slug}` }} variant="text" />}
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {siblings.slice(0, 3).map((other) => (
              <li key={other.slug}>
                <GroupTile group={other} fallbackIcon={department.icon} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}
