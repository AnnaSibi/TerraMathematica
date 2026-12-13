// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useState } from 'react'
import { useSession } from '../../store/session'
import { Button } from '../../ui/Button'
import type { DrumIndex } from '../drums'
import { nextChapter, TERRA_AUTHOR, TERRA_CHAPTERS, TERRA_SERIES, TERRA_TALE } from '../chapters'
import { detailText, objectiveText, phaseTitle } from '../game'
import { CHAMBER_MENU, chamberInfo } from '../math/chambers'
import { lineAt, SPEAKER_LABEL } from '../narration/lines'
import { playLine } from '../narration/play'
import { useTerra } from '../store'
import { taskList } from '../tasks'
import { type ViewId } from '../views'
import { enterTerraVR } from '../xr'

const VIEW_LABEL: Record<Exclude<ViewId, 'komnata'>, string> = {
  ogrod: 'Ogród',
  kafel: 'Kafel',
  schody: 'Schody',
  os: 'Oś',
  jan: 'Jan',
  brama: 'Brama',
}

const GARDEN_VIEWS = (Object.keys(VIEW_LABEL) as Exclude<ViewId, 'komnata'>[])

function digitTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
}

export function TerraHud() {
  const game = useTerra((s) => s.game)
  const chamber = useTerra((s) => s.chamber)
  const drumFocus = useTerra((s) => s.drumFocus)
  const act = useTerra((s) => s.act)
  const chamberAct = useTerra((s) => s.chamberAct)
  const setView = useTerra((s) => s.setView)
  const sound = useTerra((s) => s.sound)
  const setSound = useTerra((s) => s.setSound)
  const roomCode = useTerra((s) => s.roomCode)
  const link = useTerra((s) => s.link)
  const joinDraft = useTerra((s) => s.joinDraft)
  const setDraft = useTerra((s) => s.setDraft)
  const startSolo = useTerra((s) => s.startSolo)
  const host = useTerra((s) => s.host)
  const join = useTerra((s) => s.join)
  const pick = useTerra((s) => s.pick)
  const line = lineAt(game.beat, game.lineIndex)
  const [vrError, setVrError] = useState<string | null>(null)
  const [panel, setPanel] = useState(true)
  const [roomsOpen, setRoomsOpen] = useState(false)
  const ahead = game.phase === 'opened' ? nextChapter(1) : undefined
  const inChamber = chamber.id != null
  const focus: DrumIndex = inChamber ? chamber.focus : drumFocus

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (digitTarget(event.target)) return
      const typing = inChamber || game.phase === 'gate'
      if (!typing) return
      const send = inChamber ? chamberAct : act
      if (event.key >= '0' && event.key <= '9' && !event.shiftKey) {
        event.preventDefault()
        send(`drum-${focus}-digit-${event.key}`)
        return
      }
      if (event.key === 'Backspace') {
        event.preventDefault()
        send(`drum-${focus}-back`)
        return
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        const next = (focus + (event.key === 'ArrowRight' ? 1 : 2)) % 3
        send(`drum-focus-${next}`)
        return
      }
      if (!inChamber) return
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        chamberAct(event.key === 'ArrowDown' ? 'along-p1' : 'along-m1')
        return
      }
      if (event.shiftKey && event.code === 'Digit1') chamberAct('lupa-1')
      if (event.shiftKey && event.code === 'Digit2') chamberAct('lupa-10')
      if (event.shiftKey && event.code === 'Digit3') chamberAct('lupa-100')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [act, chamberAct, focus, game.phase, inChamber])

  useEffect(() => {
    if (!line) return
    const audio = playLine(line, sound)
    return () => audio?.pause()
  }, [line, sound])

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <header className="pointer-events-auto flex flex-wrap items-center gap-2 bg-[#1a1408]/75 px-3 py-2 text-amber-50">
        <Button variant="ghost" size="sm" data-testid="terra-back" onClick={() => useSession.getState().exitTerra()}>
          Rozdziały
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] uppercase tracking-[0.16em] text-amber-200/80">{TERRA_SERIES}</p>
          <p className="truncate font-serif text-lg text-white">{TERRA_TALE}</p>
        </div>
        <p className="hidden text-xs text-amber-100/80 sm:block">{TERRA_AUTHOR}</p>
        {roomCode && (
          <p className="font-mono text-2xl tracking-[0.28em] text-amber-200" data-testid="terra-room-code">
            {roomCode}
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setVrError(null)
            void enterTerraVR().catch(() => {
              setVrError('WebXR niedostępne tutaj. Na Quest 3 otwórz ten adres HTTPS w Meta Browser.')
            })
          }}
        >
          Wejdź do VR
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setSound(!sound)}>
          {sound ? 'Slot audio' : 'Audio wyłączone'}
        </Button>
      </header>
      <div className="pointer-events-auto flex flex-wrap gap-1 px-3 pt-2">
        {inChamber ? (
          <button
            type="button"
            className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs text-white"
            onClick={() => chamberAct('leave-chamber')}
          >
            Ogród
          </button>
        ) : (
          GARDEN_VIEWS.map((id) => (
            <button
              key={id}
              type="button"
              data-testid={`terra-view-${id}`}
              className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs text-white"
              onClick={() => {
                setPanel(false)
                setView(id)
              }}
            >
              {VIEW_LABEL[id]}
            </button>
          ))
        )}
        {!inChamber && (
          <button
            type="button"
            data-testid="terra-view-auto"
            className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs text-white"
            onClick={() => setView(null)}
          >
            Kadr zadania
          </button>
        )}
        <button
          type="button"
          data-testid="terra-rooms"
          className="rounded-full border border-amber-200/50 bg-black/35 px-3 py-1 text-xs text-white"
          onClick={() => setRoomsOpen((open) => !open)}
        >
          {roomsOpen ? 'Zwiń komnaty' : 'Komnaty'}
        </button>
        <button
          type="button"
          data-testid="terra-panel"
          className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs text-white"
          onClick={() => setPanel((open) => !open)}
        >
          {panel ? 'Zwiń panel' : 'Pokaż zadania'}
        </button>
      </div>
      {roomsOpen && (
        <div className="pointer-events-auto mx-3 mt-2 max-h-[40vh] overflow-y-auto rounded-2xl border border-amber-200/30 bg-[#1a1408]/90 p-3 text-amber-50">
          {CHAMBER_MENU.map((group) => (
            <div key={group.chapter} className="mb-2">
              <p className="text-[11px] uppercase tracking-wide text-amber-200/80">
                Rozdział {group.chapter}. {group.title}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {group.ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`terra-room-${id}`}
                    className="rounded-full border border-amber-200/40 px-3 py-1 text-xs text-white"
                    onClick={() => {
                      setRoomsOpen(false)
                      chamberAct(`chamber-${id}`)
                    }}
                  >
                    {chamberInfo(id).name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {vrError && <p className="pointer-events-none px-3 pt-1 text-sm text-amber-100">{vrError}</p>}

      {inChamber && chamber.id != null ? (
        panel ? <ChamberPanel /> : null
      ) : game.phase === 'lobby' && panel ? (
        <div className="pointer-events-none flex flex-1 items-start justify-center p-4">
          <section className="pointer-events-auto w-full max-w-xl rounded-3xl border border-amber-200/30 bg-[#1a1408]/88 p-5 text-amber-50 shadow-2xl">
            <h2 className="font-serif text-3xl text-white">Rozdział 1</h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-50/90">
              Solo: jedna osoba przechodzi Iwa, Marię i Jana. We dwoje, także z dwóch miejsc w sieci: dziecko
              gra Iwa, rodzic Marię, a Jana potwierdzacie oboje. Kod pokoju łączy gogle przez PeerJS.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TERRA_CHAPTERS.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  data-testid={`terra-chapter-${chapter.id}`}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    chapter.available ? 'border-amber-200/70 text-white' : 'border-white/15 text-amber-100/60'
                  }`}
                  onClick={() => pick(chapter.id)}
                >
                  {chapter.id}. {chapter.available ? 'otwarty' : 'wkrótce'}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button data-testid="terra-solo" onClick={() => startSolo()}>
                Gram sam
              </Button>
              <Button variant="outline" data-testid="terra-host-child" onClick={() => host('child')}>
                Jestem dzieckiem
              </Button>
              <Button variant="outline" data-testid="terra-host-parent" onClick={() => host('parent')}>
                Jestem rodzicem
              </Button>
            </div>
            <form
              className="mt-4 flex flex-wrap items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                join()
              }}
            >
              <input
                data-testid="terra-code-input"
                value={joinDraft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={8}
                placeholder="kod pokoju"
                className="h-10 w-36 rounded-xl border border-white/20 bg-black/30 px-3 font-mono uppercase text-white"
                aria-label="Kod pokoju"
              />
              <Button type="submit" variant="gold" data-testid="terra-join">
                Dołącz
              </Button>
            </form>
            {roomCode && (
              <p className="mt-4 font-mono text-3xl tracking-[0.3em] text-amber-200">{roomCode}</p>
            )}
            <p className="mt-2 text-sm text-amber-100/80" data-testid="terra-link">
              {link.broker}. Druga osoba: {link.partner}. {link.note}
            </p>
            {game.feedback && (
              <p className="mt-2 text-sm text-white" data-testid="terra-feedback">
                {game.feedback}
              </p>
            )}
            <p className="mt-4 text-sm text-amber-100/80">Komnaty Korytarza Granic są zakończeniami rozdziałów. Otworzysz je z przycisku Komnaty.</p>
          </section>
        </div>
      ) : (
        <div className="mt-auto pointer-events-none p-3">
          {panel ? (
          <section className="pointer-events-auto max-h-[46vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#120e08]/88 p-4 text-amber-50">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl text-white" data-testid="terra-phase" data-phase={game.phase}>
                {phaseTitle(game)}
              </h2>
              <p className="font-mono text-sm text-amber-200" data-testid="terra-drums">
                [{game.drums.join(', ')}]
              </p>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-amber-50/90">{objectiveText(game)}</p>
            <p className="mt-2 font-mono text-sm leading-relaxed text-amber-100" data-testid="terra-detail">
              {detailText(game)}
            </p>
            {game.feedback && (
              <p className="mt-2 text-sm text-white" data-testid="terra-feedback">
                {game.feedback}
              </p>
            )}
            {line && (
              <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed" data-testid="terra-line">
                <span className="text-amber-200">{SPEAKER_LABEL[line.speaker]}. </span>
                {line.text}
              </p>
            )}
            {ahead && (
              <p className="mt-2 text-sm text-amber-100" data-testid="terra-next">
                Rozdział {ahead.id}. {ahead.title} — w przygotowaniu.
              </p>
            )}
            {roomCode && (
              <p className="mt-2 text-xs text-amber-100/80">
                Pokój {roomCode}. {link.broker}. Druga osoba: {link.partner}. {link.note}
              </p>
            )}
            {(game.phase === 'gate' || game.phase === 'opened') && (
              <DrumFields
                drums={game.drums}
                focus={drumFocus}
                onFocus={(index) => act(`drum-focus-${index}`)}
                onSet={(index, value) => act(`drum-${index}-set-${value}`)}
              />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {taskList(game).map((task) => (
                <Button key={task.id} size="sm" variant="gold" data-testid={`terra-act-${task.id}`} onClick={() => act(task.id)}>
                  {task.label}
                </Button>
              ))}
            </div>
          </section>
          ) : null}
        </div>
      )}
    </div>
  )
}

function DrumFields({
  drums,
  focus,
  onFocus,
  onSet,
}: {
  drums: [number, number, number]
  focus: DrumIndex
  onFocus: (index: DrumIndex) => void
  onSet: (index: DrumIndex, value: number) => void
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {drums.map((value, index) => {
        const drum = index as DrumIndex
        return (
          <label key={drum} className="flex items-center gap-1 text-xs text-amber-100">
            {`K${drum + 1}`}
            <input
              data-testid={`terra-drum-input-${drum}`}
              inputMode="numeric"
              value={value === 0 ? '' : String(value)}
              placeholder="0"
              aria-label={`Bęben K${drum + 1}`}
              onFocus={() => onFocus(drum)}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, 4)
                onSet(drum, digits === '' ? 0 : Number(digits))
              }}
              className={`h-10 w-20 rounded-xl border bg-black/30 px-2 font-mono text-base text-white ${
                focus === drum ? 'border-amber-200' : 'border-white/20'
              }`}
            />
          </label>
        )
      })}
    </div>
  )
}

function ChamberPanel() {
  const chamber = useTerra((state) => state.chamber)
  const chamberAct = useTerra((state) => state.chamberAct)
  if (chamber.id == null) return null
  const info = chamberInfo(chamber.id)
  return (
    <div className="pointer-events-none mt-auto p-3">
      <section className="pointer-events-auto max-h-[34vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#120e08]/88 p-4 text-amber-50">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl text-white" data-testid="terra-chamber-title">
            {info.name}
          </h2>
          <p className="font-mono text-sm text-amber-200" data-testid="terra-drums">
            [{chamber.drums.join(', ')}]
          </p>
        </div>
        <p className="mt-1 text-sm leading-relaxed">{info.euclid}</p>
        {info.tasks.map((task) => (
          <p key={task.role} className="mt-2 text-sm leading-relaxed">
            <span className="text-amber-200">
              {task.role} · {task.level}.{' '}
            </span>
            {task.text}
          </p>
        ))}
        <DrumFields
          drums={chamber.drums}
          focus={chamber.focus}
          onFocus={(index) => chamberAct(`drum-focus-${index}`)}
          onSet={(index, value) => chamberAct(`drum-${index}-set-${value}`)}
        />
        {chamber.feedback && (
          <p className="mt-2 text-sm text-white" data-testid="terra-feedback">
            {chamber.feedback}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-amber-100/80">
          Cyfry wpisują aktywny bęben. Strzałki w lewo i w prawo zmieniają bęben. Strzałki w górę i w dół oraz kółko myszy
          przesuwają wzdłuż korytarza. Shift+1, Shift+2 i Shift+3 ustawiają lupę ×1, ×10 i ×100. W VR jest klawiatura przy bębnach.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="gold" data-testid="terra-open-chamber" onClick={() => chamberAct('open-chamber')}>
            Otwórz
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('along-m10')}>
            −10 słupków
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('along-p10')}>
            +10 słupków
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('lupa-1')}>
            lupa ×1
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('lupa-10')}>
            lupa ×10
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('lupa-100')}>
            lupa ×100
          </Button>
          <Button size="sm" variant="outline" onClick={() => chamberAct('leave-chamber')}>
            Ogród
          </Button>
        </div>
      </section>
    </div>
  )
}
