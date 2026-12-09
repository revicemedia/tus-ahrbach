import type { SiteSettings } from '@/lib/cms/types'

// Globale Einstellungen (im CMS ein "Global"): Stammdaten, Navigation, Footer
export const site: SiteSettings = {
  name: 'TuS Ahrbach',
  legalName: 'TuS Ahrbach 1921 e.V.',
  claim: 'Der lebendige Sportverein im Westerwald',
  hashtag: '#miteinander',
  description:
    'Fußball, Handball, Tanzen und Turnen in Ruppach-Goldhausen: Der TuS Ahrbach 1921 e.V. ist der Familiensportverein im Westerwald. Mannschaften, Termine und Mitgliedschaft.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tus-ahrbach.de',
  address: { street: 'Schäfergasse 3', zip: '56412', city: 'Ruppach-Goldhausen' },
  email: 'vorsitz@tus-ahrbach.de',
  phone: '02602 80644',
  venue: {
    name: 'Sportanlage „Glück Auf“ mit Sportlerheim',
    street: 'Ruppach-Goldhausen',
    city: '56412 Ruppach-Goldhausen',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sportplatz+Ruppach-Goldhausen',
  },
  socials: [
    { platform: 'instagram', label: '@tus.ahrbach', href: 'https://www.instagram.com/tus.ahrbach/' },
    { platform: 'facebook', label: 'TuS Ahrbach', href: 'https://www.facebook.com/tusahrbach.de/' },
  ],
  navigation: [
    {
      label: 'Abteilungen',
      href: '/#abteilungen',
      mega: true,
      // mobil ohne Überpunkt: Fußball, Handball, Tanzen & Turnen stehen dort direkt in der Liste
      flatOnMobile: true,
      children: [
        { label: 'Fußball', href: '/fussball', icon: 'soccer_player', description: 'Bambini bis Alte Herren, Frauen und Mädchen' },
        { label: 'Handball', href: '/handball', icon: 'sports_handball', description: 'Minis, Jugend, Frauen und Herren' },
        { label: 'Tanzen & Turnen', href: '/tanzen-turnen', icon: 'sports_gymnastics', description: 'Kinderturnen, Showtanz, Gymnastik' },
      ],
    },
    {
      label: 'Verein',
      href: '/verein',
      mega: true,
      featureNews: true,
      children: [
        { label: 'Über uns', href: '/verein', description: 'Der TuS Ahrbach auf einen Blick' },
        { label: 'Aktuelles', href: '/aktuelles', description: 'Neuigkeiten aus allen Abteilungen' },
        { label: 'Vorstand', href: '/verein/vorstand', description: 'Ansprechpartner im Verein' },
        { label: 'Geschichte', href: '/verein/geschichte', description: 'Seit 1921 in Ruppach und Goldhausen' },
        { label: 'Ahrbach-Cup', href: '/verein/ahrbach-cup', description: 'Unser Hallenturnier im Januar' },
        { label: 'Tanzfestival', href: '/tanzfestival', description: 'Show- und Gardetanz auf großer Bühne' },
        { label: 'Freundschaft', href: '/verein/freundschaft', description: 'Seit 1982 mit den Eindse Boys' },
        { label: 'Anpfiff', href: '/verein/anpfiff', description: 'Unsere Vereinszeitschrift' },
        { label: 'Sponsoren', href: '/sponsoren', description: 'Danke an unsere Partner' },
      ],
    },
    { label: 'Termine', href: '/termine' },
    { label: 'Kontakt', href: '/kontakt' },
  ],
  cta: { label: 'Mitglied werden', href: '/mitglied-werden' },
  footerLinks: [
    {
      title: 'Abteilungen',
      links: [
        { label: 'Fußball', href: '/fussball' },
        { label: 'Handball', href: '/handball' },
        { label: 'Tanzen & Turnen', href: '/tanzen-turnen' },
        { label: 'SG Ahrbach', href: '/fussball/sg-ahrbach' },
        { label: 'JSG Wäller United', href: '/fussball/jsg-waeller-united' },
      ],
    },
    {
      title: 'Verein',
      links: [
        { label: 'Über uns', href: '/verein' },
        { label: 'Vorstand', href: '/verein/vorstand' },
        { label: 'Ahrbach-Cup', href: '/verein/ahrbach-cup' },
        { label: 'Tanzfestival', href: '/tanzfestival' },
        { label: 'Freundschaft Eind', href: '/verein/freundschaft' },
        { label: 'Mitglied werden', href: '/mitglied-werden' },
        { label: 'Sponsoren', href: '/sponsoren' },
        { label: 'Aktuelles', href: '/aktuelles' },
        { label: 'Termine', href: '/termine' },
      ],
    },
    {
      title: 'Weiteres',
      links: [
        { label: 'Förderverein SG Ahrbach', href: 'https://www.xn--frderverein-sga-8sb.de/', external: true },
        { label: 'Brinkenlauf', href: 'https://www.brinkenlauf.de', external: true },
      ],
    },
  ],
  legalLinks: [
    { label: 'Impressum', href: '/impressum' },
    { label: 'Datenschutz', href: '/datenschutz' },
  ],
}
