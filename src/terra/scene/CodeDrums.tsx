// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'
import { FONT } from '../../lab/font'
import { WorldLabel } from '../../lab/WorldLabel'
import type { DrumIndex } from '../drums'

const STEPS = [
  ['+1', 'p1'],
  ['+10', 'p10'],
  ['+100', 'p100'],
  ['+1000', 'p1000'],
  ['−1', 'm1'],
  ['−10', 'm10'],
  ['−100', 'm100'],
  ['−1000', 'm1000'],
] as const

function PadButton({
  label,
  position,
  onPress,
  width = 0.28,
  height = 0.22,
}: {
  label: string
  position: [number, number, number]
  onPress: () => void
  width?: number
  height?: number
}) {
  return (
    <group position={position}>
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onPress()
        }}
      >
        <boxGeometry args={[width, height, 0.06]} />
        <meshStandardMaterial color="#f4efe4" emissive="#e2b657" emissiveIntensity={0.12} />
      </mesh>
      <Text
        position={[0, 0, 0.04]}
        font={FONT}
        fontSize={height * 0.46}
        color="#1c140c"
        anchorX="center"
        anchorY="middle"
        raycast={() => null}
      >
        {label}
      </Text>
    </group>
  )
}

function Keypad({ focus, onAct }: { focus: DrumIndex; onAct: (id: string) => void }) {
  const digit = (value: number, column: number, row: number) => (
    <PadButton
      key={value}
      label={String(value)}
      position={[(column - 1) * 0.32, (1 - row) * 0.26, 0]}
      onPress={() => onAct(`drum-${focus}-digit-${value}`)}
    />
  )
  return (
    <group>
      <mesh position={[0.15, 0, -0.04]}>
        <boxGeometry args={[2.55, 1.25, 0.04]} />
        <meshStandardMaterial color="#c4b49a" roughness={0.8} />
      </mesh>
      {digit(1, 0, 0)}
      {digit(2, 1, 0)}
      {digit(3, 2, 0)}
      {digit(4, 0, 1)}
      {digit(5, 1, 1)}
      {digit(6, 2, 1)}
      {digit(7, 0, 2)}
      {digit(8, 1, 2)}
      {digit(9, 2, 2)}
      <PadButton label="C" position={[-0.32, -0.78, 0]} onPress={() => onAct(`drum-${focus}-set-0`)} />
      <PadButton label="0" position={[0, -0.78, 0]} onPress={() => onAct(`drum-${focus}-digit-0`)} />
      <PadButton label="←" position={[0.32, -0.78, 0]} onPress={() => onAct(`drum-${focus}-back`)} />
      {STEPS.map(([label, suffix], index) => {
        const column = index < 4 ? 0 : 1
        const row = index % 4
        return (
          <PadButton
            key={suffix}
            label={label}
            position={[0.78 + column * 0.4, 0.39 - row * 0.26, 0]}
            width={0.36}
            onPress={() => onAct(`drum-${focus}-${suffix}`)}
          />
        )
      })}
    </group>
  )
}

function Drum({
  index,
  value,
  active,
  onAct,
}: {
  index: DrumIndex
  value: number
  active: boolean
  onAct: (id: string) => void
}) {
  const ref = useRef<Mesh>(null)
  useFrame(() => {
    const mesh = ref.current
    if (!mesh) return
    const target = value * 0.35
    mesh.rotation.y += (target - mesh.rotation.y) * 0.12
  })
  return (
    <group position={[(index - 1) * 0.95, 0, 0]}>
      <mesh
        ref={ref}
        onClick={(event) => {
          event.stopPropagation()
          onAct(`drum-focus-${index}`)
        }}
      >
        <cylinderGeometry args={[0.3, 0.3, 0.62, 20]} />
        <meshStandardMaterial
          color={active ? '#f0d78c' : '#d7b15a'}
          emissive="#8a5a10"
          emissiveIntensity={active ? 0.55 : 0.16}
          metalness={0.72}
          roughness={0.22}
        />
      </mesh>
      <WorldLabel position={[0, 0.46, 0]} fontSize={0.13}>
        {String(value)}
      </WorldLabel>
      <WorldLabel position={[0, -0.46, 0]} fontSize={0.08}>
        {`K${index + 1}`}
      </WorldLabel>
    </group>
  )
}

function Door({ side, open, gateZ }: { side: -1 | 1; open: boolean; gateZ: number }) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    const group = ref.current
    if (!group) return
    const target = open ? side * -1.15 : 0
    group.rotation.y += (target - group.rotation.y) * 0.08
  })
  return (
    <group ref={ref} position={[side * 0.66, 0, gateZ]}>
      <mesh position={[-side * 0.3, 0.95, 0]}>
        <boxGeometry args={[0.6, 1.85, 0.07]} />
        <meshStandardMaterial
          color="#f0d78c"
          metalness={0.58}
          roughness={0.25}
          emissive="#8a5a10"
          emissiveIntensity={open ? 0.45 : 0.12}
        />
      </mesh>
    </group>
  )
}

export function CodeDrums({
  drums,
  focus,
  open,
  onAct,
  variant,
  gateZ = 0,
  motto,
  status,
}: {
  drums: [number, number, number]
  focus: DrumIndex
  open: boolean
  onAct: (id: string) => void
  variant: 'gate' | 'console'
  gateZ?: number
  motto?: string
  status?: string
}) {
  const drumsNode = (
    <group>
      {drums.map((value, index) => (
        <Drum
          key={index}
          index={index as DrumIndex}
          value={value}
          active={focus === index}
          onAct={onAct}
        />
      ))}
    </group>
  )
  const pad = <Keypad focus={focus} onAct={onAct} />
  if (variant === 'console') {
    return (
      <group>
        <group position={[1.15, 1.05, 0]}>{drumsNode}</group>
        <Billboard position={[-1.15, 1.2, 0]} follow>
          <group scale={0.62}>{pad}</group>
        </Billboard>
        {status ? (
          <WorldLabel position={[0, 1.75, 0]} fontSize={0.055}>
            {status}
          </WorldLabel>
        ) : null}
      </group>
    )
  }
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <Door key={side} side={side} open={open} gateZ={gateZ} />
      ))}
      {([-0.72, 0.72] as const).map((x) => (
        <mesh key={x} position={[x, 1.15, gateZ]}>
          <cylinderGeometry args={[0.08, 0.1, 2.3, 10]} />
          <meshStandardMaterial color="#e2b657" metalness={0.62} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 2.25, gateZ]}>
        <boxGeometry args={[1.7, 0.12, 0.12]} />
        <meshStandardMaterial color="#f0d78c" metalness={0.55} roughness={0.3} />
      </mesh>
      {motto && (
        <WorldLabel position={[0, 2.4, gateZ]} fontSize={0.08}>
          {motto}
        </WorldLabel>
      )}
      <group position={[0, 0.95, gateZ - 1.45]}>{drumsNode}</group>
      <Billboard position={[0.55, 1.55, gateZ - 2.45]} follow>
        <group scale={0.42}>{pad}</group>
      </Billboard>
      {status ? (
        <WorldLabel position={[-1.35, 1.85, gateZ - 2.05]} fontSize={0.055}>
          {status}
        </WorldLabel>
      ) : null}
    </group>
  )
}
