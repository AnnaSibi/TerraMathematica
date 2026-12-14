// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useState } from 'react'
import {
  TERRA_AUTHOR,
  TERRA_CHAPTER1,
  TERRA_CHAPTERS,
  TERRA_SERIES,
  TERRA_TALE,
} from '../terra/chapters'
import { publicUrl } from '../lib/publicUrl'
import { CAST_LABEL, CAST_ORDER, type CastId } from '../terra/story/cast'
import { useTerra } from '../terra/store'
import { useSession } from '../store/session'
import { Button } from './Button'

const LEVELS = [
  { name: 'Iwo', text: 'Maluje połowę reszty kafla i wchodzi na schody o długości 1/2^k drogi.' },
  { name: 'Maria', text: 'Kładzie na osi a_n = 1/2^n oraz b_n = 1/n i szuka najmniejszego n.' },
  { name: 'Jan', text: 'Wyznacza najmniejsze N dla ostrej nierówności 1/n < ε.' },
] as const

function startChapter(cast: CastId) {
  useTerra.getState().beginReading(cast)
  useSession.getState().enterTerra()
}

export function TerraLanding() {
  const enterTerra = useSession((s) => s.enterTerra)
  const [questUrls, setQuestUrls] = useState<string[]>([])
  const chapter1 = TERRA_CHAPTERS[0]
  const later = TERRA_CHAPTERS.slice(1)

  useEffect(() => {
    let cancelled = false
    void fetch(publicUrl('__dev-hosts'))
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { protocol?: string; port?: number; ips?: string[] } | null) => {
        if (cancelled || !data?.ips?.length) return
        const protocol = data.protocol ?? 'https'
        const port = data.port ?? 43141
        setQuestUrls(data.ips.map((ip) => `${protocol}://${ip}:${port}`))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const pageUrl =
    questUrls.length > 0 ? questUrls : [`${window.location.origin}${import.meta.env.BASE_URL}`]

  return (
    <div className="h-dvh overflow-y-auto bg-[#120e08] text-amber-50">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col px-5 py-6 sm:px-10">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.22em] text-amber-200/80">Edukacyjna gra VR</p>
            <h1 className="mt-1 font-serif text-4xl tracking-tight text-white sm:text-6xl">{TERRA_SERIES}</h1>
            <p className="mt-2 text-sm text-amber-100/90 sm:text-base">Autor: {TERRA_AUTHOR}</p>
            <p className="mt-1 max-w-xl text-sm text-amber-100/70">{TERRA_TALE}. Pięć rozdziałów, czytanych po kolei od pierwszej kwestii.</p>
          </div>
          <img
            src={publicUrl('wydzial-mechatroniki.png')}
            alt="Wydział Mechatroniki Politechniki Warszawskiej"
            className="h-9 w-auto max-w-[34vw] sm:h-14 sm:max-w-[220px]"
          />
        </header>

        <article className="mt-8 rounded-3xl border border-amber-300/45 bg-[#1a1408]/90 p-6 shadow-[0_0_40px_rgba(251,191,36,0.08)] sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-amber-200/90">Rozdział 1 z 5</p>
          <h2 className="mt-2 font-serif text-3xl text-white sm:text-5xl">{TERRA_CHAPTER1}</h2>
          <p className="mt-2 text-base text-amber-50/90">{chapter1?.title}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-amber-50/85">
            Wybierz rolę. Od razu widzisz pierwszą kwestię rozdziału 1 i czytasz ją na głos, zanim będzie quiz i sztafeta.
          </p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-3">
            {LEVELS.map((level) => (
              <li key={level.name} className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <p className="font-serif text-xl text-white">{level.name}</p>
                <p className="mt-1 text-sm leading-snug text-amber-100/75">{level.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2">
            {CAST_ORDER.map((cast) => (
              <Button
                key={cast}
                variant="gold"
                data-testid={`terra-start-${cast}`}
                onClick={() => startChapter(cast)}
              >
                {CAST_LABEL[cast].name} · {CAST_LABEL[cast].level}
              </Button>
            ))}
          </div>
          <Button className="mt-3" variant="outline" data-testid="terra-open-garden" onClick={() => enterTerra()}>
            Pokój czwórki
          </Button>
        </article>

        <section className="mt-8" aria-label="Rozdziały 2–5">
          <h2 className="text-xs uppercase tracking-[0.2em] text-amber-200/70">Kolejne rozdziały</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {later.map((chapter) => (
              <article
                key={chapter.id}
                data-testid={`terra-landing-chapter-${chapter.id}`}
                className="rounded-2xl border border-white/10 bg-black/20 p-4"
              >
                <p className="text-[11px] uppercase tracking-[0.16em] text-amber-200/60">
                  Rozdział {chapter.id} · w opowieści, po kolei
                </p>
                <h3 className="mt-1 font-serif text-xl text-white/90">{chapter.title}</h3>
              </article>
            ))}
          </div>
        </section>

        <aside className="mt-8 max-w-xl rounded-2xl border border-amber-300/25 bg-amber-300/8 px-4 py-3 text-sm leading-relaxed text-amber-50">
          <p className="text-[11px] uppercase tracking-[0.2em] text-amber-200/90">Quest 3 · HTTPS</p>
          <p className="mt-1">
            {questUrls.length > 0
              ? 'Ta sama sieć co komputer. W Meta Browser otwórz adres HTTPS, zaakceptuj certyfikat i naciśnij Wejdź do ogrodu, potem Wejdź do VR.'
              : 'Ten adres jest już na HTTPS. W Meta Browser otwórz go, wejdź do ogrodu i naciśnij Wejdź do VR. Lokalny serwer nie jest potrzebny.'}
          </p>
          <p className="mt-2 font-mono text-xs text-amber-100 sm:text-sm">{pageUrl.join('  ·  ')}</p>
        </aside>

        <footer className="mt-8 space-y-3 pb-10 text-sm text-amber-100/70">
          <p>
            Silnik (WebXR, scena, sterowanie, ładowanie modułów, narracja) pochodzi z{' '}
            <a className="text-amber-100 underline" href="https://github.com/AnnaSibi/MechanicsVR">
              MechanicsVR
            </a>
            . Kod na licencji AGPL-3.0-only. Lekcje w tym programie są matematyczne. To nie jest oficjalna wersja
            MechanicsVR.
          </p>
        </footer>
      </div>
    </div>
  )
}
