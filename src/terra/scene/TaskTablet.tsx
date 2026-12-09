// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Text } from '@react-three/drei'
import { useXR } from '@react-three/xr'
import { FONT } from '../../lab/font'
import type { GameState } from '../game'
import { taskList } from '../tasks'
import { ROOM_ALPHABET } from '../roomCode'
import { useTerra } from '../store'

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
  const startSolo = useTerra((s) => s.startSolo)
  const host = useTerra((s) => s.host)
  const join = useTerra((s) => s.join)
  const appendDraft = useTerra((s) => s.appendDraft)
  const backspaceDraft = useTerra((s) => s.backspaceDraft)
  const draft = useTerra((s) => s.joinDraft)
  if (!inXR) return null
  const tasks = game.phase === 'lobby' ? [] : taskList(game)
  return (
    <Billboard position={[-3.7, 1.65, 1.1]} follow>
      <mesh position={[0, 0.15, -0.04]}>
        <boxGeometry args={[2.35, game.phase === 'lobby' ? 2.5 : 2.15, 0.06]} />
        <meshStandardMaterial color="#e7d7b8" roughness={0.85} />
      </mesh>
      {game.phase === 'lobby' ? (
        <group>
          <PlateButton label="Gram sam" position={[-0.55, 0.95, 0]} onPress={startSolo} />
          <PlateButton label="Jestem dzieckiem" position={[0.55, 0.95, 0]} onPress={() => host('child')} />
          <PlateButton label="Jestem rodzicem" position={[-0.55, 0.74, 0]} onPress={() => host('parent')} />
          <PlateButton label={`Dołącz ${draft || '----'}`} position={[0.55, 0.74, 0]} onPress={join} />
          <PlateButton label="Cofnij znak" position={[0, 0.52, 0]} onPress={backspaceDraft} width={1.4} />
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
