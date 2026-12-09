import Image from 'next/image'
import PhotoCredit from '@/components/ui/PhotoCredit'
import Link from 'next/link'
import Icon from '@/components/Icon/Icon'
import Reveal from '@/components/ui/Reveal'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getDepartments, getGroups } from '@/lib/cms'
import type { DepartmentsBlock } from '@/lib/cms/types'

// Große Bildkacheln für jede Abteilung, Inhalte kommen aus der Sammlung "Abteilungen"
export default async function Departments({ block }: { block: DepartmentsBlock }) {
  const [departments, groups] = await Promise.all([getDepartments(), getGroups()])

  return (
    <Section id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      {/* Desktop: die drei Kacheln einer Reihe kommen deutlich nacheinander */}
      <Reveal stagger={250}>
        <ul className="grid gap-6 md:grid-cols-3">
          {departments.map((department) => {
            const count = groups.filter((group) => group.department === department.slug).length
            return (
              <li key={department.slug} data-bereich={department.slug} data-reveal="">
                <Link href={`/${department.slug}`} className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-tile bg-navy p-6 sm:aspect-[3/4]">
                  <Image
                    src={department.image.url}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    style={{ objectPosition: department.image.focus }}
                    className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/60 to-navy/0" />
                  {/* Hover: zweiter Verlauf blendet ein und zieht das Blau bis nach oben (Verläufe selbst lassen sich nicht animieren) */}
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/85 to-navy/65 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
                  {/* rechts oben, bündig mit der Oberkante des Icons und mit gleichem Randabstand (p-6) */}
                  <PhotoCredit image={department.image} className="top-6 right-6" />
                  <span className="mb-auto flex size-12 items-center justify-center rounded-inner bg-red text-white">
                    <Icon name={department.icon} className="size-7" />
                  </span>
                  {/* gleiche Abstände zwischen den drei Zeilen: Titel ohne Zeilenabstand, darüber und darunter je mt-3 */}
                  <p className="text-xs font-semibold tracking-[0.25em] text-white/70 uppercase">{count} Teams & Gruppen</p>
                  <h3 className="mt-3 text-3xl/none font-extrabold tracking-tight text-white uppercase">{department.name}</h3>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white">
                    Mehr erfahren
                    <Icon name="arrow_forward" className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Reveal>
    </Section>
  )
}
