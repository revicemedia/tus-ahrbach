import GroupTile from '@/components/groups/GroupTile'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getDepartments, getGroups } from '@/lib/cms'
import type { Group, GroupTilesBlock } from '@/lib/cms/types'

// Teamkacheln wie auf den Abteilungsseiten, für ausgewählte Mannschaften (z. B. die Teams einer Spielgemeinschaft).
// So stehen überall dieselben Daten: Liga, Trainer und Foto kommen aus der Sammlung „Mannschaften & Gruppen“.
export default async function GroupTiles({ block }: { block: GroupTilesBlock }) {
  const [groups, departments] = await Promise.all([getGroups(), getDepartments()])
  const tiles = block.groups.map((slug) => groups.find((group) => group.slug === slug)).filter((group): group is Group => !!group)
  if (tiles.length === 0) return null

  // Spalten nach Anzahl, damit keine einzelne Kachel allein in der letzten Reihe steht (2 und 4 Teams: zweispaltig)
  const columns = tiles.length % 2 === 0 && tiles.length <= 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'

  return (
    <Section tone={block.tone} id={block.id}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <ul className={`grid gap-6 ${columns}`}>
        {tiles.map((group) => (
          <li key={group.slug}>
            <GroupTile group={group} fallbackIcon={departments.find((department) => department.slug === group.department)?.icon ?? 'groups'} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
