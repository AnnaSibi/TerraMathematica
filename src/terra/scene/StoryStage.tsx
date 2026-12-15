// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Sky, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { FONT } from '../../lab/font'
import {
  arithTerm,
  bridgeHeight,
  bridgeX,
  candleAt,
  compound,
  geomTerm,
  halvingRemain,
  type InteractId,
} from '../story/interact'
import type { GameState } from '../game'
import { currentBeat, type StoryState } from '../story/play'
import { formatRat, toNumber } from '../math/rational'
import { CAST_LABEL, CAST_ORDER, type CastId } from '../story/cast'
import type { Pose } from '../story/stations'
import { STATIONS, nearStation } from '../story/stations'
import { chamberInfo } from '../math/chambers'
import { StoryFigure } from './Figures'
import { TaskTablet } from './TaskTablet'
import { TeleporterPads } from './Teleporters'

function Label({ position, children }: { position: [number, number, number]; children: string }) {
  return (
    <Billboard position={position}>
      <Text font={FONT} fontSize={0.08} color="#1c140c" anchorX="center" maxWidth={2.2}>
        {children}
      </Text>
    </Billboard>
  )
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
      <circleGeometry args={[14, 32]} />
      <meshStandardMaterial color="#8fbf6a" roughness={0.95} />
    </mesh>
  )
}

function ChapterOne({ scene, n }: { scene: number; n: number }) {
  const remain = halvingRemain(n)
  return (
    <group>
      {scene >= 2 &&
        Array.from({ length: 6 }, (_, index) => (
          <mesh key={index} position={[0, 0.08 + index * 0.12, 1.2 + index * 0.7]}>
            <boxGeometry args={[1.6, 0.08, 0.55]} />
            <meshStandardMaterial color="#efe6d6" />
          </mesh>
        ))}
      {scene >= 2 && (
        <mesh position={[0, 1.3, 5.6]}>
          <boxGeometry args={[1.4, 1.6, 0.08]} />
          <meshStandardMaterial color="#e2b657" emissive="#e2b657" emissiveIntensity={0.25} />
        </mesh>
      )}
      {scene >= 6 && (
        <group position={[-1.8, 0.05, 1.2]}>
          <mesh>
            <boxGeometry args={[1.1, 0.04, 1.1]} />
            <meshStandardMaterial color="#d9d3c7" />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[1.05 * (1 - toNumber(remain)), 0.02, 1.05]} />
            <meshStandardMaterial color="#f6e27a" />
          </mesh>
          <Label position={[0, 0.35, 0]}>{`zostaje ${formatRat(remain)}`}</Label>
        </group>
      )}
    </group>
  )
}

function ChapterTwo({ scene, arithN, geomN }: { scene: number; arithN: number; geomN: number }) {
  return (
    <group>
      {scene >= 0 && (
        <mesh position={[-1.3, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <planeGeometry args={[1.2, 6]} />
          <meshStandardMaterial color="#c4a574" />
        </mesh>
      )}
      {scene >= 2 &&
        Array.from({ length: arithN }, (_, index) => {
          const term = arithTerm(index + 1)
          const height = toNumber(term) * 0.03
          return (
            <mesh key={term.n.toString()} position={[-1.6, height / 2, 0.4 + index * 0.55]}>
              <boxGeometry args={[0.28, height, 0.28]} />
              <meshStandardMaterial color="#b9b3a8" />
            </mesh>
          )
        })}
      {scene >= 7 &&
        Array.from({ length: geomN }, (_, index) => {
          const term = geomTerm(index + 1)
          const height = toNumber(term) * 0.02
          return (
            <mesh key={`g${index}`} position={[1.4, height / 2, 0.4 + index * 0.7]}>
              <sphereGeometry args={[0.12 + height * 0.15, 16, 12]} />
              <meshStandardMaterial color="#e2b657" />
            </mesh>
          )
        })}
    </group>
  )
}

function ChapterThree({ scene, n }: { scene: number; n: number }) {
  return (
    <group>
      {scene >= 0 && (
        <mesh position={[0, 0.35, 1.6]}>
          <cylinderGeometry args={[0.7, 0.7, 0.08, 24]} />
          <meshStandardMaterial color="#cbb89a" />
        </mesh>
      )}
      {scene >= 1 && (
        <mesh position={[0, 0.5, 1.6]}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 20]} />
          <meshStandardMaterial color="#e2b657" metalness={0.6} roughness={0.3} />
        </mesh>
      )}
      {scene >= 3 &&
        Array.from({ length: Math.min(n, 6) }, (_, index) => {
          const value = compound(index + 1)
          const height = toNumber(value) * 0.35
          return (
            <mesh key={index} position={[-1.5 + index * 0.45, height / 2, 2.8]}>
              <boxGeometry args={[0.28, height, 0.28]} />
              <meshStandardMaterial color="#8fd4ff" />
            </mesh>
          )
        })}
    </group>
  )
}

function ChapterFour({ scene, index }: { scene: number; index: number }) {
  const height = toNumber(bridgeHeight(index)) * 0.15
  return (
    <group>
      {scene >= 0 && (
        <>
          <mesh position={[-1.1, 0.15, 2]}>
            <boxGeometry args={[1.4, 0.08, 0.5]} />
            <meshStandardMaterial color="#8d6a45" />
          </mesh>
          <mesh position={[1.1, 0.15, 2]}>
            <boxGeometry args={[1.4, 0.08, 0.5]} />
            <meshStandardMaterial color="#8d6a45" />
          </mesh>
        </>
      )}
      {scene >= 3 && (
        <mesh position={[0, height / 2, 2.8]}>
          <boxGeometry args={[0.35, height, 0.35]} />
          <meshStandardMaterial color="#9fd0ff" transparent opacity={0.85} />
        </mesh>
      )}
      {scene >= 3 && <Label position={[0, height + 0.2, 2.8]}>{`x = ${formatRat(bridgeX(index))}`}</Label>}
      {scene >= 5 && (
        <mesh position={[0, 0.8, 2]}>
          <boxGeometry args={[3.2, 1.2, 0.8]} />
          <meshStandardMaterial color="#f4f7fb" transparent opacity={0.28} />
        </mesh>
      )}
    </group>
  )
}

function ChapterFive({ scene, t }: { scene: number; t: number }) {
  const candle = candleAt(t)
  const high = Math.max(0.05, toNumber(candle.high) * 0.12)
  const low = Math.max(0.05, toNumber(candle.low) * 0.12)
  return (
    <group>
      {scene >= 0 && (
        <mesh position={[0, 0.2, 1.8]}>
          <boxGeometry args={[1.2, 0.4, 0.8]} />
          <meshStandardMaterial color="#d7d1c6" />
        </mesh>
      )}
      {scene >= 1 && (
        <>
          <mesh position={[-0.25, 0.4 + high / 2, 1.8]}>
            <cylinderGeometry args={[0.08, 0.08, high, 12]} />
            <meshStandardMaterial color="#f6edd8" />
          </mesh>
          <mesh position={[0.25, 0.4 + low / 2, 1.8]}>
            <cylinderGeometry args={[0.08, 0.08, low, 12]} />
            <meshStandardMaterial color="#f6edd8" />
          </mesh>
        </>
      )}
    </group>
  )
}

function SmoothCast({
  cast,
  pose,
  self,
  visit,
}: {
  cast: CastId
  pose: Pose
  self: CastId | null
  visit: string | null
}) {
  const ref = useRef<Group>(null)
  const shown = useRef({ x: pose.x, z: pose.z, yaw: pose.yaw })
  useFrame((_, delta) => {
    const group = ref.current
    if (!group) return
    const local = cast === self
    if (local) {
      shown.current = { x: pose.x, z: pose.z, yaw: pose.yaw }
    } else {
      const blend = 1 - Math.exp(-8 * delta)
      shown.current.x += (pose.x - shown.current.x) * blend
      shown.current.z += (pose.z - shown.current.z) * blend
      shown.current.yaw += (pose.yaw - shown.current.yaw) * blend
    }
    group.position.set(shown.current.x, 0, shown.current.z)
    group.rotation.y = shown.current.yaw
  })
  return (
    <group ref={ref}>
      <StoryFigure who={cast} remote={cast === self} />
      <Billboard position={[0, 1.35, 0]}>
        <Text font={FONT} fontSize={0.08} color="#1c140c" anchorX="center" maxWidth={1.8}>
          {visit ? `${CAST_LABEL[cast].name} · ${visit}` : CAST_LABEL[cast].name}
        </Text>
      </Billboard>
    </group>
  )
}

export function StoryStage({
  story,
  game,
  self,
  onInteract,
}: {
  story: StoryState
  game: GameState
  self: CastId | null
  onInteract: (id: InteractId, value: number) => void
}) {
  const n = story.interact['ch1-n'] ?? 5
  const arithN = story.interact['ch2-n'] ?? 5
  const geomN = story.interact['ch2-q'] ?? 5
  const compoundN = story.interact['ch3-n'] ?? 2
  const bridge = story.interact['ch4-x'] ?? 0
  const minute = story.interact['ch5-t'] ?? 0
  return (
    <group>
      <Sky sunPosition={[28, 16, 12]} turbidity={4.5} rayleigh={1.15} />
      <hemisphereLight args={['#fff6df', '#6ea15a', 0.8]} />
      <directionalLight position={[8, 14, 6]} intensity={1.2} />
      <Ground />
      {CAST_ORDER.map((cast) => {
        const pose = story.places[cast]
        const visit = story.visits[cast]
        return (
          <SmoothCast
            key={cast}
            cast={cast}
            pose={pose}
            self={self}
            visit={visit == null ? null : chamberInfo(visit).name}
          />
        )
      })}
      <TeleporterPads />
      {(() => {
        const beat = currentBeat(story)
        if (!beat?.spot || story.lineShown || (beat.gate !== 'walk' && beat.gate !== 'find')) return null
        return (
          <group position={[beat.spot.x, 0, beat.spot.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <ringGeometry args={[0.28, 0.4, 24]} />
              <meshStandardMaterial color={beat.gate === 'find' ? '#e2b657' : '#9be7ff'} emissive="#ffffff" emissiveIntensity={0.2} />
            </mesh>
            {beat.gate === 'find' && (
              <mesh position={[0, 0.18, 0]}>
                <sphereGeometry args={[0.1, 12, 12]} />
                <meshStandardMaterial color="#e2b657" emissive="#e2b657" emissiveIntensity={0.5} />
              </mesh>
            )}
          </group>
        )
      })()}
      {STATIONS.map((station) => {
        const pose = self ? story.places[self] : null
        const near = pose ? nearStation(pose, station) : false
        return (
          <group key={station.id} position={[station.x, 0, station.z]}>
            <mesh>
              <cylinderGeometry args={[0.42, 0.48, 0.28, 16]} />
              <meshStandardMaterial
                color={near ? '#f0d78c' : '#cbb89a'}
                emissive={near ? '#e2b657' : '#000000'}
                emissiveIntensity={near ? 0.55 : 0}
              />
            </mesh>
            <Label position={[0, 0.55, 0]}>{station.title}</Label>
          </group>
        )
      })}
      {story.chapter === 1 && <ChapterOne scene={story.scene} n={n} />}
      {story.chapter === 2 && <ChapterTwo scene={story.scene} arithN={arithN} geomN={geomN} />}
      {story.chapter === 3 && <ChapterThree scene={story.scene} n={compoundN} />}
      {story.chapter === 4 && <ChapterFour scene={story.scene} index={bridge} />}
      {story.chapter === 5 && <ChapterFive scene={story.scene} t={minute} />}
      <mesh
        position={[2.2, 0.9, 1.2]}
        onClick={(event) => {
          event.stopPropagation()
          const id: InteractId =
            story.chapter === 1 ? 'ch1-n' : story.chapter === 2 ? 'ch2-n' : story.chapter === 3 ? 'ch3-n' : story.chapter === 4 ? 'ch4-x' : 'ch5-t'
          const current =
            id === 'ch1-n' ? n : id === 'ch2-n' ? arithN : id === 'ch3-n' ? compoundN : id === 'ch4-x' ? bridge : minute
          onInteract(id, current + 1)
        }}
      >
        <boxGeometry args={[0.45, 0.28, 0.12]} />
        <meshStandardMaterial color="#243256" />
      </mesh>
      <Label position={[2.2, 1.2, 1.2]}>+ krok</Label>
      <TaskTablet game={game} />
    </group>
  )
}
