import { Suspense } from 'react'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import Hero from '@/components/blocks/Hero'
import CupLive from '@/components/cup/CupLive'
import { getCupData } from '@/lib/cup/public'
import { media } from '@/content/media'
import { site } from '@/content/site'
import { shareMetadata } from '@/lib/seo'

// Live-Seite des Ahrbach-Cups: laufende Spiele, Spielplan und Tabellen aus /api/cup.
// Kurzadresse /live leitet hierher (next.config.ts), sie steht auch auf den QR-Codes in der Halle.

export const metadata: Metadata = {
  title: 'Ahrbach-Cup live',
  description: 'Der 40. Ahrbach-Cup live: alle Spiele, Ergebnisse und Tabellen vom 8. bis 10. Januar 2027 aus den Kreissporthallen Montabaur.',
  alternates: { canonical: '/verein/ahrbach-cup/live' },
  // Teilen-Vorschau mit Cup-Foto statt des Standardbilds
  ...shareMetadata({ siteName: site.legalName, image: media.cupAktion }),
}

export default function CupLivePage() {
  return (
    <>
      <Hero
        priority
        block={{
          id: 'cup-live-hero',
          blockType: 'hero',
          variant: 'page',
          eyebrow: '40. Ahrbach-Cup · 8. bis 10. Januar 2027',
          title: 'Live & Spielplan',
          text: 'Alle Spiele, Tore und Tabellen aus den Kreissporthallen Montabaur, automatisch aktuell.',
          image: media.cupAktion,
          actions: [{ label: 'Alles zum Ahrbach-Cup', href: '/verein/ahrbach-cup' }],
        }}
      />
      {/* Turnierstand erst zur Anfrage laden, der Kopf steht sofort */}
      <Suspense fallback={<LiveSkeleton />}>
        <LiveContent />
      </Suspense>
    </>
  )
}

async function LiveContent() {
  await connection()
  const data = await getCupData().catch((error) => {
    console.error('Ahrbach-Cup: Turnierdaten nicht abrufbar', error)
    return null
  })
  return <CupLive initial={data} />
}

function LiveSkeleton() {
  return (
    <div aria-busy="true" aria-label="Turnierdaten werden geladen" className="bg-paper">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:py-16 lg:px-8">
        <div className="h-3 w-32 animate-pulse bg-navy/10" />
        <div className="mt-4 h-9 w-56 animate-pulse bg-navy/10" />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="h-48 animate-pulse bg-white" />
          <div className="h-48 animate-pulse bg-white" />
        </div>
      </div>
    </div>
  )
}
