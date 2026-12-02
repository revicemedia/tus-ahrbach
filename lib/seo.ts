import type { Metadata } from 'next'
import { media } from '@/content/media'
import type { Block, Media } from '@/lib/cms/types'

// Vorschaubild beim Teilen (WhatsApp, Facebook, Messenger …).
// Wichtig: Ein openGraph-Objekt auf einer Seite ersetzt das aus dem Layout komplett, deshalb
// setzt dieser Helfer immer alles (Name, Sprache, Bild) und nicht nur das Bild.

const SHARE_WIDTH = 1200

// Basisadresse für absolute Bild-URLs: feste Domain aus der Umgebung, sonst die Vercel-Adresse
// der laufenden Vorschau, sonst die spätere Live-Domain. So zeigen Vorschauen nicht auf das alte WordPress.
export function siteBaseUrl(fallback: string) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return fallback
}

// Bild über den Next-Bildoptimierer ausliefern: passende Größe und JPEG für Dienste, die kein WebP können
function shareImage(image: Media) {
  return {
    url: `/_next/image?url=${encodeURIComponent(image.url)}&w=${SHARE_WIDTH}&q=80`,
    width: SHARE_WIDTH,
    height: Math.round((image.height / image.width) * SHARE_WIDTH),
    alt: image.alt,
  }
}

// Standardbild, wenn eine Seite kein eigenes hat: das Bild aus dem Kopf der Startseite
export const defaultShareImage = media.fussballFinale

export function shareMetadata({
  siteName,
  image,
  type = 'website',
  publishedTime,
}: {
  siteName: string
  image?: Media
  type?: 'website' | 'article'
  publishedTime?: string
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const images = [shareImage(image ?? defaultShareImage)]
  return {
    openGraph: { siteName, locale: 'de_DE', type, images, ...(publishedTime && { publishedTime }) } as Metadata['openGraph'],
    twitter: { card: 'summary_large_image', images },
  }
}

// Erstes Bild einer Seite, meist das aus dem Kopf (Hero)
export function firstImage(blocks: Block[]): Media | undefined {
  for (const block of blocks) {
    if ('image' in block && block.image) return block.image
  }
  return undefined
}
