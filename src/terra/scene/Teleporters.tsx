// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Text } from '@react-three/drei'
import { FONT } from '../../lab/font'
import { useTerra } from '../store'
import { TELEPORTERS, type TeleporterSpec } from './teleporters'

function Pad({ spec }: { spec: TeleporterSpec }) {
  const storyAct = useTerra((state) => state.storyAct)
  return (
    <group position={[spec.x, 0, spec.z]}>
      <mesh
        position={[0, 0.06, 0]}
        onClick={(event) => {
          event.stopPropagation()
          storyAct({ type: 'visit', chamber: spec.chamber })
        }}
      >
        <cylinderGeometry args={[0.72, 0.78, 0.12, 20]} />
        <meshStandardMaterial color="#243256" emissive="#3d5a8a" emissiveIntensity={0.35} />
      </mesh>
      {spec.gap && (
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.16, 0.08, 0.28]} />
          <meshStandardMaterial color="#9fd0ea" transparent opacity={0.45} />
        </mesh>
      )}
      {spec.bars.map((bar) =>
        bar.shape === 'sphere' ? (
          <mesh key={`${bar.x}-${bar.h}`} position={[bar.x, 0.16 + bar.h, 0]}>
            <sphereGeometry args={[Math.max(0.05, bar.h * 0.55), 12, 12]} />
            <meshStandardMaterial color={bar.color} />
          </mesh>
        ) : (
          <mesh key={`${bar.x}-${bar.h}`} position={[bar.x, 0.14 + bar.h / 2, 0]}>
            <boxGeometry args={[bar.shape === 'candle' ? 0.06 : 0.08, Math.max(0.05, bar.h), 0.08]} />
            <meshStandardMaterial color={bar.color} />
          </mesh>
        ),
      )}
      <Billboard position={[0, 0.95, 0]}>
        <Text font={FONT} fontSize={0.07} color="#1c140c" anchorX="center" maxWidth={1.6}>
          {`${spec.name}\n${spec.concept}`}
        </Text>
      </Billboard>
    </group>
  )
}

export function TeleporterPads() {
  return (
    <group>
      {TELEPORTERS.map((spec) => (
        <Pad key={spec.chamber} spec={spec} />
      ))}
    </group>
  )
}

export function ReturnPad() {
  const storyAct = useTerra((state) => state.storyAct)
  return (
    <mesh
      position={[0, 0.08, -1.6]}
      onClick={(event) => {
        event.stopPropagation()
        storyAct({ type: 'visit', chamber: null })
      }}
    >
      <cylinderGeometry args={[0.55, 0.6, 0.1, 20]} />
      <meshStandardMaterial color="#e2b657" emissive="#e2b657" emissiveIntensity={0.4} />
    </mesh>
  )
}
