import type { Department } from '@/lib/cms/types'
import { media } from './media'

// Sammlung "Abteilungen"
export const departments: Department[] = [
  {
    slug: 'fussball',
    name: 'Fußball',
    icon: 'soccer_player',
    tagline: 'Von den Bambini bis zu den Alten Herren, mit Frauen- und Mädchenfußball seit 1976.',
    image: media.fussballFinale,
    intro: [
      {
        type: 'paragraph',
        text: 'Fußball ist seit der Gründung 1921 das Herz des TuS Ahrbach. Heute spielen bei uns **alle Altersklassen**: von den Bambini über die Jugend bis zu den Herren, den Frauen und den Alten Herren.',
      },
      {
        type: 'paragraph',
        text: 'Unsere Jugend reicht bis in die **Rheinlandliga**, in der die A1 gegen die stärksten Nachwuchsteams der Region antritt. Und die Frauen schreiben seit 1976 Geschichte: 1989 standen sie im Endspiel um die Deutsche Meisterschaft, später spielten sie sogar in der Bundesliga.',
      },
      {
        type: 'paragraph',
        text: 'Zu Hause sind wir auf der Sportanlage „Glück Auf“ in Ruppach-Goldhausen, dazu kommen der Kunstrasen in Heiligenroth und die Plätze unserer Partner. Im Winter laden wir zum **Ahrbach-Cup** in die Kreissporthallen Montabaur ein, und seit 1982 verbindet uns eine Freundschaft mit den Eindse Boys aus den Niederlanden.',
      },
      {
        type: 'paragraph',
        text: 'Damit jedes Kind in seiner Altersklasse spielen kann, bündeln wir die Kräfte mit unseren Nachbarvereinen in [Spielgemeinschaften](#spielgemeinschaften), von der SG Ahrbach bei den Herren bis zur JSG Wäller United in der A- bis C-Jugend.',
      },
      {
        type: 'paragraph',
        text: 'Neue Spielerinnen und Spieler sind jederzeit willkommen, ein Probetraining geht immer. Melde dich einfach bei der Abteilungsleitung oder direkt beim Trainerteam deiner Mannschaft.',
      },
    ],
    // Texte von der neuen Seite (Stand Saison 2026/27). Teams hängen über Group.team am Namen.
    partnerships: [
      {
        name: 'SG Ahrbach',
        description: 'Herrenfußball',
        text: 'Drei Vereine, ein Trikot: In der SG Ahrbach spielen der TuS Ahrbach, der SV Heiligenroth und der TuS Girod gemeinsam Herrenfußball.',
        clubs: ['SV Heiligenroth', 'TuS Girod'],
        href: '/fussball/sg-ahrbach',
        link: { label: 'Instagram @sgahrbach', href: 'https://www.instagram.com/sgahrbach/', external: true },
      },
      {
        name: 'FSG Sportfreundinnen Ahrbach-Höhr-Grenzhausen',
        description: 'Frauen',
        text: 'Frauenfußball beim TuS seit 1976, seit 2025/26 gemeinsam mit Höhr-Grenzhausen.',
      },
      {
        name: 'MSG Montabaur/Ahrbach',
        description: 'E- bis B-Mädchen',
        text: 'Mädchenfußball gemeinsam mit Montabaur, von den E- bis zu den B-Mädchen.',
        clubs: ['1. FFC Montabaur'],
        link: { label: 'Instagram @msgmontabaurahrbach', href: 'https://www.instagram.com/msgmontabaurahrbach/', external: true },
      },
      {
        name: 'JSG Wäller United',
        description: 'A- bis C-Jugend',
        text: 'Die Gemeinschaft für die älteren Jahrgänge. Gegründet, um die Jugendarbeit zu stärken.',
        href: '/fussball/jsg-waeller-united',
        link: { label: 'Instagram @waeller_united', href: 'https://www.instagram.com/waeller_united/', external: true },
      },
      {
        name: 'JSG Ahrbach',
        description: 'D- und E-Jugend',
        text: 'In der JSG Ahrbach-Steinefrenz-Staudt bündeln die Vereine ihre Kräfte für den Jugendfußball. Jedes Kind wird nach seinen Möglichkeiten gefördert, sportlich und genauso in der Gemeinschaft.',
        clubs: ['Spvgg. Steinefrenz/Weroth', 'SV Staudt'],
      },
      {
        name: 'JSG Ahrbach/Heiligenroth/Girod',
        description: 'F-Jugend und Bambini',
        text: 'Die Jüngsten. Gespielt wird ohne Tabelle. Hauptsache, der Ball rollt.',
        clubs: ['SV Heiligenroth', 'TuS Girod/Kleinholbach'],
      },
    ],
    leads: ['peter-olbrich', 'carlos-bauch', 'meike-roeser', 'olaf-stamm'],
    layout: [
      {
        id: 'fb-instagram',
        blockType: 'socialLinks',
        eyebrow: 'Instagram',
        title: 'Folge uns.',
        text: 'Bilder, Spieltage und alles, was zwischen den Berichten passiert.',
        items: [
          { platform: 'instagram', handle: 'sgahrbach', name: 'SG Ahrbach', description: 'Herren' },
          { platform: 'instagram', handle: 'waeller_united', name: 'Wäller United', description: 'Jugend A bis C' },
          { platform: 'instagram', handle: 'msgmontabaurahrbach', name: 'MSG Montabaur/Ahrbach', description: 'Mädchen' },
          { platform: 'instagram', handle: 'ahrbachcup', name: 'Ahrbach-Cup', description: 'Das Hallenturnier' },
          { platform: 'instagram', handle: 'tus.ahrbach', name: 'TuS Ahrbach', description: 'Der ganze Verein' },
        ],
      },
    ],
  },
  {
    slug: 'handball',
    name: 'Handball',
    icon: 'sports_handball',
    tagline: 'Von den Super Minis bis zur Verbandsliga, gemeinsam mit starken Partnern.',
    image: media.handballFrauen,
    intro: [
      {
        type: 'paragraph',
        text: 'Handball beim TuS Ahrbach heißt Teamgeist in jeder Altersklasse. Die Jugend spielt in der **JSG Ahrbach/Bannberscheid**, die Frauen in der SG Ahrbach/Bannberscheid und die Herren in der **HSG Westerwald**.',
      },
      {
        type: 'paragraph',
        text: 'Trainiert wird in den Kreissporthallen Montabaur, in Westerburg, Wirges, Siershahn, Bannberscheid und in der Schulturnhalle Ruppach-Goldhausen. Wer reinschnuppern möchte, meldet sich einfach bei den Trainerinnen und Trainern.',
      },
    ],
    partnerships: [
      {
        name: 'SG Ahrbach/Bannberscheid',
        description: 'Damen',
        text: 'Damen, Jugend, die Kleinsten und die Ehemaligen.',
        clubs: ['TuS Bannberscheid'],
      },
      {
        name: 'HSG Westerwald',
        description: 'Herren I und II',
        text: 'Unsere Herren spielen in der Spielgemeinschaft HSG Westerwald.',
      },
      {
        name: 'JSG Ahrbach/Bannberscheid',
        description: 'Handballjugend',
        text: 'Der Nachwuchs in der Jugendspielgemeinschaft.',
        clubs: ['TuS Bannberscheid'],
      },
    ],
    leads: ['oliver-kollig'],
  },
  {
    slug: 'tanzen-turnen',
    name: 'Tanzen & Turnen',
    icon: 'sports_gymnastics',
    tagline: 'Kinderturnen, Showtanz und Gymnastik: Bewegung mit Spaß für alle Generationen.',
    image: media.kinderturnen,
    intro: [
      {
        type: 'paragraph',
        text: 'Ob die ersten Purzelbäume beim Eltern-Kind-Turnen, Choreografien für die Fastnachtsbühne oder ein Ganzkörpertraining in geselliger Runde: In der Abteilung Tanzen & Turnen findet jede Generation ihren Platz.',
      },
      {
        type: 'paragraph',
        text: 'Unsere Tanzgruppen begeistern jedes Jahr bei der **Ruppisch-Golser Fassenacht** und auf den Bühnen im Westerwald.',
      },
    ],
    leads: ['julija-ismajli'],
    layout: [
      {
        id: 'tt-tanzfestival',
        blockType: 'callToAction',
        // navy, weil direkt danach das Probetraining-Band in der Bereichsfarbe folgt
        tone: 'navy',
        eyebrow: 'Freitag, 29. Januar 2027 · Ahrbachhalle Boden',
        title: 'Tanzfestival',
        text: 'Dreimal Bühne frei: Tanzfestival mit Kostümparty, Kindertanzfestival und Ruppisch-Golser Fassenacht.',
        image: media.festivalGarde,
        actions: [{ label: 'Mehr zum Tanzfestival', href: '/tanzfestival' }],
      },
    ],
  },
]
