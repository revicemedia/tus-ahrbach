'use client'

import { useEffect, useId, useState } from 'react'
import Icon from '@/components/Icon/Icon'
import type { FussballDeWidget } from '@/lib/cms/types'

// Überschriften der gängigen Widget-Typen von fussball.de, unbekannte Typen brauchen einen title
const labels: Record<string, string> = {
  table: 'Tabelle',
  'team-matches': 'Spielplan',
}

const ORIGIN = 'https://next.fussball.de'

// Feste Reihenfolge: Tabelle und Spielplan stehen bei jedem Team, auch wenn noch kein Widget gepflegt ist (dann ausgegraut).
const SLOTS = ['table', 'team-matches']

// fussball.de-Widgets als Akkordeons. Die Tabelle ist von Anfang an offen,
// alle anderen laden erst beim ersten Aufklappen.
export default function FussballDeWidgets({ widgets }: { widgets: FussballDeWidget[] }) {
  const extra = widgets.filter((widget) => !SLOTS.includes(widget.type))
  const slots = [...SLOTS.map((type) => ({ type, widget: widgets.find((widget) => widget.type === type) })), ...extra.map((widget) => ({ type: widget.type, widget }))]
  return (
    <div>
      <div className="divide-y divide-line border-y border-line">
        {slots.map(({ type, widget }) =>
          widget ? <Item key={widget.id} widget={widget} initiallyOpen={type === 'table'} /> : <Missing key={type} label={labels[type] ?? type} />,
        )}
      </div>
      <p className="mt-3 text-xs text-slate-blue">
        Daten von{' '}
        <a href="https://www.fussball.de" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-navy">
          fussball.de
        </a>
        .
      </p>
    </div>
  )
}

function Item({ widget, initiallyOpen }: { widget: FussballDeWidget; initiallyOpen: boolean }) {
  const [loaded, setLoaded] = useState(initiallyOpen)
  return (
    <details open={initiallyOpen} className="group" onToggle={(event) => event.currentTarget.open && setLoaded(true)}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg/7 font-bold text-navy transition-colors hover:text-red [&::-webkit-details-marker]:hidden">
        {widget.title ?? labels[widget.type] ?? 'fussball.de'}
        <Icon name="keyboard_arrow_down" className="size-6 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-6">{loaded && <Frame widget={widget} />}</div>
    </details>
  )
}

// Noch kein Widget gepflegt: Zeile wie ein Akkordeon, aber ausgegraut und nicht aufklappbar
function Missing({ label }: { label: string }) {
  return (
    <div aria-disabled="true" className="flex cursor-not-allowed items-center justify-between gap-6 py-5 text-lg/7 font-bold text-navy/30 select-none">
      <span>
        {label}
        <span className="ml-3 text-xs font-semibold tracking-[0.15em] uppercase">Folgt</span>
      </span>
      <Icon name="keyboard_arrow_down" className="size-6 shrink-0" />
    </div>
  )
}

// Nachbau von fussball.de/widgets.js: iframe einsetzen, Höhe per postMessage nachführen.
// Das Skript selbst läuft nur beim ersten Seitenaufruf und fände bei Seitenwechseln ohne Neuladen nichts.
function Frame({ widget }: { widget: FussballDeWidget }) {
  const name = `${useId().replace(/[^a-zA-Z0-9]/g, '')}_fussballde_widget-${widget.id}`
  const [height, setHeight] = useState<number>()

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== ORIGIN) return
      if (event.data?.type === 'fussballde_widget:resize' && event.data.iframeName === name) setHeight(Number(event.data.height))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [name])

  return (
    <div className="relative">
      {!height && <p className="absolute inset-x-0 top-0 py-8 text-center text-sm text-slate-blue">Wird geladen …</p>}
      <iframe
        src={`${ORIGIN}/widget/${encodeURIComponent(widget.type)}/${encodeURIComponent(widget.id)}`}
        name={name}
        title={`${widget.title ?? labels[widget.type] ?? 'Widget'} von fussball.de`}
        className="relative block w-full border-0"
        style={{ height: height ?? 400 }}
        scrolling="no"
      />
    </div>
  )
}
