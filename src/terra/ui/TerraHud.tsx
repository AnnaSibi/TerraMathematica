// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useState } from 'react'
import { useSession } from '../../store/session'
import { Button } from '../../ui/Button'
import type { DrumIndex } from '../drums'
import { nextChapter, TERRA_AUTHOR, TERRA_CHAPTERS, TERRA_SERIES, TERRA_TALE } from '../chapters'
import { detailText, objectiveText, phaseTitle } from '../game'
import { CHAMBER_MENU, chamberCode, chamberInfo } from '../math/chambers'
import { chapterBook, FINALE, quizFor } from '../story/book'
import { CAST_LABEL, CAST_ORDER, castLine, type CastId } from '../story/cast'
import { levelCaption } from '../story/narracja'
import { ControlLegend } from './ControlLegend'
import { FloatingPanel } from './FloatingPanel'
import { PhoneMove } from './PhoneMove'
import { interactReadout, interactsFor, type InteractId } from '../story/interact'
import { STATIONS, nearStation, stationOptions } from '../story/stations'
import { canAdvanceBeat, canAnswerLine, canGoBack, canPerformDuty, currentBeat, gatePending, lineChoices, lineQuizPending, nearSpot, teamScore, waitingLabel, type StoryState } from '../story/play'
import { TELEPORTERS } from '../scene/teleporters'
import type { RoundId } from '../story/relayBook'
import { FormulaText } from './FormulaText'
import { relayCode } from '../story/relayBook'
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
  const chosen = useTerra((s) => s.chosen)
  const beginReading = useTerra((s) => s.beginReading)
  const pickCast = useTerra((s) => s.pickCast)
  const openTable = useTerra((s) => s.openTable)
  const joinTable = useTerra((s) => s.joinTable)
  const openSolo = useTerra((s) => s.openSolo)
  const join = useTerra((s) => s.join)
  const table = useTerra((s) => s.table)
  const openStoryChapter = (chapter: RoundId) => {
    beginReading(chosen ?? 'euklides')
    useTerra.getState().storyAct({ type: 'goto-chapter', chapter })
  }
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
      {table && <ControlLegend />}

      {table ? (
        panel ? <TablePanel /> : null
      ) : inChamber && chamber.id != null ? (
        panel ? <ChamberPanel /> : null
      ) : game.phase === 'lobby' && panel ? (
        <FloatingPanel id="wejscie" title="Wejście do opowieści" testId="terra-window-wejscie">
            <p className="mt-2 text-sm leading-relaxed text-amber-50/90">
              Wybierz rolę. Od razu czytasz pierwszą kwestię rozdziału 1, zanim będzie quiz i sztafeta.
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
                  onClick={() => openStoryChapter(chapter.id as RoundId)}
                >
                  {chapter.id}. {chapter.title}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm text-amber-100">
              Każda rola zaczyna od pierwszej kwestii. W czwórce ta sama kwestia jest u wszystkich. Euklides może czytać dalej, gdy kogoś nie ma.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CAST_ORDER.map((cast) => (
                <Button
                  key={cast}
                  size="sm"
                  variant={chosen === cast ? 'gold' : 'outline'}
                  data-testid={`terra-cast-${cast}`}
                  onClick={() => pickCast(cast)}
                >
                  {CAST_LABEL[cast].name} · {CAST_LABEL[cast].level}
                </Button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button data-testid="terra-open-table" onClick={() => openTable()} disabled={!chosen}>
                Załóż pokój czwórki
              </Button>
              <Button variant="outline" data-testid="terra-join-table" onClick={() => joinTable()} disabled={!chosen}>
                Dołącz do czwórki
              </Button>
              <Button variant="outline" data-testid="terra-solo-story" onClick={() => openSolo()}>
                Czytam sam
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button data-testid="terra-solo" onClick={() => beginReading()}>
                Zacznij opowieść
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
        </FloatingPanel>
      ) : (
        <div>
          {panel ? (
          <FloatingPanel id="zadania" title={phaseTitle(game)} testId="terra-window-zadania">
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
          </FloatingPanel>
          ) : null}
        </div>
      )}
    </div>
  )
}

function seatedCount(seats: Partial<Record<CastId, string>>): number {
  return CAST_ORDER.filter((cast) => seats[cast]).length
}

function Minimap({ story, self }: { story: StoryState; self: CastId | null }) {
  const place = (x: number, z: number) => ({
    left: `${50 + (x / 7) * 40}%`,
    top: `${50 - ((z - 2.2) / 7) * 40}%`,
  })
  return (
    <div className="relative mt-3 h-28 rounded-2xl border border-white/15 bg-black/30" data-testid="terra-minimap">
      {TELEPORTERS.map((pad) => (
        <span key={pad.chamber} className="absolute h-1.5 w-1.5 bg-white/70" style={place(pad.x, pad.z)} />
      ))}
      {CAST_ORDER.map((cast) => (
        <span
          key={cast}
          className="absolute h-2.5 w-2.5 rounded-full"
          style={{ ...place(story.places[cast].x, story.places[cast].z), background: cast === self ? '#9be7ff' : '#e2b657' }}
          title={CAST_LABEL[cast].name}
        />
      ))}
    </div>
  )
}

function TablePanel() {
  const table = useTerra((state) => state.table)
  const pickCast = useTerra((state) => state.pickCast)
  const openTable = useTerra((state) => state.openTable)
  const joinTable = useTerra((state) => state.joinTable)
  const storyAct = useTerra((state) => state.storyAct)
  const eyes = useTerra((state) => state.eyes)
  const setEyes = useTerra((state) => state.setEyes)
  const roomCode = useTerra((state) => state.roomCode)
  const joinDraft = useTerra((state) => state.joinDraft)
  const setDraft = useTerra((state) => state.setDraft)
  const [relayDraft, setRelayDraft] = useState('')
  if (!table) return null
  const story = table.story
  const full = seatedCount(table.seats) === 4
  const book = chapterBook(story.chapter)
  const mine = table.self
  const solvers = ['iwo', 'maria', 'jan'] as const
  const quizCast = story.solo
    ? solvers.find((cast) => !story.quizDone[cast]) ?? null
    : mine && mine !== 'euklides' && !story.quizDone[mine]
      ? mine
      : null
  const relayCast = solvers[story.relayTurn]
  return (
    <FloatingPanel id="opowiesc" title="Czwórka przy Złotej Bramie" testId="terra-window-opowiesc">
        <p className="mt-1 text-sm text-amber-100/90">
          {roomCode ? `Kod pokoju ${roomCode}. ` : ''}
          {table.notice}
        </p>
        <ScoreLine story={story} />
        <p className="text-xs text-amber-100/70">Przed plusem punkty opowieści, po plusie zadania dodatkowe.</p>
        <PhoneMove active />
        <Button size="sm" variant="outline" className="mt-2" data-testid="terra-eyes" onClick={() => setEyes(!eyes)}>
          {eyes ? 'Widok zza ramienia' : 'Widok z oczu'}
        </Button>
        <Minimap story={story} self={mine} />
        {mine && story.visits[mine] != null && story.phase !== 'chamber' && (
          <Button className="mt-3" data-testid="terra-return" onClick={() => storyAct({ type: 'visit', chamber: null })}>
            Wróć na scenę
          </Button>
        )}
        {mine &&
          TELEPORTERS.filter((pad) => nearSpot(story.places[mine], pad, 1.15)).map((pad) => (
            <Button
              key={pad.chamber}
              className="mt-3"
              data-testid={`terra-enter-${pad.chamber}`}
              onClick={() => storyAct({ type: 'visit', chamber: pad.chamber })}
            >
              Wejdź: {pad.name}. {pad.concept}
            </Button>
          ))}
        {mine &&
          STATIONS.filter((station) => nearStation(story.places[mine], station)).map((station) => (
            <div key={station.id} className="mt-3 rounded-2xl border border-amber-200/50 p-3" data-testid={`terra-station-${station.id}`}>
              <p className="text-sm text-white">{station.title}</p>
              {station.tasks.map((task) => (
                <div key={task.id} className="mt-2">
                  <p className="text-sm">{task.prompt}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {stationOptions(task).map((option) => (
                      <Button
                        key={option}
                        size="sm"
                        variant="outline"
                        onClick={() => storyAct({ type: 'station', id: task.id, answer: option })}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        <div className="mt-2 flex flex-wrap gap-1" data-testid="terra-chapters">
          {([1, 2, 3, 4, 5] as const).map((id) => (
            <Button
              key={id}
              size="sm"
              variant={story.chapter === id ? 'gold' : 'outline'}
              data-testid={`terra-goto-${id}`}
              onClick={() => storyAct({ type: 'goto-chapter', chapter: id })}
            >
              {id}
            </Button>
          ))}
        </div>
        {story.phase === 'scene' && <FormulaBench story={story} onSet={(id, value) => storyAct({ type: 'set-interact', id, value })} onSolve={(id) => storyAct({ type: 'solve-interact', id })} />}
        {story.solo ? (
          <p className="mt-2 text-sm" data-testid="terra-roster">
            Czytasz sam{mine ? ` jako ${CAST_LABEL[mine].name}` : ''}. Przechodzisz wszystkie kwestie.
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm" data-testid="terra-roster">
            {CAST_ORDER.map((cast) => (
              <li key={cast}>
                {castLine(cast)} — {table.seats[cast] ? 'w pokoju' : 'wolne'}
                {mine === cast ? ' · to Ty' : ''}
              </li>
            ))}
          </ul>
        )}
        {!roomCode && !story.solo && (
          <div className="mt-3 flex flex-wrap gap-2">
            {CAST_ORDER.map((cast) => (
              <Button
                key={cast}
                size="sm"
                variant={mine === cast ? 'gold' : 'outline'}
                data-testid={`terra-cast-${cast}`}
                onClick={() => pickCast(cast)}
              >
                {CAST_LABEL[cast].name}
              </Button>
            ))}
            <Button size="sm" data-testid="terra-open-table" onClick={() => openTable()} disabled={!mine}>
              Załóż pokój
            </Button>
          </div>
        )}
        {!table.host && (
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              joinTable()
            }}
          >
            <input
              value={joinDraft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="kod pokoju"
              className="h-10 w-32 rounded-xl border border-white/20 bg-black/30 px-3 font-mono uppercase text-white"
              aria-label="Kod pokoju czwórki"
            />
            <Button type="submit" size="sm" variant="gold">
              Dołącz jako {mine ? CAST_LABEL[mine].name : '…'}
            </Button>
          </form>
        )}
        {!story.solo && !full && <p className="mt-3 text-sm">W pokoju jest {seatedCount(table.seats)} z 4. Kwestia jest na ekranie. Euklides może czytać dalej, gdy kogoś nie ma.</p>}
        {story.phase === 'scene' && (
          <NarrationLine
            story={story}
            mine={mine}
            onSay={() => storyAct({ type: 'next' })}
            onBack={() => storyAct({ type: 'back' })}
            onPick={(text) => storyAct({ type: 'pick-line', text })}
            onDuty={() => storyAct({ type: 'duty' })}
          />
        )}
        {(story.phase === 'quiz' || story.phase === 'relay') && mine && (
          <Button className="mt-3" variant="outline" data-testid="terra-back" disabled={!canGoBack(story, mine)} onClick={() => storyAct({ type: 'back' })}>
            Wstecz
          </Button>
        )}
        {story.phase === 'scene' && (
          <p className="mt-3 text-sm text-amber-100/80">
            Kwestię czyta na głos osoba przy swoim imieniu. Czasem najpierw wybiera ją spośród trzech zdań. Wstecz cofa jedną kwestię: naciska je właściciel tamtej kwestii albo Euklides. Na pierwszej kwestii rozdziału wstecz jest wyłączone.
          </p>
        )}
        {(full || story.solo) && story.phase === 'quiz' && quizCast && (
          <QuizForm key={quizCast} cast={quizCast} chapter={story.chapter} onSubmit={(picks) => storyAct({ type: 'quiz', picks })} />
        )}
        {(full || story.solo) && story.phase === 'quiz' && !quizCast && (
          <p className="mt-3 text-sm">{waitingLabel(story)}</p>
        )}
        {(full || story.solo) && story.phase === 'relay' && (story.solo || mine === relayCast) && (
          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              storyAct({ type: 'relay', value: Number(relayDraft) })
            }}
          >
            <p className="w-full text-sm leading-relaxed">{relayCast === 'iwo' || relayCast === 'maria' || relayCast === 'jan' ? `${CAST_LABEL[relayCast].name}. ` : ''}{book.relay[story.relayTurn]}</p>
            <input
              value={relayDraft}
              onChange={(event) => setRelayDraft(event.target.value.replace(/\D/g, '').slice(0, 4))}
              inputMode="numeric"
              aria-label="Wynik sztafety"
              data-testid="terra-relay-input"
              className="h-10 w-24 rounded-xl border border-white/20 bg-black/30 px-3 font-mono text-white"
            />
            <Button type="submit" size="sm" variant="gold">
              Złóż wynik
            </Button>
          </form>
        )}
        {(full || story.solo) && story.phase === 'relay' && !story.solo && mine !== relayCast && (
          <p className="mt-3 text-sm">{waitingLabel(story)}</p>
        )}
        {(full || story.solo) && story.phase === 'chamber' && (
          <p className="mt-3 text-sm">
            {chamberInfo(book.chambers[story.chamberStep]).name}. {waitingLabel(story)}
          </p>
        )}
        {(full || story.solo) && story.phase === 'finale' && <p className="mt-3 text-sm leading-relaxed">{FINALE}</p>}
        {story.note && <p className="mt-2 text-sm text-white">{story.note}</p>}
        {(mine === 'euklides' || story.solo) && <GuideList story={story} />}
    </FloatingPanel>
  )
}

const SPEAKER_COLOR: Record<string, string> = {
  Narrator: '#f6edd8',
  Euklides: '#f0d78c',
  Iwo: '#f0a0c0',
  Maria: '#8fd4ff',
  Jan: '#e7b84a',
}

function ScoreLine({ story }: { story: StoryState }) {
  return (
    <p className="mt-2 text-sm" data-testid="terra-score">
      Iwo {story.scores.iwo}+{story.bonus.iwo} · Maria {story.scores.maria}+{story.bonus.maria} · Jan {story.scores.jan}+{story.bonus.jan} · Euklides {story.scores.euklides}+{story.bonus.euklides} · razem {teamScore(story)}
    </p>
  )
}

function FormulaBench({
  story,
  onSet,
  onSolve,
}: {
  story: StoryState
  onSet: (id: InteractId, value: number) => void
  onSolve: (id: InteractId) => void
}) {
  const specs = interactsFor(story.chapter, story.scene)
  if (specs.length === 0) return null
  return (
    <div className="mt-3 space-y-3" data-testid="terra-interact">
      {specs.map((spec) => {
        const value = story.interact[spec.id] ?? spec.min
        return (
          <div key={spec.id} className="rounded-2xl border border-white/10 p-3">
            <p className="text-sm text-white">{spec.title}</p>
            <p className="mt-1 font-mono text-sm text-amber-100">{interactReadout(spec.id, value)}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => onSet(spec.id, value - 1)} aria-label={`${spec.id} mniej`}>
                −
              </Button>
              <Button size="sm" variant="outline" onClick={() => onSet(spec.id, value + 1)} aria-label={`${spec.id} więcej`}>
                +
              </Button>
              <Button size="sm" variant="gold" data-testid={`terra-solve-${spec.id}`} onClick={() => onSolve(spec.id)}>
                Sprawdź
              </Button>
            </div>
            <p className="mt-1 text-xs text-amber-100/70">{spec.hint}</p>
          </div>
        )
      })}
    </div>
  )
}

function NarrationLine({
  story,
  mine,
  onSay,
  onBack,
  onPick,
  onDuty,
}: {
  story: StoryState
  mine: CastId | null
  onSay: () => void
  onBack: () => void
  onPick: (text: string) => void
  onDuty: () => void
}) {
  const beat = currentBeat(story)
  const book = chapterBook(story.chapter)
  if (!beat || !mine) return null
  const pending = lineQuizPending(story)
  const duty = gatePending(story) && (beat.gate === 'walk' || beat.gate === 'find')
  const owns = canAdvanceBeat(story, mine) && (story.solo || mine === beat.owner)
  const skip = canAdvanceBeat(story, mine) && mine === 'euklides' && mine !== beat.owner && !story.solo
  const choosing = pending && canAnswerLine(story, mine)
  const doing = duty && canPerformDuty(story, mine)
  const dim = !canAdvanceBeat(story, mine) && !choosing && !doing
  const back = canGoBack(story, mine)
  return (
    <div className={`mt-3 rounded-2xl border p-3 ${dim ? 'border-white/10 opacity-70' : 'border-amber-200/60'}`} data-testid="terra-beat">
      <p className="text-xs uppercase tracking-wide" style={{ color: SPEAKER_COLOR[beat.speaker] ?? '#f6edd8' }}>
        Rozdział {story.chapter}. {book.title} · {beat.speaker}
        {beat.speaker === 'Narrator' ? ' · czyta Euklides' : ''}
      </p>
      {beat.levels.length > 0 && (
        <p className="mt-1 text-xs text-amber-100" data-testid="terra-level">
          {levelCaption(beat)}
        </p>
      )}
      {choosing ? (
        <div className="mt-2 space-y-2" data-testid="terra-line-quiz">
          <p className="text-sm text-amber-100">Wybierz zdanie, które pada w tej chwili.</p>
          {lineChoices(story).map((option, index) => (
            <button
              key={option}
              type="button"
              data-testid={`terra-line-option-${index}`}
              className="block w-full rounded-xl border border-amber-200/40 px-3 py-2 text-left text-sm leading-snug text-white"
              onClick={() => onPick(option)}
            >
              <FormulaText as="span" display={option} />
            </button>
          ))}
        </div>
      ) : duty ? (
        <p className="mt-2 text-sm text-amber-100" data-testid="terra-duty">
          {beat.gate === 'find' ? 'Znajdź złoty artefakt na scenie i stań przy nim.' : 'Podejdź do niebieskiego znacznika na scenie.'}
          {' '}Kwestia odblokuje się na miejscu.
        </p>
      ) : pending ? (
        <p className="mt-2 text-sm text-amber-100/80">{waitingLabel(story)}</p>
      ) : (
        <FormulaText
          display={beat.display}
          className={`mt-2 max-h-[28vh] overflow-y-auto text-lg leading-relaxed ${dim ? 'text-amber-100/70' : 'text-white'}`}
        />
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" data-testid="terra-back" disabled={!back} onClick={onBack}>
          Wstecz
        </Button>
        {doing && (
          <Button
            className="h-12 px-5"
            data-testid="terra-duty-done"
            onClick={onDuty}
          >
            Jestem na miejscu
          </Button>
        )}
        {owns && (
          <Button className="h-12 px-5" data-testid="terra-next-scene" onClick={onSay}>
            Powiedziane
          </Button>
        )}
        {skip && (
          <Button size="sm" variant="outline" data-testid="terra-skip-beat" onClick={onSay}>
            Pomiń
          </Button>
        )}
      </div>
    </div>
  )
}

function QuizForm({
  cast,
  chapter,
  onSubmit,
}: {
  cast: 'iwo' | 'maria' | 'jan'
  chapter: 1 | 2 | 3 | 4 | 5
  onSubmit: (picks: ['A' | 'B' | 'C', 'A' | 'B' | 'C']) => void
}) {
  const items = quizFor(chapter, cast)
  const [first, setFirst] = useState<'A' | 'B' | 'C' | ''>('')
  const [second, setSecond] = useState<'A' | 'B' | 'C' | ''>('')
  return (
    <form
      className="mt-3 space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (first && second) onSubmit([first, second])
      }}
    >
      <p className="text-xs uppercase tracking-wide text-amber-200">{castLine(cast)}</p>
      {items.map((item, index) => (
        <fieldset key={item.prompt} className="space-y-1">
          <legend className="text-sm">{item.prompt}</legend>
          {item.options.map((option, optionIndex) => {
            const letter = (['A', 'B', 'C'] as const)[optionIndex]
            const selected = (index === 0 ? first : second) === letter
            return (
              <label key={letter} className="flex gap-2 text-sm">
                <input
                  type="radio"
                  name={`q-${index}`}
                  checked={selected}
                  onChange={() => (index === 0 ? setFirst(letter) : setSecond(letter))}
                />
                {letter}. {option}
              </label>
            )
          })}
        </fieldset>
      ))}
      <Button type="submit" size="sm" variant="gold" data-testid="terra-quiz-submit">
        Złóż odpowiedzi
      </Button>
    </form>
  )
}

function GuideList({ story }: { story: StoryState }) {
  const book = chapterBook(story.chapter)
  const relay = relayCode(story.chapter)
  return (
    <div className="mt-3 border-t border-white/10 pt-3 text-sm" data-testid="terra-guide">
      <p className="text-amber-200">Klucz Euklidesa</p>
      {story.guide.slice(-8).map((note, index) => (
        <p key={`${note.cast}-${index}`} className="mt-1">
          {CAST_LABEL[note.cast].name} złożył {note.given}. {note.ok ? 'Dobrze.' : 'Źle.'} Poprawnie: {note.key}. {note.why}
        </p>
      ))}
      {story.phase === 'relay' && (
        <p className="mt-2">Kod rundy z książeczki: [{relay.join(', ')}]. Teraz krok {story.relayTurn + 1}: {book.relayWhy[story.relayTurn]}</p>
      )}
      {story.phase === 'chamber' && (
        <p className="mt-2">
          Kod komnaty {chamberInfo(book.chambers[story.chamberStep]).name}: [
          {chamberCode(book.chambers[story.chamberStep]).join(', ')}]. To inny kod niż runda.
        </p>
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
    <FloatingPanel id="komnata" title={info.name} testId="terra-window-komnata">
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
    </FloatingPanel>
  )
}
