import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CallToAction from '@/components/blocks/CallToAction'
import Hero from '@/components/blocks/Hero'
import RenderBlocks from '@/components/blocks/RenderBlocks'
import GroupTile from '@/components/groups/GroupTile'
import Icon from '@/components/Icon/Icon'
import PersonCard from '@/components/people/PersonCard'
import RichText from '@/components/RichText/RichText'
import { Eyebrow, Section } from '@/components/ui/Section'
import { getDepartment, getGroups, getPeople, getSite } from '@/lib/cms'
import type { Group, Partnership } from '@/lib/cms/types'
import { shareMetadata } from '@/lib/seo'

export async function departmentMetadata(abteilung: string): Promise<Metadata> {
  const [department, site] = await Promise.all([getDepartment(abteilung), getSite()])
  if (!department) return {}
  return {
    ...shareMetadata({ siteName: site.legalName, image: department.image }),
    title: department.name,
    description: `${department.name} im TuS Ahrbach: ${department.tagline} Alle Teams und Ansprechpartner.`,
    alternates: { canonical: `/${department.slug}` },
  }
}

// Abteilungsseite unter /<abteilung>: wird automatisch aus Abteilung und ihren Gruppen erzeugt.
// Aufgerufen von der Catch-all-Route app/[[...slug]], die Adresse ist dort schon gelesen.
export default async function DepartmentView({ abteilung }: { abteilung: string }) {
  const department = await getDepartment(abteilung)
  if (!department) notFound()
  const [groups, leads] = await Promise.all([getGroups(department.slug), getPeople(department.leads)])

  // Gruppen in der Reihenfolge ihres ersten Auftretens nach Bereich bündeln
  const sections = groups.reduce<{ title: string; groups: Group[] }[]>((list, group) => {
    const section = list.find((entry) => entry.title === group.section)
    if (section) section.groups.push(group)
    else list.push({ title: group.section, groups: [group] })
    return list
  }, [])

  // Spielgemeinschaften mit den Teams, die unter ihrem Namen spielen
  const partnerships = (department.partnerships ?? []).map((partnership) => ({
    partnership,
    teams: groups.filter((group) => group.team === partnership.name),
  }))

  const leadList = (
    <>
      <h2 className="text-xs font-semibold tracking-[0.2em] text-red uppercase">Abteilungsleitung</h2>
      <ul className="mt-4 space-y-3">
        {leads.map((person) => (
          <li key={person.id}>
            <PersonCard person={person} compact />
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <div data-bereich={department.slug}>
      <Hero
        priority
        block={{
          id: 'hero',
          blockType: 'hero',
          variant: 'page',
          eyebrow: `Abteilung · ${groups.length} Teams & Gruppen`,
          title: department.name,
          text: department.tagline,
          image: department.image,
        }}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16">
          <div>
            <Eyebrow>Über die Abteilung</Eyebrow>
            <RichText content={department.intro} className="mt-4 text-lg/8" />
          </div>
          {/* Desktop: neben dem Text. Mobil stünde sie zwischen Text und Teams und ginge unter, dort folgt sie unter den Mannschaften. */}
          <aside className="hidden lg:block">{leadList}</aside>
        </div>
      </Section>

      {/* Sprungmarken zu den Bereichen */}
      <nav aria-label="Bereiche" className="sticky top-18 z-30 border-b border-line bg-white/95 backdrop-blur">
        <ul className="mx-auto flex max-w-7xl gap-x-4 overflow-x-auto px-6 sm:gap-x-6 lg:px-8">
          {sections.map((section) => (
            <li key={section.title} className="shrink-0">
              <a href={`#${sectionId(section.title)}`} className="block py-3 text-sm font-semibold whitespace-nowrap text-navy uppercase transition-colors hover:text-red">
                {section.title}
                <span className="ml-1.5 text-slate-blue">{section.groups.length}</span>
              </a>
            </li>
          ))}
          {partnerships.length > 0 && (
            <li className="shrink-0">
              <a href="#spielgemeinschaften" className="block py-3 text-sm font-semibold whitespace-nowrap text-navy uppercase transition-colors hover:text-red">
                Spielgemeinschaften
                <span className="ml-1.5 text-slate-blue">{partnerships.length}</span>
              </a>
            </li>
          )}
        </ul>
      </nav>

      <div className="bg-paper">
        {sections.map((section) => (
          <section key={section.title} id={sectionId(section.title)} className="scroll-mt-32">
            <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
              <h2 className="text-3xl font-extrabold tracking-tight uppercase">{section.title}</h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {section.groups.map((group) => (
                  <li key={group.slug}>
                    <GroupTile group={group} fallbackIcon={department.icon} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {leads.length > 0 && (
        <aside className="border-t border-line lg:hidden">
          <div className="mx-auto max-w-7xl px-6 py-14">{leadList}</div>
        </aside>
      )}

      {partnerships.length > 0 && (
        <section id="spielgemeinschaften" className="scroll-mt-32 border-t border-line">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
            <Eyebrow>Gemeinsam stark</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight uppercase">Spielgemeinschaften</h2>
            <p className="mt-4 max-w-2xl text-base/7 text-slate-blue">
              Damit jede Altersklasse eine Mannschaft hat, spielen viele Teams gemeinsam mit befreundeten Vereinen unter einem eigenen Namen.
            </p>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {partnerships.map(({ partnership, teams }) => (
                <li key={partnership.name}>
                  <PartnershipCard partnership={partnership} teams={teams} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {department.layout && <RenderBlocks blocks={department.layout} />}

      <CallToAction
        block={{
          id: 'probetraining',
          blockType: 'callToAction',
          tone: 'red',
          title: 'Einfach mal mitmachen',
          text: 'Ein Probetraining ist in jeder Gruppe möglich. Trainingszeiten und Kontakt stehen auf der Seite des Teams.',
          actions: [
            { label: 'Mitglied werden', href: '/mitglied-werden' },
            { label: 'Alle Abteilungen', href: '/#abteilungen' },
          ],
        }}
      />

      <div className="border-t border-line">
        <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
          <Link href="/#abteilungen" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-red">
            <Icon name="chevron_left" className="size-5" />
            Alle Abteilungen
          </Link>
        </div>
      </div>
    </div>
  )
}

function sectionId(title: string) {
  return title
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z0-9]+/g, '-')
}

function PartnershipCard({ partnership, teams }: { partnership: Partnership; teams: Group[] }) {
  return (
    <article className="flex h-full flex-col rounded-tile border border-line bg-white p-6">
      <p className="text-xs font-semibold tracking-[0.15em] text-red uppercase">{partnership.description}</p>
      <h3 className="mt-2 text-xl font-extrabold tracking-tight text-navy">{partnership.name}</h3>
      {partnership.text && <p className="mt-3 text-sm/6 text-slate-blue">{partnership.text}</p>}
      {partnership.clubs && (
        <p className="mt-3 text-sm/6 text-slate-blue">
          <span className="font-semibold text-navy">Mit:</span> {partnership.clubs.join(', ')}
        </p>
      )}
      {teams.length > 0 && (
        <ul aria-label={`Teams der ${partnership.name}`} className="mt-5 flex flex-wrap gap-2">
          {teams.map((team) => (
            <li key={team.slug}>
              <Link
                href={`/${team.department}/${team.slug}`}
                className="block rounded-btn border border-navy/20 px-2.5 py-1 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
              >
                {team.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {(partnership.href || partnership.link) && (
        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6 text-sm font-semibold">
          {partnership.href && (
            <Link href={partnership.href} className="group inline-flex items-center gap-1 text-red hover:text-navy">
              Mehr zur {partnership.name}
              <Icon name="arrow_forward" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
          {partnership.link && (
            <a href={partnership.link.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-slate-blue hover:text-navy">
              {partnership.link.label}
              <Icon name="open_in_new" className="size-4" />
            </a>
          )}
        </div>
      )}
    </article>
  )
}
