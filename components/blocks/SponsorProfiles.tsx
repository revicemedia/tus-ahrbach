import Image from 'next/image'
import Icon from '@/components/Icon/Icon'
import ActionLink from '@/components/ui/ActionLink'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getSponsors } from '@/lib/cms'
import type { Sponsor, SponsorProfile, SponsorProfilesBlock } from '@/lib/cms/types'

type Profiled = Sponsor & { profile: SponsorProfile }

// Ausführliche Porträts einiger Partner: oben eine Sprungleiste, darunter je Partner
// Kopf (Logo, Slogan, Eckdaten, Webseite) und drei Blickwinkel. Längeres steckt in „Mehr über …“.
export default async function SponsorProfiles({ block }: { block: SponsorProfilesBlock }) {
  const sponsors = (await getSponsors()).filter((sponsor): sponsor is Profiled => !!sponsor.profile)
  if (sponsors.length === 0) return null

  return (
    <Section tone="muted" id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />

      <nav aria-label="Vorgestellte Partner" className="-mt-2 mb-10">
        <ul className="flex flex-wrap gap-2">
          {sponsors.map((sponsor) => (
            <li key={sponsor.profile.slug}>
              <a
                href={`#${sponsor.profile.slug}`}
                className="block rounded-btn border border-navy px-4 py-2 text-sm font-bold text-navy transition-colors hover:bg-navy hover:text-white"
              >
                {sponsor.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-8">
        {sponsors.map((sponsor) => (
          <Profile key={sponsor.profile.slug} sponsor={sponsor} />
        ))}
      </div>
    </Section>
  )
}

const angles = [
  { key: 'forClub', label: 'Für den TuS', icon: 'favorite' },
  { key: 'behind', label: 'Wer dahintersteht', icon: 'groups' },
  { key: 'forFans', label: 'Für dich als Fan', icon: 'person' },
] as const

function Profile({ sponsor }: { sponsor: Profiled }) {
  const { profile } = sponsor
  return (
    <article id={profile.slug} className="scroll-mt-28 overflow-hidden rounded-tile border border-line bg-white">
      <div className="grid lg:grid-cols-[20rem_1fr]">
        {/* Kopf: Logo, Name, Slogan, Eckdaten und Webseite */}
        <header className="flex flex-col border-b border-line p-6 lg:border-r lg:border-b-0 lg:p-8">
          {sponsor.logo && (
            <div className="flex h-28 items-center justify-center rounded-inner border border-line p-5" style={{ background: sponsor.background }}>
              <Image src={sponsor.logo.url} alt="" width={sponsor.logo.width} height={sponsor.logo.height} className="max-h-full w-auto max-w-full object-contain" />
            </div>
          )}
          <h3 className="mt-6 text-2xl font-extrabold tracking-tight text-navy">{sponsor.name}</h3>
          <p className="mt-1 text-base font-semibold text-red">{profile.claim}</p>
          <p className="mt-3 text-sm/6 text-slate-blue">{profile.facts}</p>
          {sponsor.url && (
            <div className="mt-auto pt-6">
              <ActionLink link={{ label: 'Zur Webseite', href: sponsor.url, external: true }} variant="secondary" />
            </div>
          )}
        </header>

        <div className="p-6 lg:p-8">
          {/* Drei Blickwinkel: Verein, Unternehmen, Fans */}
          <dl className="grid gap-6 md:grid-cols-3">
            {angles.map((angle) => (
              <div key={angle.key}>
                <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.15em] text-red uppercase">
                  <Icon name={angle.icon} className="size-4" />
                  {angle.label}
                </dt>
                <dd className="mt-2 text-sm/6 text-navy">{profile[angle.key]}</dd>
              </div>
            ))}
          </dl>

          {profile.more && (
            <details className="group mt-6 border-t border-line pt-4">
              <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-bold text-navy transition-colors hover:text-red [&::-webkit-details-marker]:hidden">
                Mehr über {sponsor.name}
                <Icon name="keyboard_arrow_down" className="size-5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {profile.more.map((part) => (
                  <div key={part.title}>
                    <h4 className="text-sm font-extrabold text-navy">{part.title}</h4>
                    <p className="mt-1 text-sm/6 text-slate-blue">{part.text}</p>
                  </div>
                ))}
              </div>
            </details>
          )}

          <p className="mt-6 text-xs text-slate-blue/80">Quellen: {profile.sources}</p>
        </div>
      </div>
    </article>
  )
}
