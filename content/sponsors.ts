import type { Media, Sponsor } from '@/lib/cms/types'
import { media } from './media'

// Sammlung "Sponsoren", übernommen von der neuen Partnerseite (Stand 29.11.2026).
// Logos liegen als SVG in public/images/partner, Breite und Höhe aus der viewBox.
const logo = (file: string, alt: string, width: number, height: number): Media => ({ url: `/images/partner/${file}.svg`, alt, width, height })

export const sponsors: Sponsor[] = [
  {
    name: 'Sparkasse Westerwald-Sieg',
    tier: 'premium',
    url: 'https://www.sk-westerwald-sieg.de',
    // weißes Logo auf Sparkassen-Rot: so steht der Hauptpartner auch auf der Startseite
    logo: media.sparkasse,
    background: '#e00',
    profile: {
      slug: 'sparkasse',
      claim: 'Gewinnen ist einfach.',
      facts: 'Finanzpartner in der Region · Direkt-Service 02661 620-0',
      forClub:
        'Unser Hauptpartner, seit Jahren an unserer Seite: im anpfiff genauso wie bei konkreten Projekten. Zuletzt half die Sparkasse kräftig mit, als unsere Garde neue Kostüme bekam.',
      behind:
        'Der Finanzpartner vor Ort, vom Girokonto bis zur Baufinanzierung. Die Sparkasse fördert Vereine, Schulen, Bildungs- und Kultureinrichtungen in ihrem Geschäftsgebiet.',
      forFans:
        'Sportabzeichen lohnen sich doppelt: Für jedes bestandene Abzeichen, das Schulen und Vereine melden, spendet die Sparkasse 10 Euro. Zuletzt kamen so 49.940 Euro zusammen.',
      more: [
        {
          title: 'Wer dahintersteht',
          text: 'An der Spitze steht Dr. Andreas Reingen mit seinen Vorstandskollegen Andreas Görg und Michael Bug, Sitz ist Bad Marienberg. Um Anfragen von Vereinen kümmern sich Peter Mohr und Darina Fleichler. Wichtig: Der Antrag sollte mindestens 14 Tage vor der Aktion eingehen.',
        },
        {
          title: 'Mehr als Geld',
          text: 'Die Sparkasse ist Hauptsponsor des Firmenlaufs in Bad Marienberg, und bei der Spendenwanderung „Limbacher Runden“ kamen zuletzt 7.698 Euro für einen guten Zweck zusammen.',
        },
      ],
      sources: 'sk-westerwald-sieg.de: „Spenden und Sponsoring“, „Wir für die Region“, Impressum (abgerufen am 29.11.2026)',
    },
  },
  {
    name: 'evm Energieversorgung Mittelrhein',
    tier: 'partner',
    url: 'https://www.evm.de',
    logo: logo('evm', 'evm', 833, 342),
    profile: {
      slug: 'evm',
      claim: 'Dein zuverlässiger Energieversorger aus der Region.',
      facts: 'Sitz in Koblenz · Kundenzentren u. a. in Montabaur und Westerburg',
      forClub: 'Die evm ist im anpfiff gleich mit mehreren Motiven dabei, vom „Heimspiel“ bis „Unser Herz“, und trägt so die Arbeit in unseren Abteilungen mit, Saison für Saison.',
      behind:
        'Nach eigenen Angaben der größte kommunale Energieversorger in Rheinland-Pfalz: rund 1.000 Mitarbeitende und rund 225.000 Stromkunden, dazu Erdgas, Wärme, Wasser und Solar.',
      forFans: 'Solar, Wärmepumpe oder einfach Energie sparen? Im Kundenzentrum Montabaur gibt es Beratung ganz in der Nähe.',
      more: [
        {
          title: 'Energie aus der Region, für die Region',
          text: 'Die evm gehört der Region: Den Aufsichtsrat führt Koblenz’ Oberbürgermeister David Langner. Von jedem eingenommenen Euro fließen nach eigenen Angaben rund 21 Cent über Steuern, Löhne und Gehälter zurück in die Region.',
        },
        {
          title: 'Ehrensache',
          text: 'Mit der „evm-Ehrensache“ gehen jedes Jahr rund 90.000 Euro an 44 Verbandsgemeinden und Städte, die selbst entscheiden, wer profitiert. Bei „evm mit Herz“ stoßen Mitarbeitende Projekte in ihrer Heimat an, bisher 126.',
        },
      ],
      sources: 'evm.de: „Über evm“, „Vorstand und Gremien“, „evm für die Region“ (abgerufen am 29.11.2026)',
    },
  },
  { name: 'Absolute Teamsport Montabaur', tier: 'partner', url: 'https://www.absoluteteamsport-montabaur.de/', logo: logo('absolute-teamsport', 'Absolute Teamsport Montabaur', 996, 306) },
  { name: 'Bilajac Tiefbau & Pflaster', tier: 'partner', url: 'https://www.bilajac-tiefbau.de', logo: logo('bilajac', 'Bilajac Tiefbau & Pflaster', 938, 471) },
  {
    name: 'Deutsche Vermögensberatung Juri Massing',
    tier: 'partner',
    url: 'https://www.dvag.de/juri.massing/index.html',
    logo: logo('deutsche-vermoegensberatung', 'Deutsche Vermögensberatung Juri Massing', 500, 220),
  },
  { name: 'GBi Kommunale Infrastruktur', tier: 'partner', url: 'https://www.gbi-info.de', logo: logo('gbi', 'GBi Kommunale Infrastruktur', 800, 582) },
  {
    name: 'Hotel Schlemmer & Victor’s Restaurant',
    tier: 'partner',
    url: 'https://www.hotel-schlemmer.de',
    logo: logo('hotel-schlemmer-victors', 'Hotel Schlemmer & Victor’s Restaurant', 1417, 340),
  },
  { name: 'ILC', tier: 'partner', url: 'https://www.ilc-solutions.de', logo: logo('ilc', 'ILC', 1065, 305) },
  { name: 'Jächel Kälte Klimatechnik', tier: 'partner', url: 'https://www.jaechel-kkt.de', logo: logo('jaechel', 'Jächel Kälte Klimatechnik', 662, 235) },
  {
    name: 'Jürgen Schmidt Bedachungen',
    tier: 'partner',
    url: 'https://www.js-bedachungen.de',
    logo: logo('juergen-schmidt-bedachungen', 'Jürgen Schmidt Bedachungen', 693, 575),
    profile: {
      slug: 'js-bedachungen',
      claim: 'Wir bleiben für Sie oben.',
      facts: 'Meisterbetrieb · An der Schüttenwiese 9, 56412 Boden · Telefon 02602 1065762',
      forClub: 'Ein Partner direkt aus der Nachbarschaft: Jürgen Schmidt Bedachungen unterstützt Vereine und soziale Projekte vor Ort, und der TuS Ahrbach steht ausdrücklich mit auf der Liste.',
      behind: 'Steil- und Flachdach, Schiefer, Spenglerarbeiten und Asbestsanierung, dazu Dachfenster, Gauben und Dachrinnen. Neubau oder Altbau, alles aus einer Hand.',
      forFans: 'Sturm hat Ziegel gelockert oder die Dachrinne läuft über? Dann sitzt die Hilfe gleich nebenan in Boden.',
      more: [
        {
          title: 'Ein Familienbetrieb aus Boden',
          text: 'Jürgen Schmidt gründete den Betrieb 2008, es folgten Neubau (2014) und Erweiterung (2018). Heute führt er die GmbH & Co. KG mit neun Mitarbeitern, an seiner Seite Prokurist Timo Schmidt.',
        },
        {
          title: 'Ein Herz für die Nachbarschaft',
          text: 'Unterstützt werden unter anderem der ASV Deutsche Eiche Boden, der TuS Niederahr, der SV Horressen, der SV Hillscheid und der TuS Ahrbach, dazu das Deutsche Rote Kreuz und der Leukämie e.V.',
        },
      ],
      sources: 'js-bedachungen.de: Startseite, „Über uns“, „Soziales Engagement“, Impressum (abgerufen am 29.11.2026)',
    },
  },
  { name: 'Klumpp Architekten', tier: 'partner', url: 'https://www.klumpp-architektur.com/', logo: logo('klumpp-architekten', 'Klumpp Architekten', 1960, 520) },
  { name: 'Müller Heizung Sanitär', tier: 'partner', url: 'https://www.mueller-shk.com', logo: logo('mueller-heizung-sanitaer', 'Müller Heizung Sanitär', 1065, 395) },
  { name: 'Radio-Elektro Linden', tier: 'partner', url: 'https://elektrolinden.de/', logo: logo('radio-elektro-linden', 'Radio-Elektro Linden', 1356, 310) },
  {
    name: 'Restaurant in der Freimühle',
    tier: 'partner',
    url: 'https://www.restaurant-freimuehle.de',
    logo: logo('restaurant-freimuehle', 'Restaurant in der Freimühle', 1020, 560),
    profile: {
      slug: 'freimuehle',
      claim: 'zeitlos. gute. küche.',
      facts: 'Freimühle 1, 56412 Girod · Telefon 06485 1830719',
      forClub: 'Die Freimühle liegt in Girod, mitten in unserer Spielgemeinschaft. Wer nach dem Spiel noch zusammensitzen will, hat hier einen Partner gleich um die Ecke.',
      behind: '1848 als Neumühle errichtet, seit 1956 Gastronomie und bis heute in Familienbesitz, inzwischen in fünfter Generation. Auf den Tisch kommt Westerwälder Heimatküche mit frischen Saisongerichten.',
      forFans: 'Saisonabschluss oder Mannschaftsfeier: Restaurant, Scheune und Blauer Saal bieten Platz für je bis zu 90 Gäste. Geöffnet Dienstag bis Samstag ab 15 Uhr.',
      more: [
        {
          title: 'Die Gastgeber',
          text: 'Ulla Hommrich und Frank Schlemmer führen die Freimühle gemeinsam. In der Küche steht Musa Ölmez, laut Team-Seite „die personifizierte Leidenschaft für Kochen UND Fußball“. Bessere Voraussetzungen für einen Vereinspartner gibt es kaum.',
        },
        {
          title: 'Was auf den Tisch kommt',
          text: 'Eine Karte, die schon in den Rubriken Spaß macht: „Grünzeug“, „Hüftgold“, „Veggie & Pasta“. Im Sommer sitzt man im Sommergarten, und Busse sind ausdrücklich willkommen, falls die ganze Mannschaft anreist.',
        },
      ],
      sources: 'restaurant-freimuehle.de: Startseite, „Über uns“, „Team“ (abgerufen am 29.11.2026)',
    },
  },
  { name: 'Schreibwaren Wetzlar', tier: 'partner', url: 'https://www.schreibwaren-wetzlar.de', logo: logo('schreibwaren-wetzlar', 'Schreibwaren Wetzlar', 1173, 420) },
  {
    name: 'Stendebach Stahlkonstruktionen',
    tier: 'partner',
    url: 'https://www.stendebach.net',
    logo: logo('stendebach-stahlkonstruktionen', 'Stendebach Stahlkonstruktionen', 2066, 490),
  },
  { name: 'VGM-net', tier: 'partner', url: 'https://www.vgm-net.de', logo: logo('vgm-net', 'VGM-net', 1550, 410) },
  {
    name: 'Wetzlar Dach- und Bautechnik',
    tier: 'partner',
    url: 'https://www.wetzlar-dach.de',
    logo: logo('wetzlar-dach-und-bautechnik', 'Wetzlar Dach- und Bautechnik', 836, 345),
  },
]
