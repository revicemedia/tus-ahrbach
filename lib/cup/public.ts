import 'server-only'
import {
  buildPlan,
  clockOf,
  COMPS,
  compGroups,
  DAYS,
  finalResult,
  GL,
  refLabel,
  resolve,
  stageLabel,
  standings,
  teamName,
  teamsOf,
  voidGame,
  type PlanGame,
  type RawEvent,
  type RawResult,
} from './engine'
import { getCupSource } from './source'
import type { CupCompetition, CupData, CupGame, CupSide, CupTeamSlot } from './types'

// Baut aus den Rohdaten das öffentliche Format. Bewusst als Positivliste: Es kommt nur heraus,
// was hier ausdrücklich übernommen wird (keine PINs, Kontakte, Eingabe-Protokolle, Sponsoren-Interna).

const side = (value: 'h' | 'a' | null | undefined): CupSide | null => (value === 'h' ? 'home' : value === 'a' ? 'away' : null)

// Ortszeit Montabaur als ISO-Zeitstempel, unabhängig von der Zeitzone des Servers
function berlinIso(date: string, minutes: number) {
  const [year, month, day] = date.split('-').map(Number)
  const utcGuess = Date.UTC(year, month - 1, day, Math.floor(minutes / 60), minutes % 60)
  const offset =
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' })
      .formatToParts(new Date(utcGuess))
      .find((part) => part.type === 'timeZoneName')
      ?.value.replace('GMT', '') || '+00:00'
  const hm = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  return { time: hm, iso: `${date}T${hm}:00${offset}` }
}

export async function getCupData(now = Date.now()): Promise<CupData | null> {
  const source = await getCupSource()
  if (!source) return null
  const { setup, results } = source
  const plan = buildPlan(setup)
  const epoch = setup.epoch || 0

  const slot = (game: PlanGame, which: 'h' | 'a'): CupTeamSlot => {
    const ref = game[which]
    const id = resolve(setup, plan, results, game.comp, ref)
    if (id) return { name: teamName(setup, id), placeholder: false }
    // Gruppenspiel vor der Auslosung: „Gruppe A, Los 1“, K.-o.: „Sieger Gruppe A“
    return { name: ref.k === 't' ? teamName(setup, ref.id) : refLabel(ref), placeholder: true }
  }

  const games: CupGame[] = plan.games.map((game) => {
    const day = DAYS.find((entry) => entry.id === game.day)!
    const delay = game.hall ? Number(setup.delay?.[game.hall]) || 0 : 0
    const when = game.min != null ? berlinIso(day.date, game.min + delay) : null
    const final = finalResult(setup, results, game.id)
    const live = results[`L:${game.id}`] as (RawResult & { e?: number }) | undefined
    const liveValid = !final && live && live.h != null && live.a != null && (live.e || 0) === epoch ? live : null
    const log = results[`E:${game.id}`] as { e?: number; l?: RawEvent[] } | undefined
    const events = log && (log.e || 0) === epoch && Array.isArray(log.l) ? log.l : []
    const clock = clockOf(events, now)
    const kickLen = Number(events.find((event) => event.k === 'kick')?.len) || game.len

    const cancelled = voidGame(setup, game)
    const isLive = !final && !cancelled && (!!liveValid || (clock.kickoff != null && !clock.ended))
    const score = final ?? liveValid

    // Tore mit Spielminute aus dem Protokoll, ohne Uhrzeiten oder wer eingetragen hat
    const goals = events
      .filter((event) => event.k === 'goal' && (event.s === 'h' || event.s === 'a') && event.sc)
      .map((event) => ({
        side: side(event.s)!,
        minute: Math.min(kickLen, Math.max(1, Math.floor(clockOf(events, event.at).elapsed / 60000) + 1)),
        score: event.sc!,
      }))

    return {
      id: game.id,
      competition: game.comp,
      day: game.day,
      stage: game.st,
      stageLabel: stageLabel(game),
      group: game.st === 'G' && game.g != null ? GL[game.g] : null,
      hall: game.hall,
      time: when?.time ?? null,
      start: when?.iso ?? null,
      durationMinutes: kickLen,
      home: slot(game, 'h'),
      away: slot(game, 'a'),
      status: cancelled ? 'cancelled' : final ? 'finished' : isLive ? 'live' : 'scheduled',
      score: score && score.h != null && score.a != null ? { home: score.h, away: score.a, penalties: side(score.pen) } : null,
      clock:
        isLive && clock.kickoff != null
          ? { kickoff: new Date(clock.kickoff).toISOString(), running: clock.running, elapsedSeconds: Math.floor(clock.elapsed / 1000) }
          : null,
      goals,
    }
  })

  const competitions: CupCompetition[] = COMPS.filter((comp) => teamsOf(setup, comp.id).length >= 2).map((comp) => {
    const groups = compGroups(setup, comp.id).map((_, gi) => {
      const table = standings(setup, plan, results, comp.id, gi)
      return {
        group: GL[gi],
        played: table.played,
        total: table.total,
        done: table.done,
        rows: table.rows.map((row, index) => ({
          position: index + 1,
          team: teamName(setup, row.id),
          played: row.sp,
          won: row.s,
          drawn: row.u,
          lost: row.n,
          goalsFor: row.tp,
          goalsAgainst: row.tm,
          points: row.pts,
          withdrawn: row.out,
        })),
      }
    })
    const final = plan.byId.get(`${comp.id}-F`)
    const third = plan.byId.get(`${comp.id}-P3`)
    let podium: string[] | null = null
    if (final && finalResult(setup, results, final.id)) {
      const ids = [
        resolve(setup, plan, results, comp.id, { k: 'win', id: final.id }),
        resolve(setup, plan, results, comp.id, { k: 'lose', id: final.id }),
        third && finalResult(setup, results, third.id) ? resolve(setup, plan, results, comp.id, { k: 'win', id: third.id }) : null,
      ]
      podium = ids.filter((id): id is string => !!id).map((id) => teamName(setup, id))
    }
    return { id: comp.id, name: comp.name, day: comp.day, start: comp.start, end: comp.end, teams: teamsOf(setup, comp.id).length, groups, podium }
  })

  return {
    edition: '40. Ahrbach-Cup',
    updatedAt: source.updatedAt,
    days: DAYS.map((day) => ({ ...day, timesFixed: plan.fixedDays.has(day.id) })),
    competitions,
    games,
    announcements: (setup.msgs ?? []).filter((message) => message.on && message.t?.trim()).map((message) => message.t.trim()),
  }
}
