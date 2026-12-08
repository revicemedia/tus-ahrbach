import Icon from '@/components/Icon/Icon'
import InstagramIcon from '@/components/Icon/InstagramIcon'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { SocialLinksBlock } from '@/lib/cms/types'

// „Folge uns“: je Konto eine Kachel mit Name, kurzer Beschreibung und Handle, ganz anklickbar.
export default function SocialLinks({ block }: { block: SocialLinksBlock }) {
  return (
    <Section tone={block.tone} id={block.id} className="border-t border-line">
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {block.items.map((item) => (
          <li key={item.handle}>
            <a
              href={`https://www.instagram.com/${item.handle}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-tile border border-line bg-white p-5 transition-colors hover:border-navy hover:bg-navy hover:text-white"
            >
              <span className="flex items-center justify-between text-red transition-colors group-hover:text-white">
                <InstagramIcon className="size-6" />
                <Icon name="open_in_new" className="size-5 opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="mt-5 text-base font-extrabold text-navy transition-colors group-hover:text-white">{item.name}</span>
              <span className="mt-1 text-sm/6 text-slate-blue transition-colors group-hover:text-white/75">{item.description}</span>
              <span className="mt-auto pt-4 text-sm font-semibold break-all text-red transition-colors group-hover:text-white">@{item.handle}</span>
              <span className="sr-only"> (Instagram, öffnet in neuem Tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
