// Turnierlogik des Ahrbach-Cups: Paarungen, Tabellen und K.-o.-Auflösung.
// Übernommen aus der Turnier-App (ahrbach-cup-2027.netlify.app, Stand 26.11.2026), damit wir aus
// Auslosung, festem Ablauf (fplan) und Ergebnissen dieselben Spiele und Tabellen berechnen.
// Ändert die Turnier-App ihre Regeln (Spielreihenfolge, K.-o.-Schema, Tabellen-Kriterien),
// muss diese Datei nachgezogen werden. Den automatischen Zeitplaner übernehmen wir bewusst nicht:
// Uhrzeiten und Hallen gibt es nur aus dem festen Ablauf der Turnierleitung.

import type { CupDayId, CupStage } from './types'

// ---------- Rohdaten aus cup_store ----------

export type RawTeam = { id: string; name: string; comp: string; wait?: string | null; out?: boolean; outAt?: number }

export type RawSetup = {
  teams: RawTeam[]
  draw?: Record<string, { groups?: string[][] } | undefined>
  groups?: Record<string, number>
  fplan?: Partial<Record<CupDayId, { id: string; h: number; m: number; l: number }[]>>
  moves?: Record<string, { hall: number; slot: number }>
  glen?: Record<string, number>
  delay?: Record<string, number>
  epoch?: number
  msgs?: { t: string; on?: boolean }[]
  edition?: string
}

export type RawResult = { h?: number | null; a?: number | null; e?: number; pen?: 'h' | 'a' | null }
export type RawEvent = { k: string; at: number; s?: 'h' | 'a'; sc?: string; len?: number }
export type RawResults = Record<string, RawResult | { e?: number; l?: RawEvent[] } | undefined>

// ---------- Turnierrahmen ----------

export const DAYS: { id: CupDayId; label: string; date: string }[] = [
  { id: 'fr', label: 'Freitag, 8. Januar 2027', date: '2027-01-08' },
  { id: 'sa', label: 'Samstag, 9. Januar 2027', date: '2027-01-09' },
  { id: 'so', label: 'Sonntag, 10. Januar 2027', date: '2027-01-10' },
]

export const COMPS: { id: string; name: string; day: CupDayId; start: string; end: string }[] = [
  { id: 'D', name: 'D-Junioren', day: 'fr', start: '14:00', end: '18:00' },
  { id: 'AH', name: 'Alte Herren', day: 'fr', start: '18:00', end: '21:30' },
  { id: 'C', name: 'C-Junioren', day: 'sa', start: '09:00', end: '20:00' },
  { id: 'B', name: 'B-Junioren', day: 'sa', start: '09:00', end: '20:00' },
  { id: 'A', name: 'A-Junioren', day: 'sa', start: '09:00', end: '20:00' },
  { id: 'F', name: 'Frauen', day: 'so', start: '09:00', end: '12:00' },
  { id: 'S', name: 'Senioren', day: 'so', start: '12:00', end: '18:00' },
]

export const GL = 'ABCDEFGHIJ'
const KO_LEN = 10
const PLACE_GAMES: Record<string, boolean> = { AH: true }
const STAGE: Record<CupStage, string> = { PL: 'Platzierungsspiel', G: 'Gruppe', VF: 'Viertelfinale', HF: 'Halbfinale', P3: 'Spiel um Platz 3', F: 'Finale' }

// Feste Spielreihenfolge des Ahrbach-Cups für 4er- und 5er-Gruppen (Indizes der Lospositionen)
const RR_FIX: Record<number, [number, number][][]> = {
  4: [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]],
  5: [[[0, 1], [2, 3]], [[0, 4], [1, 2]], [[3, 4], [0, 2]], [[1, 3], [2, 4]], [[0, 3], [1, 4]]],
}

// ---------- Spiele ----------

export type Ref =
  | { k: 't'; id: string }
  | { k: 'grp'; g: number; pos: number }
  | { k: 'rank'; l: 'W' | 'S' | 'T'; n: number }
  | { k: 'win' | 'lose'; id: string }

export type PlanGame = {
  id: string
  comp: string
  day: CupDayId
  st: CupStage
  g: number | null
  place?: number
  h: Ref
  a: Ref
  hall: 1 | 2 | null
  // Minuten seit Mitternacht laut festem Ablauf, null ohne festen Ablauf
  min: number | null
  len: number
  order: number
}

export type Plan = { games: PlanGame[]; byId: Map<string, PlanGame>; fixedDays: Set<CupDayId> }

export function teamsOf(setup: RawSetup, cid: string) {
  return setup.teams.filter((team) => team.comp === cid && !team.wait)
}

function groupCount(setup: RawSetup, cid: string) {
  const n = teamsOf(setup, cid).length
  const g = setup.groups?.[cid]
  return g ? Math.min(g, Math.max(1, Math.floor(n / 3) || 1)) : n < 6 ? 1 : Math.max(2, Math.floor(n / 4))
}

function groupSizes(n: number, g: number) {
  const base = Math.floor(n / g)
  return Array.from({ length: g }, (_, i) => base + (i < n % g ? 1 : 0))
}

// Gruppen aus der Auslosung, vor der Auslosung Platzhalter wie 'ph:DA1'
export function compGroups(setup: RawSetup, cid: string): string[][] {
  const drawn = setup.draw?.[cid]?.groups
  if (drawn?.length) return drawn
  const n = teamsOf(setup, cid).length
  if (!n) return []
  return groupSizes(n, groupCount(setup, cid)).map((size, gi) => Array.from({ length: size }, (_, i) => `ph:${cid}${GL[gi]}${i + 1}`))
}

function roundRobin(n: number): [number, number][][] {
  if (RR_FIX[n]) return RR_FIX[n].map((round) => round.map((pair) => [...pair] as [number, number]))
  const ids = Array.from({ length: n }, (_, i) => i)
  if (n % 2) ids.push(-1)
  const m = ids.length
  const rounds: [number, number][][] = []
  for (let r = 0; r < m - 1; r++) {
    const pairs: [number, number][] = []
    for (let i = 0; i < m / 2; i++) {
      const a = ids[i]
      const b = ids[m - 1 - i]
      if (a >= 0 && b >= 0) pairs.push(r % 2 ? [b, a] : [a, b])
    }
    rounds.push(pairs)
    ids.splice(1, 0, ids.pop()!)
  }
  return rounds
}

function groupLen(cid: string, n: number) {
  if (cid === 'AH') return 10
  if (cid === 'A' && n === 4) return 11
  return n >= 5 ? 9 : 12
}

// K.-o.-Runde je nach Gruppenzahl
function koPlan(cid: string, g: number): { id: string; st: CupStage; place?: number; h: Ref; a: Ref }[] {
  const grp = (gr: number, pos: number): Ref => ({ k: 'grp', g: gr, pos })
  const win = (id: string): Ref => ({ k: 'win', id: `${cid}-${id}` })
  const ko: { id: string; st: CupStage; place?: number; h: Ref; a: Ref }[] = []
  if (g === 1) return [{ id: `${cid}-F`, st: 'F', h: grp(0, 1), a: grp(0, 2) }]
  if (g === 2) {
    ko.push({ id: `${cid}-HF1`, st: 'HF', h: grp(0, 1), a: grp(1, 2) })
    ko.push({ id: `${cid}-HF2`, st: 'HF', h: grp(1, 1), a: grp(0, 2) })
    // Spiele um Platz 9, 7, 5 (Gruppenplätze 5, 4, 3 über Kreuz)
    if (PLACE_GAMES[cid]) for (const pos of [5, 4, 3]) ko.push({ id: `${cid}-PL${pos * 2 - 1}`, st: 'PL', place: pos * 2 - 1, h: grp(0, pos), a: grp(1, pos) })
  } else if (g === 3) {
    ko.push({ id: `${cid}-VF1`, st: 'VF', h: grp(0, 1), a: { k: 'rank', l: 'T', n: 1 } })
    ko.push({ id: `${cid}-VF2`, st: 'VF', h: grp(1, 1), a: { k: 'rank', l: 'T', n: 2 } })
    ko.push({ id: `${cid}-VF3`, st: 'VF', h: grp(2, 1), a: grp(0, 2) })
    ko.push({ id: `${cid}-VF4`, st: 'VF', h: grp(1, 2), a: grp(2, 2) })
    ko.push({ id: `${cid}-HF1`, st: 'HF', h: win('VF1'), a: win('VF2') })
    ko.push({ id: `${cid}-HF2`, st: 'HF', h: win('VF3'), a: win('VF4') })
  } else {
    if (g === 4) {
      ko.push({ id: `${cid}-VF1`, st: 'VF', h: grp(0, 1), a: grp(1, 2) })
      ko.push({ id: `${cid}-VF2`, st: 'VF', h: grp(2, 1), a: grp(3, 2) })
      ko.push({ id: `${cid}-VF3`, st: 'VF', h: grp(1, 1), a: grp(0, 2) })
      ko.push({ id: `${cid}-VF4`, st: 'VF', h: grp(3, 1), a: grp(2, 2) })
    } else {
      const q: Ref[] = []
      for (let i = 1; i <= Math.min(g, 8); i++) q.push({ k: 'rank', l: 'W', n: i })
      for (let j = 1; q.length < 8; j++) q.push({ k: 'rank', l: 'S', n: j })
      ko.push({ id: `${cid}-VF1`, st: 'VF', h: q[0], a: q[7] })
      ko.push({ id: `${cid}-VF2`, st: 'VF', h: q[3], a: q[4] })
      ko.push({ id: `${cid}-VF3`, st: 'VF', h: q[1], a: q[6] })
      ko.push({ id: `${cid}-VF4`, st: 'VF', h: q[2], a: q[5] })
    }
    ko.push({ id: `${cid}-HF1`, st: 'HF', h: win('VF1'), a: win('VF2') })
    ko.push({ id: `${cid}-HF2`, st: 'HF', h: win('VF3'), a: win('VF4') })
  }
  ko.push({ id: `${cid}-P3`, st: 'P3', h: { k: 'lose', id: `${cid}-HF1` }, a: { k: 'lose', id: `${cid}-HF2` } })
  ko.push({ id: `${cid}-F`, st: 'F', h: win('HF1'), a: win('HF2') })
  return ko
}

// Alle Spiele mit Paarung; Uhrzeit und Halle nur für Tage mit festem Ablauf
export function buildPlan(setup: RawSetup): Plan {
  const games: PlanGame[] = []
  const fixedDays = new Set<CupDayId>()
  let order = 0
  for (const day of DAYS) {
    const comps = COMPS.filter((comp) => comp.day === day.id && teamsOf(setup, comp.id).length >= 2)
    if (!comps.length) continue
    const fixed = new Map((setup.fplan?.[day.id] ?? []).map((entry) => [entry.id, entry]))
    if (fixed.size) fixedDays.add(day.id)
    // Startzeiten je Zeitfenster und Halle, für verschobene Spiele (moves)
    const slotTimes = [...new Set([...fixed.values()].map((entry) => entry.m))].sort((a, b) => a - b)
    const atSlot = new Map([...fixed.values()].map((entry) => [`${slotTimes.indexOf(entry.m)}|${entry.h}`, entry.m]))

    for (const comp of comps) {
      const groups = compGroups(setup, comp.id)
      const dayGames: Omit<PlanGame, 'hall' | 'min' | 'len' | 'order'>[] = []
      const defaultLen = new Map<string, number>()
      groups.forEach((group, gi) => {
        let seq = 0
        for (const pairs of roundRobin(group.length)) {
          for (const [h, a] of pairs) {
            seq++
            const id = `${comp.id}-${GL[gi]}${seq}`
            defaultLen.set(id, groupLen(comp.id, group.length))
            dayGames.push({ id, comp: comp.id, day: day.id, st: 'G', g: gi, h: { k: 't', id: group[h] }, a: { k: 't', id: group[a] } })
          }
        }
      })
      for (const ko of koPlan(comp.id, groups.length)) {
        defaultLen.set(ko.id, KO_LEN)
        dayGames.push({ ...ko, comp: comp.id, day: day.id, g: null })
      }

      for (const game of dayGames) {
        const entry = fixed.get(game.id)
        const move = setup.moves?.[game.id]
        let hall: 1 | 2 | null = entry ? (entry.h === 2 ? 2 : 1) : null
        let min: number | null = entry ? entry.m : null
        if (entry && move) {
          hall = move.hall === 2 ? 2 : 1
          min = atSlot.get(`${move.slot}|${move.hall}`) ?? slotTimes[move.slot] ?? min
        }
        const len = Number(setup.glen?.[game.id]) || entry?.l || defaultLen.get(game.id) || 10
        games.push({ ...game, hall, min, len, order: order++ })
      }
    }
  }
  const dayIndex = (id: CupDayId) => DAYS.findIndex((day) => day.id === id)
  games.sort((a, b) => dayIndex(a.day) - dayIndex(b.day) || (a.min ?? Infinity) - (b.min ?? Infinity) || (a.hall ?? 9) - (b.hall ?? 9) || a.order - b.order)
  return { games, byId: new Map(games.map((game) => [game.id, game])), fixedDays }
}

export function stageLabel(game: PlanGame) {
  if (game.st === 'G') return `Gruppe ${GL[game.g ?? 0]}`
  if (game.st === 'VF' || game.st === 'HF') return `${STAGE[game.st]} ${game.id.slice(-1)}`
  if (game.st === 'PL') return `Spiel um Platz ${game.place}`
  return STAGE[game.st]
}

// ---------- Ergebnisse und Tabellen ----------

const isOut = (setup: RawSetup, id: string) => !!setup.teams.find((team) => team.id === id)?.out

export const voidGame = (setup: RawSetup, game: PlanGame) =>
  game.st === 'G' && ((game.h.k === 't' && isOut(setup, game.h.id)) || (game.a.k === 't' && isOut(setup, game.a.id)))

// Ein Ergebnis gilt nur, wenn es zur aktuellen Turnier-Epoche gehört (die Turnierleitung kann alles zurücksetzen)
export function finalResult(setup: RawSetup, results: RawResults, id: string) {
  const r = results[id] as RawResult | undefined
  return r && r.h != null && r.a != null && (r.e || 0) === (setup.epoch || 0) ? (r as RawResult & { h: number; a: number }) : null
}

export function teamName(setup: RawSetup, id: string) {
  if (id.startsWith('ph:')) return `Gruppe ${id.slice(3).replace(/^[A-Z]+?([A-J])(\d+)$/, '$1, Los $2')}`
  return setup.teams.find((team) => team.id === id)?.name ?? '?'
}

export type StandingRow = { id: string; sp: number; s: number; u: number; n: number; tp: number; tm: number; pts: number; out: boolean }

export function standings(setup: RawSetup, plan: Plan, results: RawResults, cid: string, gi: number) {
  const ids = compGroups(setup, cid)[gi] ?? []
  const rows = new Map<string, StandingRow>(ids.map((id) => [id, { id, sp: 0, s: 0, u: 0, n: 0, tp: 0, tm: 0, pts: 0, out: isOut(setup, id) }]))
  const groupGames = plan.games.filter((game) => game.comp === cid && game.st === 'G' && game.g === gi)
  let played = 0
  for (const game of groupGames) {
    if (voidGame(setup, game)) {
      played++
      continue
    }
    const r = finalResult(setup, results, game.id)
    if (!r) continue
    played++
    const home = game.h.k === 't' ? rows.get(game.h.id) : undefined
    const away = game.a.k === 't' ? rows.get(game.a.id) : undefined
    if (!home || !away) continue
    home.sp++
    away.sp++
    home.tp += r.h
    home.tm += r.a
    away.tp += r.a
    away.tm += r.h
    if (r.h > r.a) {
      home.s++
      away.n++
      home.pts += 3
    } else if (r.h < r.a) {
      away.s++
      home.n++
      away.pts += 3
    } else {
      home.u++
      away.u++
      home.pts++
      away.pts++
    }
  }
  // direkter Vergleich als letztes sportliches Kriterium
  const headToHead = (a: StandingRow, b: StandingRow) => {
    let diff = 0
    for (const game of groupGames) {
      const r = finalResult(setup, results, game.id)
      if (voidGame(setup, game) || !r || game.h.k !== 't' || game.a.k !== 't') continue
      if (game.h.id === a.id && game.a.id === b.id) diff += r.h - r.a
      if (game.h.id === b.id && game.a.id === a.id) diff += r.a - r.h
    }
    return diff
  }
  const list = [...rows.values()].sort(
    (a, b) =>
      Number(a.out) - Number(b.out) ||
      b.pts - a.pts ||
      b.tp - b.tm - (a.tp - a.tm) ||
      b.tp - a.tp ||
      -headToHead(a, b) ||
      teamName(setup, a.id).localeCompare(teamName(setup, b.id), 'de'),
  )
  return { rows: list, done: played === groupGames.length && groupGames.length > 0, played, total: groupGames.length }
}

// Vergleich der Gruppensieger, -zweiten und -dritten über alle Gruppen (Punkte und Tore je Spiel)
function compRanking(setup: RawSetup, plan: Plan, results: RawResults, cid: string) {
  const W: (StandingRow & { g: number })[] = []
  const S: (StandingRow & { g: number })[] = []
  const T: (StandingRow & { g: number })[] = []
  let done = true
  compGroups(setup, cid).forEach((_, gi) => {
    const st = standings(setup, plan, results, cid, gi)
    if (!st.done) done = false
    if (st.rows[0] && !st.rows[0].out) W.push({ g: gi, ...st.rows[0] })
    if (st.rows[1] && !st.rows[1].out) S.push({ g: gi, ...st.rows[1] })
    if (st.rows[2] && !st.rows[2].out) T.push({ g: gi, ...st.rows[2] })
  })
  const q = (x: StandingRow) => ({ ppg: x.sp ? x.pts / x.sp : 0, d: x.sp ? (x.tp - x.tm) / x.sp : 0, t: x.sp ? x.tp / x.sp : 0 })
  const cmp = (a: StandingRow & { g: number }, b: StandingRow & { g: number }) => {
    const A = q(a)
    const B = q(b)
    return B.ppg - A.ppg || B.d - A.d || B.t - A.t || a.g - b.g
  }
  return { W: W.sort(cmp), S: S.sort(cmp), T: T.sort(cmp), done }
}

export function refLabel(ref: Ref) {
  if (ref.k === 'grp') return `${ref.pos === 1 ? 'Sieger' : `${ref.pos}.`} Gruppe ${GL[ref.g]}`
  if (ref.k === 'rank') {
    const word = ref.l === 'W' ? 'Gruppensieger' : ref.l === 'S' ? 'Gruppenzweiter' : 'Gruppendritter'
    return `${ref.n === 1 ? 'Bester' : `${ref.n}.-bester`} ${word}`
  }
  if (ref.k === 'win' || ref.k === 'lose') {
    const stage = ref.id.split('-')[1].replace(/^VF/, 'Viertelfinale ').replace(/^HF/, 'Halbfinale ')
    return `${ref.k === 'win' ? 'Sieger' : 'Verlierer'} ${stage}`
  }
  return ''
}

// Löst einen Platzhalter (Gruppenplatz, Rangliste, Sieger/Verlierer) zur Team-ID auf, sobald er feststeht
export function resolve(setup: RawSetup, plan: Plan, results: RawResults, cid: string, ref: Ref): string | null {
  if (ref.k === 't') return ref.id.startsWith('ph:') ? null : ref.id
  if (ref.k === 'grp') {
    const st = standings(setup, plan, results, cid, ref.g)
    return st.done ? (st.rows[ref.pos - 1]?.id ?? null) : null
  }
  if (ref.k === 'rank') {
    const ranking = compRanking(setup, plan, results, cid)
    return ranking.done ? (ranking[ref.l][ref.n - 1]?.id ?? null) : null
  }
  const game = plan.byId.get(ref.id)
  if (!game) return null
  const r = finalResult(setup, results, game.id)
  if (!r) return null
  const home = resolve(setup, plan, results, cid, game.h)
  const away = resolve(setup, plan, results, cid, game.a)
  const homeWins = r.h > r.a || (r.h === r.a && r.pen === 'h')
  const awayWins = r.a > r.h || (r.h === r.a && r.pen === 'a')
  if (!homeWins && !awayWins) return null
  return ref.k === 'win' ? (homeWins ? home : away) : homeWins ? away : home
}

// ---------- Spieluhr aus dem Ereignisprotokoll (Anpfiff, Unterbrechungen, Ende) ----------

export function clockOf(events: RawEvent[], now: number) {
  let running = false
  let since = 0
  let elapsed = 0
  let kickoff: number | null = null
  for (const event of events) {
    if (event.at > now && event.k !== 'kick') continue
    if (event.k === 'kick') {
      kickoff = event.at
      running = true
      since = event.at
      elapsed = 0
    } else if (event.k === 'stop' && running) {
      elapsed += event.at - since
      running = false
    } else if (event.k === 'go' && kickoff != null && !running) {
      running = true
      since = event.at
    } else if (event.k === 'end' && running) {
      elapsed += event.at - since
      running = false
    }
  }
  if (running) elapsed += Math.max(0, now - since)
  const ended = events.some((event) => event.k === 'end')
  return { kickoff, running, elapsed: Math.max(0, elapsed), ended }
}
