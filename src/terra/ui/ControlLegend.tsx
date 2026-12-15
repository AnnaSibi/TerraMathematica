// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useState } from 'react'

const HIDDEN = 'terra-legend-hidden'

export function ControlLegend() {
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(HIDDEN) === '1'
    } catch {
      return false
    }
  })
  if (hidden) {
    return (
      <button
        type="button"
        data-testid="terra-legend-show"
        className="pointer-events-auto fixed left-3 top-28 z-40 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs text-amber-50"
        onClick={() => {
          localStorage.setItem(HIDDEN, '0')
          setHidden(false)
        }}
      >
        Sterowanie
      </button>
    )
  }
  return (
    <aside
      data-testid="terra-legend"
      className="pointer-events-auto fixed left-3 top-28 z-40 w-64 rounded-2xl border border-white/15 bg-[#120e08]/90 p-3 text-xs leading-relaxed text-amber-50"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-serif text-sm text-white">Sterowanie</p>
        <button
          type="button"
          className="rounded-lg border border-white/20 px-2 py-1"
          onClick={() => {
            localStorage.setItem(HIDDEN, '1')
            setHidden(true)
          }}
        >
          Ukryj
        </button>
      </div>
      <p className="mt-2">Postać rusza od razu: strzałki albo WASD. Góra to krok, dół krok w tył, lewo i prawo obrót.</p>
      <p className="mt-2">Okno: kliknij je lub przejdź Tabem. Alt+strzałki przesuwa, Alt+Shift+strzałki zmienia rozmiar. Z Ctrl krok ma 4 piksele.</p>
    </aside>
  )
}
