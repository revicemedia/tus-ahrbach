import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import RenderBlocks from '@/components/blocks/RenderBlocks'
import DepartmentView, { departmentMetadata } from '@/components/departments/DepartmentView'
import TeamView, { teamMetadata } from '@/components/departments/TeamView'
import { getDepartments, getGroups, getPage, getPageSlugs, getSite } from '@/lib/cms'
import PageSkeleton from '@/components/ui/PageSkeleton'
import { firstImage, shareMetadata } from '@/lib/seo'

// Alle Seiten ohne eigenen Ordner, inklusive Startseite (slug ''):
// - /<abteilung> und /<abteilung>/<team> aus den Sammlungen "Abteilungen" und "Gruppen"
// - alle übrigen Adressen aus der Sammlung "Seiten"
// Abteilungen liegen bewusst hier und nicht in einem eigenen app/[abteilung]: Next erlaubt neben
// diesem Catch-all keine zweite dynamische Route auf derselben Ebene.
// Spezielle Routen wie /aktuelles/[slug] liegen in eigenen Ordnern und haben Vorrang.

type Route =
  | { kind: 'department'; abteilung: string }
  | { kind: 'team'; abteilung: string; team: string }
  | { kind: 'page'; slug: string }

async function resolve(segments: string[] = []): Promise<Route> {
  const [first, second] = segments
  if (first && segments.length <= 2) {
    const departments = await getDepartments()
    if (departments.some((department) => department.slug === first)) {
      // Eigene Seiten unter einer Abteilung, z. B. /fussball/sg-ahrbach, haben Vorrang vor Teams
      if (second && (await getPage(segments.join('/')))) return { kind: 'page', slug: segments.join('/') }
      return second ? { kind: 'team', abteilung: first, team: second } : { kind: 'department', abteilung: first }
    }
  }
  return { kind: 'page', slug: segments.join('/') }
}

export async function generateStaticParams() {
  const [slugs, departments, groups] = await Promise.all([getPageSlugs(), getDepartments(), getGroups()])
  return [
    ...slugs.map((slug) => ({ slug: slug ? slug.split('/') : [] })),
    ...departments.map((department) => ({ slug: [department.slug] })),
    ...groups.map((group) => ({ slug: [group.department, group.slug] })),
  ]
}

export async function generateMetadata({ params }: PageProps<'/[[...slug]]'>): Promise<Metadata> {
  const route = await resolve((await params).slug)
  if (route.kind === 'department') return departmentMetadata(route.abteilung)
  if (route.kind === 'team') return teamMetadata(route.abteilung, route.team)
  const [page, site] = await Promise.all([getPage(route.slug), getSite()])
  if (!page) return {}
  return {
    ...shareMetadata({ siteName: site.legalName, image: firstImage(page.layout) }),
    // Startseite nutzt den Standardtitel aus dem Layout
    title: page.slug ? page.title : undefined,
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
  }
}

// Die Adresse (params) wird erst hinter Suspense gelesen, damit die Navigation sofort startet
export default function Page({ params }: PageProps<'/[[...slug]]'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent params={params} />
    </Suspense>
  )
}

async function PageContent({ params }: Pick<PageProps<'/[[...slug]]'>, 'params'>) {
  const route = await resolve((await params).slug)
  if (route.kind === 'department') return <DepartmentView abteilung={route.abteilung} />
  if (route.kind === 'team') return <TeamView abteilung={route.abteilung} team={route.team} />

  const page = await getPage(route.slug)
  if (!page) notFound()
  if (page.bereich) {
    return (
      <div data-bereich={page.bereich}>
        <RenderBlocks blocks={page.layout} />
      </div>
    )
  }
  return <RenderBlocks blocks={page.layout} />
}
