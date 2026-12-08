'use client'

import { useEffect, useState } from 'react'
import Icon from '@/components/Icon/Icon'
import type { CupCompetition, CupData, CupDayId, CupGame, CupGroupTable } from '@/lib/cup/types'

// Live-Ansicht des Ahrbach-Cups: laufende Spiele, Spielplan und Tabellen.
// Startet mit dem Stand vom Server und fragt danach /api/cup regelmäßig ab:
// alle 5 Sekunden, solange Spiele laufen, sonst alle 30 Sekunden. Im Hintergrund-Tab wird pausiert.

const POLL_LIVE_MS = 5000
const POLL_IDLE_MS = 30000

export default function CupLive({ initial }: { initial: CupData | null }) {
  const [data, setData] = useState(initial)
  const [failed, setFailed] = useState(!initial)
  // Sekunden seit dem letzten Abruf, damit laufende Spieluhren zwischen zwei Abrufen weiterzählen
  const [ticks, setTicks] = useState(0)
  const hasLive = !!data?.games.some((game) => game.status === 'live')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      if (document.hidden) return
      try {
        const response = await fetch('/api/cup', { cache: 'no-store' })
        if (!response.ok) throw new Error(String(response.status))
        const next = (await response.json()) as CupData
        if (cancelled) return
        setData(next)
        setTicks(0)
        setFailed(false)
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    const timer = setInterval(load, hasLive ? POLL_LIVE_MS : POLL_IDLE_MS)
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [hasLive])

  useEffect(() => {
    if (!hasLive) return
    const timer = setInterval(() => setTicks((current) => current + 1), 1000)
    return () => clearInterval(timer)
  }, [hasLive])

  if (!data) {
    return (
      <Shell>
        <Notice>Die Turnierdaten sind gerade nicht erreichbar. Wir versuchen es automatisch weiter.</Notice>
      </Shell>
    )
  }
  return <CupView data={data} ticks={ticks} stale={failed} />
}

function CupView({ data, ticks, stale }: { data: CupData; ticks: number; stale: boolean }) {
  const live = data.games.filter((game) => game.status === 'live').sort((a, b) => (a.hall ?? 9) - (b.hall ?? 9))
  const [day, setDay] = useState<CupDayId>(() => defaultDay(data))
  const [competition, setCompetition] = useState<string | null>(null)
  const competitions = new Map(data.competitions.map((entry) => [entry.id, entry]))
  const dayInfo = data.days.find((entry) => entry.id === day)!
  const dayCompetitions = data.competitions.filter((entry) => entry.day === day)
  const shown = dayCompetitions.filter((entry) => !competition || entry.id === competition)
  const dayGames = data.games.filter((game) => game.day === day && (!competition || game.competition === competition))
  const winners = data.competitions.filter((entry) => entry.podium?.length)

  // Angeklicktes Team: seine Begegnungen werden im Spielplan hervorgehoben, die übrigen treten zurück
  const [selected, setSelected] = useState<Selected | null>(null)
  const selectedGames = selected ? dayGames.filter((game) => involves(game, selected)).length : 0
  // Auf- und zugeklappte Tabellen; ohne eigene Wahl sind laufende Gruppen offen, beendete zu
  const [openTables, setOpenTables] = useState<Record<string, boolean>>({})
  const tableKey = (competitionId: string, group: string) => `${competitionId}-${group}`
  const isTableOpen = (competitionId: string, table: CupGroupTable) => openTables[tableKey(competitionId, table.group)] ?? !table.done
  const setAllTables = (value: boolean) =>
    setOpenTables((current) => ({ ...current, ...Object.fromEntries(shown.flatMap((entry) => entry.groups.map((table) => [tableKey(entry.id, table.group), value]))) }))

  const selectTeam = (competitionId: string, team: string) => {
    if (selected?.competition === competitionId && selected.team === team) return setSelected(null)
    setSelected({ competition: competitionId, team })
    // Gruppe des Teams aufklappen, damit man seine Tabellenzeile sieht
    const table = competitions.get(competitionId)?.groups.find((entry) => entry.rows.some((row) => row.team === team))
    if (table) setOpenTables((current) => ({ ...current, [tableKey(competitionId, table.group)]: true }))
  }

  // Als Nächstes je Halle: laufendes Spiel oben, danach je 3 offene Spiele. Ist in einer Halle nichts mehr geplant,
  // bekommt die andere Halle 6 Plätze.
  const activeDay = live[0]?.day ?? defaultDay(data)
  const halls = hallBoard(data.games, activeDay, live)
  const hasUpcoming = halls.some((hall) => hall.next.length > 0)

  return (
    <>
      <Shell tone="muted">
        {live.length > 0 ? (
          <Heading eyebrow="Jetzt in der Halle" title="Live" live />
        ) : (
          <Heading
            eyebrow={data.edition}
            title={winners.length && !hasUpcoming ? 'Das Turnier ist beendet' : 'Als Nächstes'}
            text={hasUpcoming ? undefined : winners.length ? 'Danke an alle Teams, Helferinnen und Helfer!' : 'Sobald die Anstoßzeiten feststehen, siehst du hier die nächsten Spiele.'}
          />
        )}

        {halls.length > 0 && (
          <div className={`grid gap-x-8 gap-y-12 ${halls.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {halls.map((hall) => (
              <section key={hall.hall ?? 'ohne'} aria-label={hall.hall ? `Halle ${hall.hall}` : 'Weitere Spiele'}>
                <h3 className="flex items-center gap-2 border-b-2 border-navy pb-2 text-sm font-extrabold tracking-[0.15em] text-navy uppercase">
                  {hall.hall ? `Halle ${hall.hall}` : 'Weitere Spiele'}
                  {hall.live.length > 0 && <LiveDot />}
                </h3>
                {hall.live.length > 0 && (
                  <div className={`mt-4 grid gap-4 ${halls.length > 1 ? '' : 'lg:max-w-2xl'}`}>
                    {hall.live.map((game) => (
                      <LiveCard key={game.id} game={game} competition={competitions.get(game.competition)} ticks={ticks} label="Läuft gerade" />
                    ))}
                  </div>
                )}
                {hall.next.length > 0 && (
                  <>
                    {hall.live.length > 0 && <p className="mt-5 text-xs font-semibold tracking-[0.25em] text-slate-blue uppercase">Danach</p>}
                    <ol className={`mt-3 grid gap-3 ${halls.length > 1 ? '' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                      {hall.next.map((game) => (
                        <li key={game.id} className="rounded-tile border border-line bg-white p-4">
                          <p className="flex justify-between gap-2 text-xs text-slate-blue">
                            <span className="font-semibold text-navy tabular-nums">{game.time} Uhr</span>
                            <span className="truncate">
                              {competitions.get(game.competition)?.name} · {game.stageLabel}
                            </span>
                          </p>
                          <div className="mt-2">
                            <TeamLine name={game.home.name} placeholder={game.home.placeholder} strong muted={false} />
                            <TeamLine name={game.away.name} placeholder={game.away.placeholder} strong muted={false} />
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </section>
            ))}
          </div>
        )}

        {live.length > 0 && data.announcements.length > 0 && (
          <div className="mt-12 border-l-2 border-red bg-white px-5 py-4">
            <h3 className="text-xs font-semibold tracking-[0.25em] text-slate-blue uppercase">Durchsagen aus der Halle</h3>
            <ul className="mt-2 space-y-1 text-sm text-navy">
              {data.announcements.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        )}
      </Shell>

      {winners.length > 0 && (
        <Shell>
          <Heading eyebrow="Siegerehrung" title="Die Platzierten" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {winners.map((entry) => (
              <li key={entry.id} className="rounded-tile border border-line p-5">
                <p className="text-xs font-semibold tracking-[0.15em] text-red uppercase">{entry.name}</p>
                <ol className="mt-3 space-y-1 text-sm">
                  {entry.podium!.map((team, index) => (
                    <li key={team} className={index === 0 ? 'text-lg font-extrabold text-navy' : 'text-slate-blue'}>
                      {index + 1}. {team}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </Shell>
      )}

      <Shell>
        <Heading eyebrow="Spielplan & Tabellen" title={dayInfo.label} />

        {/* Turniertage */}
        <div role="tablist" aria-label="Turniertag" className="flex border-b border-line">
          {data.days.map((entry) => {
            const dayLive = data.games.some((game) => game.day === entry.id && game.status === 'live')
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={entry.id === day}
                onClick={() => {
                  setDay(entry.id)
                  setCompetition(null)
                  setSelected(null)
                }}
                className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-blue uppercase transition-colors hover:text-navy aria-selected:border-red aria-selected:text-navy"
              >
                {entry.label.split(',')[0]}
                {dayLive && <LiveDot />}
              </button>
            )
          })}
        </div>

        {/* Konkurrenzen des Tages */}
        {dayCompetitions.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {[null, ...dayCompetitions.map((entry) => entry.id)].map((id) => (
              <button
                key={id ?? 'alle'}
                type="button"
                aria-pressed={competition === id}
                onClick={() => setCompetition(id)}
                className="rounded-btn border border-line px-3 py-1.5 text-sm font-semibold text-navy transition-colors hover:border-navy aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
              >
                {id ? competitions.get(id)?.name : 'Alle'}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="text-xl font-extrabold tracking-tight text-navy uppercase">Spiele</h3>
            {!dayInfo.timesFixed && <p className="mt-2 text-sm text-slate-blue">Die genauen Anstoßzeiten und Hallen folgen.</p>}
            {selected && selectedGames > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-l-2 border-navy bg-navy/5 px-4 py-2.5 text-sm text-navy">
                <span>
                  <b>{selected.team}</b> · {selectedGames} {selectedGames === 1 ? 'Spiel' : 'Spiele'} hervorgehoben
                </span>
                <button type="button" onClick={() => setSelected(null)} className="ml-auto inline-flex items-center gap-1 font-semibold hover:text-red">
                  <Icon name="close" className="size-4" />
                  Aufheben
                </button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-blue">Tipp: Tippe auf ein Team, um seine Begegnungen hervorzuheben.</p>
            )}
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {dayGames.map((game) => (
                <GameRow
                  key={game.id}
                  game={game}
                  competition={competitions.get(game.competition)}
                  ticks={ticks}
                  selected={selected}
                  onSelectTeam={(team) => selectTeam(game.competition, team)}
                />
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-xl font-extrabold tracking-tight text-navy uppercase">Tabellen</h3>
              <div className="flex gap-3 text-xs font-semibold text-slate-blue">
                <button type="button" onClick={() => setAllTables(true)} className="hover:text-navy">
                  Alle ausklappen
                </button>
                <button type="button" onClick={() => setAllTables(false)} className="hover:text-navy">
                  Alle einklappen
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-8">
              {shown.map((entry) => (
                <div key={entry.id}>
                  {shown.length > 1 && <p className="mb-3 text-xs font-semibold tracking-[0.15em] text-red uppercase">{entry.name}</p>}
                  <div className="divide-y divide-line border-y border-line">
                    {entry.groups.map((table) => (
                      <GroupTable
                        key={table.group}
                        id={`tabelle-${tableKey(entry.id, table.group)}`}
                        table={table}
                        open={isTableOpen(entry.id, table)}
                        onToggle={() => setOpenTables((current) => ({ ...current, [tableKey(entry.id, table.group)]: !isTableOpen(entry.id, table) }))}
                        selectedTeam={selected?.competition === entry.id ? selected.team : null}
                        onSelectTeam={(team) => selectTeam(entry.id, team)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-12 text-xs text-slate-blue">
          {stale ? 'Verbindung unterbrochen, die Anzeige ist eventuell nicht aktuell. ' : ''}
          Stand {formatUpdated(data.updatedAt)} · aktualisiert sich automatisch
        </p>
      </Shell>
    </>
  )
}

// Laufendes Spiel groß: Halle, Spielstand, Spieluhr und Torfolge
function LiveCard({ game, competition, ticks, label }: { game: CupGame; competition?: CupCompetition; ticks: number; label?: string }) {
  const seconds = elapsed(game, ticks)
  const total = game.durationMinutes * 60
  return (
    <article className="overflow-hidden rounded-tile border border-line bg-white">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 text-xs">
        <span className="flex items-center gap-2 font-semibold tracking-[0.15em] text-red uppercase">
          <LiveDot />
          {label ?? (game.hall ? `Halle ${game.hall}` : 'Live')}
        </span>
        <span className="truncate text-slate-blue">
          {competition?.name} · {game.stageLabel}
        </span>
      </header>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-6">
        <p className="text-right text-base/6 font-extrabold text-balance text-navy sm:text-lg/6">{game.home.name}</p>
        <p className="text-4xl font-extrabold text-navy tabular-nums sm:text-5xl">
          {game.score?.home ?? 0}
          <span className="px-1.5 text-navy/30">:</span>
          {game.score?.away ?? 0}
        </p>
        <p className="text-base/6 font-extrabold text-balance text-navy sm:text-lg/6">{game.away.name}</p>
      </div>
      {game.clock && (
        <div className="px-5 pb-5">
          <div className="flex justify-between text-xs text-slate-blue tabular-nums">
            <span>{game.clock.running ? 'läuft' : 'Uhr steht'}</span>
            <span>
              {mmss(Math.min(seconds, total))} / {mmss(total)}
            </span>
          </div>
          <div className="mt-1.5 h-1 bg-paper">
            <div className="h-full bg-red transition-[width] duration-1000 ease-linear" style={{ width: `${Math.min(100, (seconds / total) * 100)}%` }} />
          </div>
        </div>
      )}
      {game.goals.length > 0 && (
        <ol className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-5 py-3 text-xs text-slate-blue tabular-nums">
          {game.goals.map((goal, index) => (
            <li key={index}>
              {goal.minute}. Min <b className="text-navy">{goal.score}</b>
            </li>
          ))}
        </ol>
      )}
    </article>
  )
}

type Selected = { competition: string; team: string }

const involves = (game: CupGame, selected: Selected) =>
  game.competition === selected.competition && (game.home.name === selected.team || game.away.name === selected.team)

function GameRow({
  game,
  competition,
  ticks,
  selected,
  onSelectTeam,
}: {
  game: CupGame
  competition?: CupCompetition
  ticks: number
  selected: Selected | null
  onSelectTeam: (team: string) => void
}) {
  const live = game.status === 'live'
  const finished = game.status === 'finished' && game.score
  const homeWins = !!finished && (game.score!.home > game.score!.away || game.score!.penalties === 'home')
  const awayWins = !!finished && (game.score!.away > game.score!.home || game.score!.penalties === 'away')
  const draw = !!finished && !homeWins && !awayWins
  // Ergebnisfarbe: live rot, Sieger dunkel, Verlierer grau, Unentschieden beide dunkel
  const scoreClass = (wins: boolean) => (live ? 'text-red' : wins || draw ? 'text-navy' : 'text-slate-blue')
  // Hervorhebung bei ausgewähltem Team: eigene Spiele markiert, alle anderen blass
  const highlighted = !!selected && involves(game, selected)
  const faded = !!selected && !highlighted
  const team = selected?.competition === game.competition ? selected.team : null
  return (
    <li
      className={`grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-3 transition-opacity ${
        live ? '-mx-3 border-l-2 border-l-red bg-red/5 px-3' : highlighted ? '-mx-3 border-l-2 border-l-navy bg-navy/5 px-3' : ''
      } ${faded ? 'opacity-35' : game.status === 'cancelled' ? 'opacity-50' : ''}`}
    >
      <div className="text-sm tabular-nums">
        <p className="font-bold text-navy">{game.time ?? '–'}</p>
        {game.hall && <p className="text-xs text-slate-blue">Halle {game.hall}</p>}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs text-slate-blue">
          {competition?.name} · {game.stageLabel}
        </p>
        <TeamLine name={game.home.name} placeholder={game.home.placeholder} strong={homeWins || live} muted={awayWins} active={team === game.home.name} onSelect={onSelectTeam} />
        <TeamLine name={game.away.name} placeholder={game.away.placeholder} strong={awayWins || live} muted={homeWins} active={team === game.away.name} onSelect={onSelectTeam} />
      </div>
      <div className="text-right text-sm tabular-nums">
        {live && (
          <p className="mb-0.5 flex items-center justify-end gap-1.5 text-xs font-semibold text-red uppercase">
            <LiveDot />
            {game.clock ? mmss(Math.min(elapsed(game, ticks), game.durationMinutes * 60)) : 'Live'}
          </p>
        )}
        {game.score && (live || finished) ? (
          <>
            <p className={`text-base/5 font-extrabold ${scoreClass(homeWins)}`}>{game.score.home}</p>
            <p className={`text-base/5 font-extrabold ${scoreClass(awayWins)}`}>{game.score.away}</p>
            {game.score.penalties && <p className="text-xs text-slate-blue">n. E.</p>}
          </>
        ) : game.status === 'cancelled' ? (
          <p className="text-xs text-slate-blue">entfällt</p>
        ) : null}
      </div>
    </li>
  )
}

function TeamLine({
  name,
  placeholder,
  strong,
  muted,
  active = false,
  onSelect,
}: {
  name: string
  placeholder: boolean
  strong: boolean
  muted: boolean
  active?: boolean
  onSelect?: (team: string) => void
}) {
  const tone = placeholder
    ? 'text-slate-blue italic'
    : active
      ? 'font-extrabold text-red'
      : strong
        ? 'font-extrabold text-navy'
        : muted
          ? 'font-semibold text-slate-blue'
          : 'font-semibold text-navy'
  // Platzhalter („Sieger Gruppe A“) sind kein Team und deshalb nicht anklickbar
  if (placeholder || !onSelect) return <p className={`truncate text-sm ${tone}`}>{name}</p>
  return (
    <p className="truncate text-sm">
      <button type="button" aria-pressed={active} onClick={() => onSelect(name)} className={`max-w-full truncate text-left hover:text-red hover:underline ${tone}`}>
        {name}
      </button>
    </p>
  )
}

function GroupTable({
  id,
  table,
  open,
  onToggle,
  selectedTeam,
  onSelectTeam,
}: {
  id: string
  table: CupGroupTable
  open: boolean
  onToggle: () => void
  selectedTeam: string | null
  onSelectTeam: (team: string) => void
}) {
  return (
    <div>
      <h4>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="group flex w-full items-center gap-3 py-3 text-left">
          <span className="font-bold text-navy transition-colors group-hover:text-red">Gruppe {table.group}</span>
          <span className="ml-auto text-xs text-slate-blue">{table.done ? 'beendet' : `${table.played}/${table.total} Spiele`}</span>
          <Icon name="keyboard_arrow_down" className={`size-5 shrink-0 text-navy transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
        </button>
      </h4>
      <table id={id} hidden={!open} className="mb-4 w-full text-sm tabular-nums">
        <caption className="sr-only">Tabelle Gruppe {table.group}</caption>
      <thead>
        <tr className="border-b border-line text-xs text-slate-blue">
          <th className="w-7 py-1.5 pl-1 text-left font-normal">#</th>
          <th className="py-1.5 text-left font-normal">Team</th>
          <th className="w-8 py-1.5 text-right font-normal" title="Spiele">Sp</th>
          <th className="w-14 py-1.5 text-right font-normal">Tore</th>
          <th className="w-10 py-1.5 text-right font-normal" title="Punkte">Pkt</th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr
            key={row.team}
            className={`border-b border-line/60 ${row.withdrawn ? 'text-slate-blue line-through' : 'text-navy'} ${row.team === selectedTeam ? 'bg-navy/5' : ''}`}
          >
            <td className="py-1.5 pl-1 text-slate-blue">{row.position}</td>
            <td className="max-w-0 truncate py-1.5 font-semibold">
              <button
                type="button"
                aria-pressed={row.team === selectedTeam}
                onClick={() => onSelectTeam(row.team)}
                className={`max-w-full truncate text-left hover:text-red hover:underline ${row.team === selectedTeam ? 'text-red' : ''}`}
              >
                {row.team}
              </button>
            </td>
            <td className="py-1.5 text-right">{row.played}</td>
            <td className="py-1.5 text-right">
              {row.goalsFor}:{row.goalsAgainst}
            </td>
            <td className="py-1.5 text-right font-bold">{row.points}</td>
          </tr>
        ))}
      </tbody>
      </table>
    </div>
  )
}

// ---------- Bausteine ----------

function Shell({ children, tone = 'white' }: { children: React.ReactNode; tone?: 'white' | 'muted' }) {
  return (
    <section className={tone === 'muted' ? 'bg-paper' : 'bg-white'}>
      <div className="mx-auto max-w-7xl px-6 py-14 sm:py-16 lg:px-8">{children}</div>
    </section>
  )
}

function Heading({ eyebrow, title, text, live = false }: { eyebrow: string; title: string; text?: string; live?: boolean }) {
  return (
    <div className="mb-8">
      <p className="text-xs font-semibold tracking-[0.25em] text-red uppercase">{eyebrow}</p>
      <h2 className="mt-3 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-navy uppercase sm:text-4xl">
        {live && <LiveDot large />}
        {title}
      </h2>
      {text && <p className="mt-3 max-w-2xl text-base/7 text-slate-blue">{text}</p>}
    </div>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="border-l-2 border-red bg-paper px-5 py-4 text-sm text-navy">{children}</p>
}

function LiveDot({ large = false }: { large?: boolean }) {
  return (
    <span aria-hidden="true" className={`relative inline-flex ${large ? 'size-3' : 'size-2'}`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-red opacity-60 motion-reduce:hidden" />
      <span className="relative inline-flex size-full rounded-full bg-red" />
    </span>
  )
}

// ---------- Hilfen ----------

// Tag mit laufenden Spielen, sonst der erste Tag mit offenen Spielen, sonst der letzte
type HallColumn = { hall: 1 | 2 | null; live: CupGame[]; next: CupGame[] }

// Bündelt laufende und kommende Spiele je Halle; Hallen ohne laufendes oder kommendes Spiel fallen weg
function hallBoard(games: CupGame[], day: CupDayId, live: CupGame[]): HallColumn[] {
  const open = games.filter((game) => game.day === day && game.status === 'scheduled' && game.time)
  const columns: HallColumn[] = ([1, 2] as const).map((hall) => ({
    hall,
    live: live.filter((game) => game.hall === hall),
    next: open.filter((game) => game.hall === hall),
  }))
  const perHall = columns.filter((column) => column.next.length > 0).length > 1 ? 3 : 6
  for (const column of columns) column.next = column.next.slice(0, perHall)
  // laufende Spiele ohne festen Ablauf (noch keine Halle bekannt)
  const unassigned = live.filter((game) => !game.hall)
  if (unassigned.length) columns.push({ hall: null, live: unassigned, next: [] })
  return columns.filter((column) => column.live.length || column.next.length)
}

function defaultDay(data: CupData): CupDayId {
  const live = data.games.find((game) => game.status === 'live')
  if (live) return live.day
  const open = data.games.find((game) => game.status === 'scheduled')
  return open?.day ?? data.days[data.days.length - 1].id
}

function elapsed(game: CupGame, ticks: number) {
  if (!game.clock) return 0
  return game.clock.elapsedSeconds + (game.clock.running ? ticks : 0)
}

function mmss(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function formatUpdated(iso: string) {
  if (!iso) return 'unbekannt'
  return new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}
