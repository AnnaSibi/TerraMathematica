// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Text } from '@react-three/drei'
import { useXR } from '@react-three/xr'
import { useState } from 'react'
import { FONT } from '../../lab/font'
import type { GameState } from '../game'
import { ROOM_ALPHABET } from '../roomCode'
import { chapterBook, quizFor, type Choice } from '../story/book'
import { beatShown, levelCaption } from '../story/narracja'
import { interactsFor } from '../story/interact'
import { canAdvanceBeat, canAnswerLine, canGoBack, canPerformDuty, currentBeat, gatePending, lineChoices, lineQuizPending, teamScore } from '../story/play'
import type { RoundId } from '../story/relayBook'
import { shownLine } from '../story/wzory'
import { CAST_ORDER, castLine, type CastId } from '../story/cast'
import { waitingLabel } from '../story/play'
import { useTerra } from '../store'
import { taskList } from '../tasks'

function PlateButton({
  label,
  position,
  onPress,
  width = 1.08,
}: {
  label: string
  position: [number, number, number]
  onPress: () => void
  width?: number
}) {
  return (
    <group position={position}>
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onPress()
        }}
      >
        <boxGeometry args={[width, 0.16, 0.04]} />
        <meshStandardMaterial color="#243256" emissive="#c9a15b" emissiveIntensity={0.18} />
      </mesh>
      <Text
        position={[0, 0, 0.03]}
        font={FONT}
        fontSize={0.048}
        color="#f6edd8"
        anchorX="center"
        anchorY="middle"
        maxWidth={width - 0.06}
        raycast={() => null}
      >
        {label}
      </Text>
    </group>
  )
}

export function TaskTablet({ game }: { game: GameState }) {
  const inXR = useXR((state) => state.session != null)
  const act = useTerra((s) => s.act)
  const beginReading = useTerra((s) => s.beginReading)
  const join = useTerra((s) => s.join)
  const appendDraft = useTerra((s) => s.appendDraft)
  const backspaceDraft = useTerra((s) => s.backspaceDraft)
  const draft = useTerra((s) => s.joinDraft)
  const table = useTerra((s) => s.table)
  const pickCast = useTerra((s) => s.pickCast)
  const openTable = useTerra((s) => s.openTable)
  const joinTable = useTerra((s) => s.joinTable)
  const roomCode = useTerra((s) => s.roomCode)
  if (!inXR) return null
  const full = !!table && CAST_ORDER.every((cast) => table.seats[cast])
  const tasks = game.phase === 'lobby' ? [] : taskList(game)
  return (
    <Billboard position={[-3.7, 1.65, 1.1]} follow>
      <mesh position={[0, 0.15, -0.04]}>
        <boxGeometry args={[2.35, game.phase === 'lobby' ? 2.5 : 2.15, 0.06]} />
        <meshStandardMaterial color="#e7d7b8" roughness={0.85} />
      </mesh>
      {table && (full || table.story.solo || table.story.phase === 'scene') && table.story.phase !== 'chamber' ? (
        <StoryPlates />
      ) : game.phase === 'lobby' ? (
        <group>
          {CAST_ORDER.map((cast, index) => (
            <PlateButton
              key={cast}
              label={castLine(cast).split(' · ')[0]}
              width={0.52}
              position={[-0.78 + (index % 4) * 0.52, 1.15, 0]}
              onPress={() => pickCast(cast as CastId)}
            />
          ))}
          <PlateButton label="Załóż czwórkę" position={[-0.55, 0.95, 0]} onPress={openTable} />
          <PlateButton label="Dołącz czwórkę" position={[0.55, 0.95, 0]} onPress={joinTable} />
          <PlateButton label={roomCode ? `Kod ${roomCode}` : 'Zacznij opowieść'} position={[0, 0.74, 0]} width={1.6} onPress={() => beginReading()} />
          <PlateButton label={`Stary pokój ${draft || '----'}`} position={[0, 0.52, 0]} width={1.6} onPress={join} />
          <PlateButton label="Cofnij znak" position={[0, 0.32, 0]} onPress={backspaceDraft} width={1.4} />
          {ROOM_ALPHABET.split('').map((char, index) => {
            const col = index % 8
            const row = Math.floor(index / 8)
            return (
              <PlateButton
                key={char}
                label={char}
                width={0.24}
                position={[-0.9 + col * 0.26, 0.22 - row * 0.2, 0]}
                onPress={() => appendDraft(char)}
              />
            )
          })}
        </group>
      ) : (
        <group>
          {tasks.map((task, index) => {
            const col = index % 2
            const row = Math.floor(index / 2)
            return (
              <PlateButton
                key={task.id}
                label={task.label}
                position={[-0.55 + col * 1.12, 0.85 - row * 0.2, 0]}
                onPress={() => act(task.id)}
              />
            )
          })}
        </group>
      )}
    </Billboard>
  )
}

function StoryPlates() {
  const table = useTerra((state) => state.table)
  const storyAct = useTerra((state) => state.storyAct)
  const [picks, setPicks] = useState<[Choice | '', Choice | '']>(['', ''])
  const [value, setValue] = useState(0)
  if (!table?.self) return null
  const story = table.story
  const book = chapterBook(story.chapter)
  const mine = table.self
  const turn = (['iwo', 'maria', 'jan'] as const)[story.relayTurn]
  const quizCast = story.solo
    ? (['iwo', 'maria', 'jan'] as const).find((cast) => !story.quizDone[cast]) ?? null
    : mine !== 'euklides'
      ? mine
      : null
  const beat = currentBeat(story)
  const pending = lineQuizPending(story)
  const duty = beat != null && gatePending(story) && (beat.gate === 'walk' || beat.gate === 'find') && canPerformDuty(story, mine)
  const options = beat && pending ? lineChoices(story) : []
  const text =
    beat && pending
      ? `${beat.speaker} wybiera kwestię. ${options.map((option, index) => `${index + 1}. ${shownLine(option)}`).join(' ')}`
      : duty && beat
        ? `${beat.speaker}. ${beat.gate === 'find' ? 'Znajdź artefakt.' : 'Podejdź do znacznika.'}`
      : beat
      ? `${levelCaption(beat) ? `${levelCaption(beat)}. ` : ''}${beat.speaker}. ${beatShown(beat)}`
      : story.phase === 'quiz' && quizCast && !story.quizDone[quizCast]
        ? `${quizCast}. ${quizFor(story.chapter, quizCast).map((item) => item.prompt).join(' ')}`
        : story.phase === 'relay'
          ? book.relay[story.relayTurn]
          : waitingLabel(story)
  const say = beat != null && canAdvanceBeat(story, mine)
  const back = canGoBack(story, mine)
  return (
    <group>
      <Text position={[0, 1.18, 0.04]} font={FONT} fontSize={0.032} color="#1c140c" anchorX="center">
        {`Razem ${teamScore(story)} · dodatkowo ${story.bonus.iwo + story.bonus.maria + story.bonus.jan + story.bonus.euklides}`}
      </Text>
      <Text position={[0, 0.95, 0.04]} font={FONT} fontSize={0.04} maxWidth={2.1} color="#1c140c" anchorX="center" anchorY="top">
        {text.slice(0, 520)}
      </Text>
      {([1, 2, 3, 4, 5] as const).map((id, index) => (
        <PlateButton
          key={id}
          label={String(id)}
          width={0.28}
          position={[-0.7 + index * 0.35, -1.05, 0]}
          onPress={() => storyAct({ type: 'goto-chapter', chapter: id satisfies RoundId })}
        />
      ))}
      {interactsFor(story.chapter, story.scene)[0] && (
        <PlateButton
          label="Sprawdź"
          width={0.7}
          position={[1.05, -0.35, 0]}
          onPress={() => {
            const spec = interactsFor(story.chapter, story.scene)[0]
            if (spec) storyAct({ type: 'solve-interact', id: spec.id })
          }}
        />
      )}
      {duty && (
        <PlateButton label="Jestem" position={[0, -0.35, 0]} width={0.9} onPress={() => storyAct({ type: 'duty' })} />
      )}
      {pending && canAnswerLine(story, mine) &&
        options.map((option, index) => (
          <PlateButton
            key={option}
            label={String(index + 1)}
            width={0.4}
            position={[-0.5 + index * 0.5, -0.35, 0]}
            onPress={() => storyAct({ type: 'pick-line', text: option })}
          />
        ))}
      {back && (
        <PlateButton label="Wstecz" position={[-0.55, -0.7, 0]} width={0.9} onPress={() => storyAct({ type: 'back' })} />
      )}
      {say && beat && (
        <PlateButton
          label={mine === beat.owner || story.solo ? 'Powiedziane' : 'Pomiń'}
          position={[0.55, -0.7, 0]}
          width={1.05}
          onPress={() => storyAct({ type: 'next' })}
        />
      )}
      {story.phase === 'quiz' && quizCast && !story.quizDone[quizCast] && (
        <group>
          {([0, 1] as const).map((index) =>
            (['A', 'B', 'C'] as const).map((letter, column) => (
              <PlateButton
                key={`${index}${letter}`}
                label={`${index + 1}${letter}`}
                width={0.32}
                position={[-0.7 + column * 0.36, -0.35 - index * 0.28, 0]}
                onPress={() => {
                  const next: [Choice | '', Choice | ''] = [picks[0], picks[1]]
                  next[index] = letter
                  setPicks(next)
                }}
              />
            )),
          )}
          <PlateButton
            label="Złóż"
            position={[0.85, -0.5, 0]}
            width={0.5}
            onPress={() => {
              if (picks[0] && picks[1]) storyAct({ type: 'quiz', picks: [picks[0], picks[1]] })
            }}
          />
        </group>
      )}
      {story.phase === 'relay' && (story.solo || mine === turn) && (
        <group>
          <PlateButton label={String(value)} position={[-0.7, -0.45, 0]} width={0.6} onPress={() => setValue(0)} />
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((digit, index) => (
            <PlateButton
              key={digit}
              label={String(digit)}
              width={0.28}
              position={[-0.2 + (index % 5) * 0.32, -0.35 - Math.floor(index / 5) * 0.28, 0]}
              onPress={() => setValue((current) => Math.min(9999, current * 10 + digit))}
            />
          ))}
          <PlateButton label="Złóż" position={[0, -0.95, 0]} onPress={() => storyAct({ type: 'relay', value })} />
        </group>
      )}
    </group>
  )
}
