// Datenmodell der Webseite. Es ist so aufgebaut, wie ein Headless-CMS (geplant: Payload, siehe README)
// die Inhalte später liefert: Sammlungen (Abteilungen, Gruppen, News, Termine, ...) und Seiten, deren
// Inhalt eine frei sortierbare Liste von Blöcken ist. Jeder Block hat einen blockType, über den
// components/blocks/RenderBlocks.tsx die passende Komponente wählt.

import type { IconName } from '@/components/Icon/Icon'

// ---------- Grundbausteine ----------

export type Media = {
  url: string
  alt: string
  width: number
  height: number
  // Bildausschnitt bei object-cover, z. B. 'center 30%'
  focus?: string
  // Bildnachweis, erscheint klein in der Bildecke („Foto: …“)
  credit?: string
}

export type LinkItem = {
  label: string
  href: string
  external?: boolean
}

// Einfacher Fließtext. Im Text sind **fett** und [Linktext](/ziel) erlaubt.
// Später ersetzt der Rich-Text-Editor des CMS dieses Format, gerendert wird dann über components/RichText.
export type RichTextNode =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'quote'; text: string; cite?: string }

export type RichText = RichTextNode[]

// ---------- Sammlungen ----------

export type DepartmentSlug = 'fussball' | 'handball' | 'tanzen-turnen'

export type Department = {
  slug: DepartmentSlug
  name: string
  icon: IconName
  tagline: string
  intro: RichText
  image: Media
  // Spielgemeinschaften und Kooperationen, in denen die Teams antreten
  partnerships?: Partnership[]
  // Personen-IDs der Abteilungsleitung (Sammlung people)
  leads: string[]
  // zusätzliche Blöcke unterhalb der Gruppenliste
  layout?: Block[]
}

// Spielgemeinschaft einer Abteilung. Ihre Teams werden über Group.team === name zugeordnet.
export type Partnership = {
  name: string
  // kurz: für wen, z. B. 'A- bis C-Jugend'
  description: string
  // ein, zwei Sätze zur Gemeinschaft
  text?: string
  // Partnervereine
  clubs?: string[]
  // eigene Unterseite, z. B. '/fussball/sg-ahrbach'
  href?: string
  // externer Link, z. B. Instagram
  link?: LinkItem
}

export type AudienceKey ='kinder' | 'jugend' | 'erwachsene'

export type Weekday = 'mo' | 'di' | 'mi' | 'do' | 'fr' | 'sa' | 'so'

export type Session = {
  day: Weekday
  start: string
  end?: string
  location?: string
  note?: string
}

export type Contact = {
  name: string
  role?: string
  phone?: string
  email?: string
  image?: Media
}

// Rollen im Trainerteam, Reihenfolge = Sortierung auf der Seite (siehe lib/format.ts)
export type CoachRole = 'trainer' | 'spielertrainer' | 'co-trainer' | 'torwarttrainer' | 'uebungsleitung' | 'betreuung' | 'kontakt'

export type Coach = {
  name: string
  role: CoachRole
  // abweichende Bezeichnung, z. B. 'Trainerin' oder 'Helferin'
  label?: string
  // Teilteam bei mehreren Mannschaften einer Altersklasse, z. B. 'D1'
  squad?: string
  phone?: string
  email?: string
  image?: Media
}

// Eine Mannschaft oder Trainingsgruppe
export type Group = {
  slug: string
  department: DepartmentSlug
  // Untergruppe innerhalb der Abteilung, z. B. 'Junioren' oder 'Kinder'
  section: string
  name: string
  audience: AudienceKey
  ageLabel?: string
  league?: string
  // Spielgemeinschaft, unter deren Namen das Team antritt
  team?: string
  // Anzahl Mannschaften dieser Altersklasse, z. B. 3 bei D1 bis D3
  squads?: number
  season?: string
  sessions: Session[]
  coaches: Coach[]
  // allgemeiner Kontakt, falls kein Trainer direkt erreichbar ist
  contact?: Contact
  // kurzer Anreißer für Kacheln
  teaser?: string
  // ausführliche Beschreibung auf der Teamseite
  description?: RichText
  image?: Media
  gallery?: Media[]
  links?: LinkItem[]
  // z. B. 'Trainerin gesucht' oder 'Neue Spieler willkommen'
  notice?: string
  // Widgets von fussball.de (Tabelle, Spielplan …), auf der Teamseite als Akkordeons
  fussballDe?: FussballDeWidget[]
}

// Ein Widget von fussball.de. Aus dem Einbettungscode übernehmen: data-id → id, data-type → type
// (z. B. 'table' für die Tabelle). title überschreibt die Überschrift, sonst passend zum Typ.
export type FussballDeWidget = {
  id: string
  type: string
  title?: string
}

export type PersonGroup = 'vorstand' | 'abteilungsleitung' | 'ehrenamt' | 'oeffentlichkeitsarbeit' | 'foto-video' | 'ahrbach-cup'

export type Person = {
  id: string
  name: string
  role: string
  group: PersonGroup
  email?: string
  phone?: string
  // eigenes Profil, z. B. Instagram einer Fotografin
  link?: LinkItem
  image?: Media
}

export type NewsCategory = 'verein' | 'fussball' | 'handball' | 'tanzen-turnen' | 'veranstaltung'

export type NewsPost = {
  slug: string
  title: string
  date: string
  category: NewsCategory
  excerpt: string
  image?: Media
  content: RichText
  links?: LinkItem[]
}

export type ClubEvent = {
  slug: string
  title: string
  // ISO-Datum (YYYY-MM-DD), bei mehrtägigen Terminen zusätzlich end
  start: string
  end?: string
  time?: string
  location: string
  description?: string
  category: NewsCategory
  link?: LinkItem
}

export type SponsorTier = 'premium' | 'partner'

export type Sponsor = {
  name: string
  tier: SponsorTier
  description?: string
  url?: string
  logo?: Media
  // Hintergrund der Logo-Kachel, z. B. für weiße Logos
  background?: string
  // ausführliches Porträt auf der Sponsorenseite (Block sponsorProfiles)
  profile?: SponsorProfile
}

// Porträt eines Partners aus drei Blickwinkeln: Verein, Unternehmen, Fans
export type SponsorProfile = {
  // Sprungmarke, z. B. 'sparkasse' für /sponsoren#sparkasse
  slug: string
  // Slogan des Partners
  claim: string
  // Eckdaten in einer Zeile, z. B. Adresse und Telefon
  facts: string
  forClub: string
  behind: string
  forFans: string
  // zum Aufklappen: „Mehr über …“
  more?: { title: string; text: string }[]
  // woher die Angaben stammen
  sources: string
}

// Ausgabe der Vereinszeitschrift anpfiff. Die Seiten liegen als Bilder vor (aus der PDF gerendert),
// damit sie überall schnell laden und sich auch am Handy durchblättern lassen.
export type Magazine = {
  slug: string
  title: string
  season: string
  pdf: { url: string; size: string }
  pageCount: number
  // Pfad der Seitenbilder, {n} wird durch die zweistellige Seitenzahl ersetzt
  pagePattern: string
  thumbPattern: string
  pageWidth: number
  pageHeight: number
  // Inhaltsverzeichnis: Klick öffnet den Viewer direkt auf der Seite
  contents?: { title: string; page: number; teaser?: string }[]
}

export type Page = {
  slug: string
  title: string
  description: string
  // Seite gehört zu einer Abteilung: alle Akzente erscheinen in deren Bereichsfarbe
  bereich?: DepartmentSlug
  layout: Block[]
}

export type NavItem = {
  label: string
  href: string
  description?: string
  // Icon im Mega-Menü, z. B. die Sportart einer Abteilung
  icon?: IconName
  children?: NavItem[]
  // Aufklappmenü als Mega-Menü über die volle Breite
  mega?: boolean
  // im Mega-Menü die neuesten News neben den Unterseiten zeigen
  featureNews?: boolean
  // im mobilen Menü kein aufklappbarer Überpunkt: die Unterpunkte stehen direkt in der Liste
  flatOnMobile?: boolean
}

export type SiteSettings = {
  name: string
  legalName: string
  claim: string
  hashtag: string
  description: string
  url: string
  address: { street: string; zip: string; city: string }
  email: string
  phone?: string
  venue: { name: string; street: string; city: string; mapsUrl: string }
  socials: { platform: 'instagram' | 'facebook'; label: string; href: string }[]
  navigation: NavItem[]
  cta: LinkItem
  footerLinks: { title: string; links: LinkItem[] }[]
  legalLinks: LinkItem[]
}

// ---------- Blöcke ----------
// Jeder Block entspricht später einem Payload-Block. Felder ohne Fragezeichen sind Pflichtfelder.

type BlockBase = { id: string }

export type HeroBlock = BlockBase & {
  blockType: 'hero'
  // home: großes Bild über die volle Breite, page: kompakter Seitenkopf
  variant: 'home' | 'page'
  eyebrow?: string
  title: string
  text?: string
  image?: Media
  // nur bei home: weitere Bilder, die nach image im Hintergrund überblenden (Text bleibt stehen)
  slides?: Media[]
  facts?: string[]
  actions?: LinkItem[]
}

export type RichTextBlock = BlockBase & {
  blockType: 'richText'
  eyebrow?: string
  title?: string
  content: RichText
  // Hintergrund der Sektion
  tone?: 'white' | 'muted'
}

export type ImageTextBlock = BlockBase & {
  blockType: 'imageText'
  eyebrow?: string
  title: string
  content: RichText
  image: Media
  imagePosition?: 'left' | 'right'
  actions?: LinkItem[]
  tone?: 'white' | 'muted'
}

export type StatsBlock = BlockBase & {
  blockType: 'stats'
  items: { value: string; label: string }[]
}

export type DepartmentsBlock = BlockBase & {
  blockType: 'departments'
  eyebrow?: string
  title: string
  text?: string
}

export type NewsListBlock = BlockBase & {
  blockType: 'newsList'
  eyebrow?: string
  title: string
  // ohne limit alle Beiträge
  limit?: number
  showAllLink?: boolean
  // Suchfeld über der Liste, filtert die Beiträge beim Tippen
  searchable?: boolean
}

export type EventListBlock = BlockBase & {
  blockType: 'eventList'
  eyebrow?: string
  title: string
  limit?: number
  showAllLink?: boolean
  // zusätzlich vergangene Termine als Rückblick zeigen
  showPast?: boolean
}

export type CallToActionBlock = BlockBase & {
  blockType: 'callToAction'
  eyebrow?: string
  title: string
  text?: string
  facts?: string[]
  actions: LinkItem[]
  tone?: 'red' | 'navy'
  image?: Media
  // große Zahl oder kurzes Wort als Hintergrundmotiv, z. B. '40' für das Cup-Jubiläum
  highlight?: string
  // Band in der Bereichsfarbe einer Abteilung (mit tone 'red'), z. B. Magenta fürs Tanzfestival
  bereich?: DepartmentSlug
}

export type CardsBlock = BlockBase & {
  blockType: 'cards'
  eyebrow?: string
  title?: string
  text?: string
  columns?: 2 | 3 | 4
  // note: kurze Zusatzinfo am Fuß der Kachel, z. B. „Eintritt frei“
  // people: Personen-IDs als Ansprechpartner am Fuß der Kachel, verlinkt auf ihre Personenkarte auf derselben Seite
  items: { title: string; text: string; icon?: IconName; href?: string; image?: Media; meta?: string; note?: string; people?: string[] }[]
  tone?: 'white' | 'muted'
}

// Teamkacheln wie auf den Abteilungsseiten, z. B. die Mannschaften einer Spielgemeinschaft.
// groups: Slugs der Mannschaften in dieser Reihenfolge; die Daten kommen aus der Sammlung „Mannschaften & Gruppen“.
export type GroupTilesBlock = BlockBase & {
  blockType: 'groupTiles'
  eyebrow?: string
  title: string
  text?: string
  groups: string[]
  tone?: 'white' | 'muted'
}

// Kacheln mit Social-Media-Konten („Folge uns“), z. B. die Instagram-Kanäle einer Abteilung.
// handle ohne @; der Link wird daraus gebaut.
export type SocialLinksBlock = BlockBase & {
  blockType: 'socialLinks'
  eyebrow?: string
  title: string
  text?: string
  items: { platform: 'instagram'; handle: string; name: string; description: string }[]
  tone?: 'white' | 'muted'
}

export type PeopleBlock = BlockBase & {
  blockType: 'people'
  eyebrow?: string
  title: string
  text?: string
  tone?: 'white' | 'muted'
} & (
    // entweder eine ganze Gruppe oder ausgewählte Personen-IDs in dieser Reihenfolge
    { group: PersonGroup; people?: never } | { people: string[]; group?: never }
  )

export type FeeTableBlock = BlockBase & {
  blockType: 'feeTable'
  eyebrow?: string
  title: string
  text?: string
  rows: { label: string; description?: string; monthly: string; halfYearly: string }[]
  note?: string
}

export type DownloadsBlock = BlockBase & {
  blockType: 'downloads'
  eyebrow?: string
  title: string
  items: { label: string; description?: string; href: string; fileType: string }[]
}

// Ausführliche Porträts aller Partner mit profile, mit Sprungleiste
export type SponsorProfilesBlock = BlockBase & {
  blockType: 'sponsorProfiles'
  eyebrow?: string
  title: string
  text?: string
}

export type SponsorsBlock = BlockBase & {
  blockType: 'sponsors'
  eyebrow?: string
  title: string
  text?: string
  // compact: Logo-/Namensleiste, z. B. auf der Startseite
  variant: 'full' | 'compact'
}

export type TimelineBlock = BlockBase & {
  blockType: 'timeline'
  eyebrow?: string
  title: string
  text?: string
  items: {
    year: string
    title: string
    text: string
    // kleine Zeile über dem Titel, z. B. genaues Datum und Ort
    meta?: string
    quote?: { text: string; cite?: string }
    image?: Media
    // kurze Schlagworte unter dem Text, z. B. Teilnehmer oder Länder
    tags?: string[]
  }[]
}

// Jahresliste als Plakat: je Eintrag nur Jahr und Stichwort, z. B. die Show-Themen einer Tanzgruppe.
// Für ausführliche Geschichte mit Text und Bild gibt es den Block timeline.
export type YearListBlock = BlockBase & {
  blockType: 'yearList'
  eyebrow?: string
  title: string
  text?: string
  items: { year: string; title: string }[]
  // Foto zum letzten Eintrag (meist „Jetzt“), steht neben der Liste
  image?: Media
}

// Siegerlisten mit Reitern je Jahr, z. B. für die Geschichte des Ahrbach-Cups
export type WinnersBlock = BlockBase & {
  blockType: 'winners'
  eyebrow?: string
  title: string
  text?: string
  editions: {
    year: string
    label: string
    competitions: { name: string; places: string[] }[]
  }[]
  // Namensteile eigener Teams, die farbig hervorgehoben werden
  highlight?: string[]
  note?: string
}

// Bilderstrecke zum seitlichen Durchwischen, jedes Bild mit kurzer Bildunterschrift
export type GalleryBlock = BlockBase & {
  blockType: 'gallery'
  eyebrow?: string
  title: string
  text?: string
  items: { image: Media; meta?: string; title?: string; text?: string }[]
  tone?: 'white' | 'muted'
}

// Einfaches Balkendiagramm, z. B. Mannschaften pro Turnier
export type BarChartBlock = BlockBase & {
  blockType: 'barChart'
  eyebrow?: string
  title: string
  text?: string
  items: { label: string; value: number }[]
  // Einheit für die Beschriftung, z. B. 'Mannschaften'
  unit: string
  tone?: 'white' | 'muted'
}

// Besuche hin und her (z. B. Freundschaft mit den Eindse Boys), gefiltert nach Jahrzehnt
export type VisitsBlock = BlockBase & {
  blockType: 'visits'
  eyebrow?: string
  title: string
  text?: string
  // Beschriftung der beiden Orte, z. B. 'in Eind' und 'in Ruppach-Goldhausen'
  awayLabel: string
  homeLabel: string
  items: { year: number; month?: string; away: boolean; label?: string }[]
}

export type FaqBlock = BlockBase & {
  blockType: 'faq'
  eyebrow?: string
  title: string
  items: { question: string; answer: string }[]
}

export type FlipbookBlock = BlockBase & {
  blockType: 'flipbook'
  eyebrow?: string
  title?: string
  text?: string
  // slug der Ausgabe aus der Sammlung magazines
  magazine: string
}

export type ContactBlock = BlockBase & {
  blockType: 'contact'
  eyebrow?: string
  title: string
  text?: string
  // Personen-IDs, die als direkte Ansprechpartner erscheinen
  people: string[]
}

export type Block =
  | HeroBlock
  | RichTextBlock
  | ImageTextBlock
  | StatsBlock
  | DepartmentsBlock
  | NewsListBlock
  | EventListBlock
  | CallToActionBlock
  | CardsBlock
  | GroupTilesBlock
  | SocialLinksBlock
  | PeopleBlock
  | FeeTableBlock
  | DownloadsBlock
  | SponsorsBlock
  | SponsorProfilesBlock
  | TimelineBlock
  | FaqBlock
  | ContactBlock
  | FlipbookBlock
  | WinnersBlock
  | GalleryBlock
  | YearListBlock
  | BarChartBlock
  | VisitsBlock

export type BlockType = Block['blockType']
