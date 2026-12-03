import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { RawResults, RawSetup } from './engine'

// Liest den Turnierstand aus der Supabase-Tabelle cup_store der Turnier-App.
// Nur der Server spricht mit Supabase; der Browser bekommt ausschließlich /api/cup.
// CUP_DATA=test liest die Testversion der Turnier-App (test-setup, test-res-*), z. B. für die Entwicklung.
// Jeder andere Wert (z. B. live) oder gar keine Variable heißt: echtes Turnier. Vercel erlaubt keine leeren Werte.

export type CupSource = { setup: RawSetup; results: RawResults; updatedAt: string }

export async function getCupSource(): Promise<CupSource | null> {
  'use cache'
  // höchstens etwa eine Anfrage pro Sekunde an Supabase, egal wie viele Zuschauer gleichzeitig laden
  cacheLife('seconds')
  cacheTag('cup')

  const url = process.env.CUP_SUPABASE_URL
  const key = process.env.CUP_SUPABASE_KEY
  if (!url || !key) return null
  const prefix = process.env.CUP_DATA === 'test' ? 'test-' : ''

  const response = await fetch(`${url}/rest/v1/cup_store?select=id,body,updated_at`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!response.ok) throw new Error(`cup_store antwortet mit ${response.status}`)
  const rows = (await response.json()) as { id: string; body: unknown; updated_at?: string }[]

  const setupRow = rows.find((row) => row.id === `${prefix}setup`)
  const setup = setupRow?.body as RawSetup | undefined
  if (!setup?.teams) return null

  // Ergebnisse aller Tage zusammenführen; ohne Präfix sind Testzeilen ausgeschlossen
  const results: RawResults = {}
  let updatedAt = setupRow?.updated_at ?? ''
  for (const row of rows) {
    const day = row.id.slice(prefix.length)
    if (!row.id.startsWith(prefix) || !/^res-(fr|sa|so)$/.test(day)) continue
    Object.assign(results, row.body as RawResults)
    if (row.updated_at && row.updated_at > updatedAt) updatedAt = row.updated_at
  }
  return { setup, results, updatedAt }
}
