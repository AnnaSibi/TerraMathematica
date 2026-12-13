// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Sky, Text } from '@react-three/drei'
import { WorldLabel } from '../../lab/WorldLabel'
import { FONT } from '../../lab/font'
import { nextChapter } from '../chapters'
import {
  shownPaint,
  shownPlaced,
  shownStep,
  type GameState,
} from '../game'
import {
  AXIS_METERS,
  AXIS_WORLD,
  GATE_Z,
  PATH_METERS,
  RISE_METERS,
  STAIR_WIDTH,
  TILE_METERS,
  TILE_WORLD,
  VISIBLE_STEPS,
  aN,
  axisPoint,
  bN,
  chalkBox,
  remainderBox,
  remainderSpan,
  stepLength,
  treadBox,
} from '../math/geometry'
import { formatRat } from '../math/rational'
import { janCheckLine, speedLine } from '../math/relay'
import type { DrumIndex } from '../drums'
import { ChamberMenu } from './ChamberRoom'
import { CodeDrums } from './CodeDrums'
import { StoryFigure } from './Figures'
import { TaskTablet } from './TaskTablet'

const CHALK = ['#f6e27a', '#e7b84a', '#f3d7a1', '#d7a441', '#efe6c8']

const FLOWERS: [number, number, number, string][] = [
  [-4.2, 0, 2.4, '#e07aa8'],
  [4.4, 0, 1.2, '#d45d8c'],
  [-5, 0, 6.2, '#f2c14e'],
  [4.8, 0, 7.4, '#e07aa8'],
  [-3.6, 0, -1.2, '#c86b9a'],
]

export function Garden({
  game,
  onAct,
  drumFocus,
}: {
  game: GameState
  onAct: (id: string) => void
  drumFocus: DrumIndex
}) {
  const paint = shownPaint(game)
  const step = shownStep(game)
  const placed = shownPlaced(game)
  const span = remainderSpan(step)
  const thread = span.z1 - span.z0
  const iwoAt = step
  return (
    <group>
      <Sky sunPosition={[28, 16, 12]} turbidity={4.5} rayleigh={1.15} mieCoefficient={0.004} mieDirectionalG={0.72} />
      <hemisphereLight args={['#fff6df', '#6ea15a', 0.78]} />
      <directionalLight position={[14, 18, 8]} intensity={1.35} color="#fff3d4" />
      <fog attach="fog" args={['#d5e6c4', 22, 46]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]}>
        <circleGeometry args={[22, 40]} />
        <meshStandardMaterial color="#8fbf6a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.012, PATH_METERS / 2]}>
        <boxGeometry args={[2.4, 0.02, PATH_METERS + 1.2]} />
        <meshStandardMaterial color="#e6d2a2" roughness={0.9} />
      </mesh>
      {FLOWERS.map(([x, , z, color]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.36, 6]} />
            <meshStandardMaterial color="#3f7d45" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      ))}
      <group position={[TILE_WORLD.x, 0.02, TILE_WORLD.z]}>
        <mesh
          onClick={(event) => {
            event.stopPropagation()
            onAct('paint')
          }}
        >
          <boxGeometry args={[TILE_METERS, 0.04, TILE_METERS]} />
          <meshStandardMaterial color="#b7b1a4" roughness={0.72} />
        </mesh>
      </group>
      {paint > 0 && (
        <mesh position={remainderBox(paint).position}>
          <boxGeometry args={remainderBox(paint).size} />
          <meshStandardMaterial color="#4d5966" roughness={0.7} />
        </mesh>
      )}
      {Array.from({ length: paint }, (_, index) => {
        const box = chalkBox(index + 1)
        return (
          <mesh key={index + 1} position={box.position} onClick={(event) => { event.stopPropagation(); onAct('paint') }}>
            <boxGeometry args={box.size} />
            <meshStandardMaterial color={CHALK[index] ?? '#f6e27a'} roughness={0.55} />
          </mesh>
        )
      })}
      <WorldLabel position={[TILE_WORLD.x, 0.45, TILE_WORLD.z - TILE_METERS / 2 - 0.2]} fontSize={0.12}>
        kafel
      </WorldLabel>
      {Array.from({ length: VISIBLE_STEPS }, (_, index) => {
        const k = index + 1
        const tread = treadBox(k)
        return (
          <group key={k}>
            <mesh
              position={tread.position}
              onClick={(event) => {
                event.stopPropagation()
                onAct(`goto-${k}`)
              }}
            >
              <boxGeometry args={tread.size} />
              <meshStandardMaterial color={k === step ? '#fff8ea' : '#f3efe6'} roughness={0.42} metalness={0.05} />
            </mesh>
            <mesh position={[tread.position[0], tread.position[1] + 0.01, tread.position[2]]}>
              <boxGeometry args={[STAIR_WIDTH + 0.04, 0.015, 0.03]} />
              <meshStandardMaterial color="#e2b657" metalness={0.3} roughness={0.4} />
            </mesh>
            {k <= 4 && (
              <WorldLabel position={[-0.85, tread.position[1] + 0.22, (tread.z0 + tread.z1) / 2]} fontSize={0.11}>
                {formatRat(stepLength(k))}
              </WorldLabel>
            )}
          </group>
        )
      })}
      {thread > 0.01 && (
        <mesh position={[0.78, 0.18 + step * RISE_METERS, (span.z0 + span.z1) / 2]}>
          <boxGeometry args={[0.035, 0.035, thread]} />
          <meshStandardMaterial color="#f0c14a" emissive="#f0c14a" emissiveIntensity={0.65} />
        </mesh>
      )}
      <WorldLabel position={[0.78, 0.55 + step * RISE_METERS, (span.z0 + span.z1) / 2]} fontSize={0.1}>
        {`zostaje ${formatRat(span.remaining)}`}
      </WorldLabel>
      <Axis placed={placed} />
      <StairLengths />
      <Board game={game} />
      <CodeDrums
        variant="gate"
        gateZ={GATE_Z}
        drums={game.drums}
        focus={drumFocus}
        open={game.gateOpen}
        onAct={onAct}
        motto="Podaj mi odległość, a wskażę ci stopień"
        status={game.phase === 'gate' || game.phase === 'opened' ? (game.feedback ?? undefined) : undefined}
      />
      {game.gateOpen && <NextSign onAct={onAct} />}
      <group position={[-6.2, 1.55, 3.6]} rotation={[0, Math.PI / 2, 0]}>
        <ChamberMenu onAct={onAct} />
      </group>
      <group position={iwoPosition(iwoAt)}>
        <StoryFigure who="iwo" remote={game.role === 'parent'} />
      </group>
      <group position={[AXIS_WORLD.x - 0.85, 0, AXIS_WORLD.z + 0.15]}>
        <StoryFigure who="maria" remote={game.role === 'child'} />
      </group>
      <group position={[3.55, 0, 5.15]}>
        <StoryFigure who="jan" />
      </group>
      <group position={[1.55, 0, GATE_Z - 0.7]}>
        <StoryFigure who="euklides" />
        <WorldLabel position={[0, 1.72, 0]} fontSize={0.1}>
          Euklides
        </WorldLabel>
      </group>
      <TaskTablet game={game} />
    </group>
  )
}

function iwoPosition(step: number): [number, number, number] {
  const span = remainderSpan(step)
  const y = step <= 0 ? 0 : step * RISE_METERS + 0.08
  return [-0.42, y, span.z0]
}

function Axis({ placed }: { placed: number }) {
  return (
    <group>
      <mesh position={[AXIS_WORLD.x, 0.05, AXIS_WORLD.z + AXIS_METERS / 2]}>
        <boxGeometry args={[0.04, 0.04, AXIS_METERS]} />
        <meshStandardMaterial color="#f6edd8" />
      </mesh>
      <WorldLabel position={[AXIS_WORLD.x, 0.28, AXIS_WORLD.z]} fontSize={0.12}>
        0
      </WorldLabel>
      <WorldLabel position={[AXIS_WORLD.x, 0.28, AXIS_WORLD.z + AXIS_METERS]} fontSize={0.12}>
        1
      </WorldLabel>
      <WorldLabel position={[AXIS_WORLD.x, 0.7, AXIS_WORLD.z - 0.15]} fontSize={0.1} color="#e2b657">
        a_n = 1/2^n
      </WorldLabel>
      <WorldLabel position={[AXIS_WORLD.x, 0.52, AXIS_WORLD.z - 0.15]} fontSize={0.1} color="#8fd4ff">
        b_n = 1/n
      </WorldLabel>
      {Array.from({ length: placed }, (_, index) => {
        const n = index + 1
        const a = axisPoint(aN(n), 0.16)
        const b = axisPoint(bN(n), 0.34)
        return (
          <group key={n}>
            <mesh position={a}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color="#e2b657" emissive="#e2b657" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={b}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color="#7ec8f0" emissive="#7ec8f0" emissiveIntensity={0.3} />
            </mesh>
          </group>
        )
      })}
      {placed > 0 && (
        <Billboard position={[AXIS_WORLD.x + 0.72, 1.15, AXIS_WORLD.z + 1.1]}>
          <Text
            font={FONT}
            fontSize={0.055}
            color="#f6edd8"
            anchorX="left"
            anchorY="top"
            outlineWidth={0.003}
            outlineColor="#1a1408"
            raycast={() => null}
          >
            {['n    1/2^n    1/n', ...Array.from({ length: placed }, (_, index) => {
              const n = index + 1
              return `${n}    ${formatRat(aN(n))}    ${formatRat(bN(n))}`
            })].join('\n')}
          </Text>
        </Billboard>
      )}
    </group>
  )
}

function StairLengths() {
  return (
    <Billboard position={[-1.55, 1.35, 3.1]}>
      <Text
        font={FONT}
        fontSize={0.055}
        color="#f6edd8"
        anchorX="left"
        anchorY="middle"
        outlineWidth={0.003}
        outlineColor="#1a1408"
        raycast={() => null}
      >
        {Array.from({ length: VISIBLE_STEPS }, (_, index) => {
          const step = index + 1
          return `${step}    ${formatRat(stepLength(step))}`
        }).join('\n')}
      </Text>
    </Billboard>
  )
}

function Board({ game }: { game: GameState }) {
  const line = game.k2 != null ? janCheckLine(game.k2, game.janN) : 'ε i N pojawią się po K2'
  return (
    <group position={[3.55, 1.2, 4.2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[1.55, 1.05, 0.06]} />
        <meshStandardMaterial color="#d7d0c4" roughness={0.8} />
      </mesh>
      <Text
        position={[0, 0.05, 0.05]}
        font={FONT}
        fontSize={0.055}
        maxWidth={1.35}
        color="#2a2418"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {`${speedLine(10)}\n${line}`}
      </Text>
    </group>
  )
}

function NextSign({ onAct }: { onAct: (id: string) => void }) {
  const chapter = nextChapter(1)
  return (
    <group position={[0, 1.35, GATE_Z + 1.15]}>
      <mesh>
        <boxGeometry args={[2.4, 0.95, 0.08]} />
        <meshStandardMaterial color="#fff8ea" emissive="#e2b657" emissiveIntensity={0.25} />
      </mesh>
      <WorldLabel position={[0, 0.28, 0.06]} fontSize={0.09}>
        {chapter ? `Rozdział ${chapter.id} — w przygotowaniu` : 'w przygotowaniu'}
      </WorldLabel>
      <mesh
        position={[0, -0.16, 0.06]}
        onClick={(event) => {
          event.stopPropagation()
          onAct('chamber-3')
        }}
      >
        <boxGeometry args={[1.7, 0.28, 0.04]} />
        <meshStandardMaterial color="#243044" emissive="#e2b657" emissiveIntensity={0.25} />
      </mesh>
      <WorldLabel position={[0, -0.16, 0.1]} fontSize={0.08}>
        Komnata Bramy
      </WorldLabel>
    </group>
  )
}
