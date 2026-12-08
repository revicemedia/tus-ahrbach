'use client'

import { useId, useState, type ReactNode } from 'react'
import Icon from '@/components/Icon/Icon'

export type SearchableNews = { key: string; text: string; category: string; card: ReactNode }

// Groß-/Kleinschreibung und Akzente ignorieren, ß wie ss behandeln
function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ß/g, 'ss')
}

// Suche und Kategorie-Filter über der Beitragsliste, beides wirkt sofort und lässt sich kombinieren.
// Die Kategorien stecken hinter dem Filter-Button rechts neben der Suche.
// categories: alle möglichen Kategorien in Anzeigereihenfolge; Chips erscheinen nur für Kategorien mit Beiträgen.
export default function NewsSearch({ items, categories }: { items: SearchableNews[]; categories: { key: string; label: string }[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const filterId = useId()
  const inputId = useId()

  const terms = normalize(query).split(/\s+/).filter(Boolean)
  const inCategory = category ? items.filter((item) => item.category === category) : items
  // alle Suchbegriffe müssen vorkommen, egal in welcher Reihenfolge
  const results = terms.length === 0 ? inCategory : inCategory.filter((item) => terms.every((term) => normalize(item.text).includes(term)))
  const filtered = terms.length > 0 || category !== null

  const chips = categories
    .map((entry) => ({ ...entry, count: items.filter((item) => item.category === entry.key).length }))
    .filter((entry) => entry.count > 0)
  const categoryLabel = categories.find((entry) => entry.key === category)?.label

  function reset() {
    setQuery('')
    setCategory(null)
    setFilterOpen(false)
  }

  return (
    <div>
      <div className="mb-8 space-y-4">
        {/* Suche und Filter-Button immer in einer Zeile; die Trefferzahl steht mobil darunter, ab sm dazwischen */}
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={inputId} className="sr-only">
            Beiträge durchsuchen
          </label>
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-blue" />
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Beiträge durchsuchen"
              autoComplete="off"
              className="w-full rounded-btn border border-line bg-white py-2.5 pr-10 pl-10 text-base text-navy placeholder:text-slate-blue focus:border-navy focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Suche leeren"
                className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-slate-blue transition-colors hover:text-navy"
              >
                <Icon name="close" className="size-5" />
              </button>
            )}
          </div>
          {/* ab sm auch leer sichtbar: ml-auto schiebt den Filter-Button an den rechten Rand */}
          <p aria-live="polite" className="order-last basis-full text-sm text-slate-blue empty:hidden sm:order-none sm:ml-auto sm:basis-auto sm:empty:block">
            {filtered && `${results.length} ${results.length === 1 ? 'Beitrag' : 'Beiträge'} gefunden`}
          </p>
          {chips.length > 1 && (
            <button
              type="button"
              aria-expanded={filterOpen}
              aria-controls={filterId}
              onClick={() => setFilterOpen((open) => !open)}
              className="relative flex size-[2.875rem] shrink-0 items-center justify-center rounded-btn border border-line bg-white text-navy transition-colors hover:border-navy aria-expanded:border-navy aria-expanded:bg-navy aria-expanded:text-white"
            >
              <Icon name="filter_list" className="size-5" />
              <span className="sr-only">Nach Kategorie filtern{categoryLabel && `, aktiv: ${categoryLabel}`}</span>
              {/* Punkt zeigt einen aktiven Filter, auch wenn die Leiste zu ist */}
              {category && <span aria-hidden="true" className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-white bg-red" />}
            </button>
          )}
        </div>

        {chips.length > 1 && filterOpen && (
          <ul id={filterId} aria-label="Nach Kategorie filtern" className="flex flex-wrap gap-2 sm:justify-end">
            {[{ key: null, label: 'Alle', count: items.length }, ...chips].map((chip) => (
              <li key={chip.key ?? 'alle'}>
                <button
                  type="button"
                  aria-pressed={category === chip.key}
                  onClick={() => setCategory(chip.key)}
                  className="flex items-baseline gap-1.5 rounded-btn border border-line bg-white px-3 py-1.5 text-sm font-semibold text-navy transition-colors hover:border-navy aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
                >
                  {chip.label}
                  <span className="text-xs font-normal opacity-60 tabular-nums">{chip.count}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {results.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <li key={item.key}>{item.card}</li>
          ))}
        </ul>
      ) : (
        <div className="rounded-tile border border-line bg-paper px-6 py-12 text-center">
          <p className="font-semibold text-navy">
            Keine Beiträge
            {query.trim() && ` zu „${query.trim()}“`}
            {categoryLabel && ` in ${categoryLabel}`} gefunden.
          </p>
          <button type="button" onClick={reset} className="mt-3 text-sm font-semibold text-red transition-colors hover:text-navy">
            Suche und Filter zurücksetzen
          </button>
        </div>
      )}
    </div>
  )
}
