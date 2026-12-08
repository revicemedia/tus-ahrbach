// Weiterleitungen von Adressen der bisherigen WordPress-Seite, damit alte Links,
// Lesezeichen und Suchergebnisse nach dem Umzug weiter funktionieren.

const sportPages: Record<string, string> = {
  '1-mannschaft': 'fussball/herren-1',
  '2-mannschaft': 'fussball/herren-2',
  // die frühere Dritte spielt seit 2026/27 als 2. Mannschaft
  '3-mannschaft': 'fussball/herren-2',
  '2994': 'fussball',
  foerderverein: 'fussball',
  'msg-ahrbach-montabaur': 'fussball',
  'a-junioren-fussball': 'fussball/a1-junioren',
  'b-junioren-fussball': 'fussball/b-junioren',
  'c1-junioren-fussball': 'fussball/c-junioren',
  'c2-junioren-fussball': 'fussball/c-junioren',
  'fussball-d1-jugend': 'fussball/d-junioren',
  'e-junioren-fussball': 'fussball/e-junioren',
  'f-junioren-fussball': 'fussball/f-junioren',
  bambinis: 'fussball/bambini',
  'damen-fussball': 'fussball/frauen',
  'damen-2-mannschaft': 'fussball',
  'c1-maedchen': 'fussball/b-juniorinnen',
  'c2-maedchen': 'fussball/c-juniorinnen',
  'd-maedchen': 'fussball/d-juniorinnen',
  'e-maedchen': 'fussball/e-juniorinnen',
  'fussball-alte-herren': 'fussball/alte-herren',
  'alte-herren': 'fussball/alte-herren',
  fussballcampus: 'fussball',
  'handball-senioren-i': 'handball/handball-herren-1',
  'handball-senioren-ii': 'handball/die-ehemaligen',
  'handball-damen': 'handball/handball-frauen',
  'b-maedchen-handball': 'handball/handball-wb-jugend',
  'c-junioren-handball': 'handball/handball-mb-jugend',
  'handball-maennliche-c-junioren': 'handball/handball-mc-jugend',
  'e-junioren-handball': 'handball/handball-me-jugend',
  wakeupper: 'tanzen-turnen/wakeupper',
  'beat-dancer': 'tanzen-turnen/beat-dancers',
  'kindershowtanz-2': 'tanzen-turnen/kindershowtanz',
  kinderturnen: 'tanzen-turnen/kinderturnen-4',
  gymnastik: 'tanzen-turnen/gymnastik',
  'tanz-turnen': 'tanzen-turnen',
}

const pages: Record<string, string> = {
  '/4046-2': '/handball',
  '/vorstand': '/verein/vorstand',
  '/geschichte': '/verein/geschichte',
  '/anpfiff': '/verein/anpfiff',
  '/ehrungen': '/verein',
  '/eindse-boys': '/verein',
  '/interessantes': '/verein',
  '/fotogalerie': '/verein',
  '/verein/jubilaeum-100-jahre': '/verein/geschichte',
  '/sponsoring': '/sponsoren',
  '/news': '/aktuelles',
  '/events': '/termine',
  '/join-now': '/mitglied-werden',
  '/facilities': '/#abteilungen',
  '/informationen': '/aktuelles',
}

export const legacyRedirects = [
  ...Object.entries(sportPages).map(([slug, department]) => ({
    source: `/sport/${slug}`,
    destination: `/${department}`,
    permanent: true,
  })),
  ...Object.entries(pages).map(([source, destination]) => ({ source, destination, permanent: true })),
  // Die Abteilungen lagen früher unter /sport bzw. /abteilungen, heute direkt unter /<abteilung>.
  // Stehen nach den WordPress-Adressen oben, damit die Vorrang haben.
  { source: '/:prefix(sport|abteilungen)', destination: '/#abteilungen', permanent: true },
  { source: '/:prefix(sport|abteilungen)/:path+', destination: '/:path+', permanent: true },
  // Gedruckte Adressen (Roll-ups) enden auf .html, unsere nicht: Endung abschneiden, z. B. /termine.html → /termine
  { source: '/:path(.+)\\.html', destination: '/:path', permanent: true },
]
