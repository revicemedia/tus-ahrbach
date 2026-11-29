// Öffentliches Datenformat des Ahrbach-Cups, wie es /api/cup ausliefert.
// Enthält nur, was Zuschauer sehen dürfen: keine PINs, Kontakte, Eingabe-Protokolle oder Testdaten.
// Diese Datei darf auch in Client Components importiert werden.

export type CupDayId = 'fr' | 'sa' | 'so'

export type CupStage = 'G' | 'VF' | 'HF' | 'PL' | 'P3' | 'F'

export type CupGameStatus = 'scheduled' | 'live' | 'finished' | 'cancelled'

export type CupSide = 'home' | 'away'

export type CupTeamSlot = {
  // Teamname, oder bei noch offenen K.-o.-Paarungen ein Platzhalter wie „Sieger Gruppe A“
  name: string
  placeholder: boolean
}

export type CupGame = {
  id: string
  competition: string
  day: CupDayId
  stage: CupStage
  stageLabel: string
  // Gruppenbuchstabe bei Gruppenspielen
  group: string | null
  hall: 1 | 2 | null
  // Anstoß laut Plan inklusive gemeldeter Hallenverzögerung, null solange der Ablauf noch nicht fest ist
  time: string | null
  start: string | null
  durationMinutes: number
  home: CupTeamSlot
  away: CupTeamSlot
  status: CupGameStatus
  score: { home: number; away: number; penalties: CupSide | null } | null
  // nur bei laufenden Spielen
  clock: { kickoff: string; running: boolean; elapsedSeconds: number } | null
  goals: { side: CupSide; minute: number; score: string }[]
}

export type CupTableRow = {
  position: number
  team: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  points: number
  withdrawn: boolean
}

export type CupGroupTable = {
  group: string
  played: number
  total: number
  done: boolean
  rows: CupTableRow[]
}

export type CupCompetition = {
  id: string
  name: string
  day: CupDayId
  start: string
  end: string
  teams: number
  groups: CupGroupTable[]
  // Platz 1 bis 3, sobald Finale (und Spiel um Platz 3) gespielt sind
  podium: string[] | null
}

export type CupDay = {
  id: CupDayId
  label: string
  date: string
  // true, sobald die Turnierleitung den Ablauf mit Uhrzeiten und Hallen festgelegt hat
  timesFixed: boolean
}

export type CupData = {
  edition: string
  updatedAt: string
  days: CupDay[]
  competitions: CupCompetition[]
  games: CupGame[]
  // aktuelle Durchsagen aus der Halle
  announcements: string[]
}
