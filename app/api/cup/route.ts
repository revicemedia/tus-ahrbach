import { getCupData } from '@/lib/cup/public'

// Öffentlicher Turnierstand des Ahrbach-Cups für die Live-Seite (Backend for Frontend).
// Der Browser fragt nur hier an, nie direkt bei Supabase. Format: lib/cup/types.ts
export async function GET() {
  try {
    const data = await getCupData()
    if (!data) return Response.json({ error: 'Noch keine Turnierdaten verfügbar.' }, { status: 503 })
    return Response.json(data, {
      // CDN darf kurz zwischenspeichern; laufende Spielzeit rechnet der Browser selbst weiter
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=2, stale-while-revalidate=10' },
    })
  } catch (error) {
    console.error('Ahrbach-Cup: Turnierdaten nicht abrufbar', error)
    // keine internen Details an den Browser
    return Response.json({ error: 'Turnierdaten sind gerade nicht erreichbar.' }, { status: 503 })
  }
}
