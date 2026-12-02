import type { Media, Person } from '@/lib/cms/types'

// Porträts von der alten Vorstandsseite (Juni 2021)
const portrait = (id: string, name: string): Media => ({
  url: `/images/people/${id}-2021.jpg`,
  alt: name,
  width: 450,
  height: 600,
  focus: 'center 25%',
})

// Sammlung "Personen". Auf der Webseite stehen nur Vereinsadressen (@tus-ahrbach.de),
// keine privaten Anschriften.
export const people: Person[] = [
  // Geschäftsführender Vorstand
  { id: 'rudolf-bauch', name: 'Rudolf Bauch', role: '1. Vorsitzender', group: 'vorstand', email: 'vorsitz@tus-ahrbach.de', phone: '02602 80644', image: portrait('rudolf-bauch', 'Rudolf Bauch') },
  { id: 'volker-wetzlar', name: 'Volker Wetzlar', role: 'Stellv. Vorsitzender', group: 'vorstand', email: 'volker.wetzlar@tus-ahrbach.de', image: portrait('volker-wetzlar', 'Volker Wetzlar') },
  { id: 'raimund-schaefer', name: 'Raimund Schäfer', role: 'Geschäftsführer', group: 'vorstand', email: 'geschaeftsf@tus-ahrbach.de', image: portrait('raimund-schaefer', 'Raimund Schäfer') },
  { id: 'wolfgang-schmitt', name: 'Wolfgang Schmitt', role: 'Schatzmeister', group: 'vorstand', email: 'finanz@tus-ahrbach.de', image: portrait('wolfgang-schmitt', 'Wolfgang Schmitt') },
  { id: 'christof-schmidt', name: 'Christof Schmidt', role: 'Stellv. Schatzmeister, Mitgliederverwaltung', group: 'vorstand', email: 'mitglieder@tus-ahrbach.de' },

  // Erweiterter Vorstand: Abteilungsleitungen
  { id: 'peter-olbrich', name: 'Peter Olbrich', role: 'Seniorenfußball', group: 'abteilungsleitung', email: 'peter.olbrich@tus-ahrbach.de', image: portrait('peter-olbrich', 'Peter Olbrich') },
  { id: 'carlos-bauch', name: 'Carlos Bauch', role: 'Jugendfußball', group: 'abteilungsleitung', email: 'jugendleiter@tus-ahrbach.de' },
  { id: 'meike-roeser', name: 'Meike Röser', role: 'Frauenfußball', group: 'abteilungsleitung' },
  { id: 'olaf-stamm', name: 'Olaf Stamm', role: 'Alte Herren', group: 'abteilungsleitung', email: 'alteherren@tus-ahrbach.de', image: portrait('olaf-stamm', 'Olaf Stamm') },
  { id: 'oliver-kollig', name: 'Oliver Kollig', role: 'Handball', group: 'abteilungsleitung', email: 'handball@tus-ahrbach.de', image: portrait('oliver-kollig', 'Oliver Kollig') },
  { id: 'julija-ismajli', name: 'Julija Ismajli', role: 'Tanzen & Turnen', group: 'abteilungsleitung', email: 'julija.ismajli@tus-ahrbach.de', image: portrait('julija-ismajli', 'Julija Ismajli') },

  // Weitere Ämter
  { id: 'joerg-simon', name: 'Jörg Simon', role: 'Ehrenamtsbeauftragter', group: 'ehrenamt', email: 'ehrenamt@tus-ahrbach.de' },
  { id: 'redaktion-anpfiff', name: 'Raimund Schäfer', role: 'Redaktion anpfiff', group: 'ehrenamt', email: 'anpfiff@tus-ahrbach.de', image: portrait('raimund-schaefer', 'Raimund Schäfer') },
  { id: 'markus-bauch', name: 'Markus Bauch', role: 'Gestaltung anpfiff & Videos', group: 'ehrenamt', link: { label: '@mb_markusbauch', href: 'https://www.instagram.com/mb_markusbauch/', external: true } },
  // Öffentlichkeitsarbeit
  { id: 'nico-stamm', name: 'Nico Stamm', role: 'Öffentlichkeitsarbeit', group: 'oeffentlichkeitsarbeit', email: 'medien@tus-ahrbach.de' },
  { id: 'fabian-hanso', name: 'Fabian Hanso', role: 'Social Media & Webseite', group: 'oeffentlichkeitsarbeit', email: 'medien@tus-ahrbach.de' },
  // Foto & Video
  { id: 'christin-trupp', name: 'Christin Trupp', role: 'Fotografie', group: 'foto-video', link: { label: '@christin_trupp_photography', href: 'https://www.instagram.com/christin_trupp_photography/', external: true } },
  { id: 'fabian-hanso-foto', name: 'Fabian Hanso', role: 'Foto- & Videografie', group: 'foto-video', link: { label: '@fabian_hanso', href: 'https://www.instagram.com/fabian_hanso/', external: true } },
  { id: 'lennard-nink', name: 'Lennard Nink', role: 'Fotografie (JSG)', group: 'foto-video', link: { label: '@photos_lennard', href: 'https://www.instagram.com/photos_lennard/', external: true } },
  { id: 'jonas-kraemer', name: 'Jonas Krämer', role: 'Fotografie (JSG)', group: 'foto-video', link: { label: '@j.k_photography09', href: 'https://www.instagram.com/j.k_photography09/', external: true } },

  // Turnierleitung Ahrbach-Cup (Nummern laut anpfiff 2026/27 und Turnierplakat)
  { id: 'cup-rudolf-bauch', name: 'Rudolf Bauch', role: 'Turnierleitung Ahrbach-Cup', group: 'ahrbach-cup', email: 'ahrbach-cup@tus-ahrbach.de', phone: '0160 5502383', image: portrait('rudolf-bauch', 'Rudolf Bauch') },
  { id: 'cup-raimund-schaefer', name: 'Raimund Schäfer', role: 'Turnierleitung Ahrbach-Cup', group: 'ahrbach-cup', email: 'ahrbach-cup@tus-ahrbach.de', phone: '0173 7251086', image: portrait('raimund-schaefer', 'Raimund Schäfer') },
  { id: 'cup-carlos-bauch', name: 'Carlos Bauch', role: 'Turnierleitung Ahrbach-Cup', group: 'ahrbach-cup', email: 'ahrbach-cup@tus-ahrbach.de', phone: '0152 07805913' },
]
