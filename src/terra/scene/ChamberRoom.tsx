// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { Billboard, Line, Text } from '@react-three/drei'
import { useLayoutEffect, useRef } from 'react'
import { Color, DoubleSide, Object3D, type InstancedMesh } from 'three'
import { FONT } from '../../lab/font'
import { WorldLabel } from '../../lab/WorldLabel'
import type { ChamberState } from '../chamber'
import {
  CHAMBER_MENU,
  POST_SPACING,
  ROPE_Y,
  chamberInfo,
  chamberSketch,
  chamberSteps,
  type DialSketch,
  type HelixArm,
  type PostTone,
  type RadiusInset,
  type VisualRow,
} from '../math/chambers'
import { useTerra } from '../store'
import { CodeDrums } from './CodeDrums'

const TONE: Record<PostTone, string> = {
  inside: '#2f9e57',
  outside: '#d24b4b',
  stone: '#cbb89a',
  gold: '#e2b657',
  above: '#e07a4a',
}

function Note({ position, children, width = 1.7 }: { position: [number, number, number]; children: string; width?: number }) {
  return (
    <Billboard position={position}>
      <Text
        font={FONT}
        fontSize={0.055}
        maxWidth={width}
        color="#f6edd8"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.004}
        outlineColor="#07090f"
        raycast={() => null}
      >
        {children}
      </Text>
    </Billboard>
  )
}

function PostRow({ row, magnifier }: { row: VisualRow; magnifier: number }) {
  const ref = useRef<InstancedMesh>(null)
  const mag = row.magnify ? magnifier : 1
  const baseY = row.baseline === 'rope' ? ROPE_Y : 0
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new Object3D()
    const color = new Color()
    row.posts.forEach((post, index) => {
      const signed = post.offset * mag
      const height = Math.max(Math.abs(signed), 0.012)
      dummy.position.set(row.x, baseY + signed / 2, post.z)
      dummy.scale.set(1, height, 1)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
      color.set(post.color ?? TONE[post.tone])
      mesh.setColorAt(index, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [row, mag, baseY])
  if (row.posts.length === 0) return null
  const z0 = row.posts[0].z
  const z1 = row.posts[row.posts.length - 1].z
  const length = Math.max(z1 - z0 + POST_SPACING, POST_SPACING)
  const mid = (z0 + z1) / 2
  const gate = row.gateN == null ? undefined : row.posts.find((post) => post.n === row.gateN)
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, row.posts.length]} frustumCulled={false}>
        <boxGeometry args={[0.055, 1, 0.055]} />
        <meshStandardMaterial />
      </instancedMesh>
      {row.baseline === 'rope' && (
        <mesh position={[row.x, ROPE_Y, mid]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, length, 8]} />
          <meshStandardMaterial color="#f0c14a" emissive="#f0c14a" emissiveIntensity={0.85} />
        </mesh>
      )}
      {row.tunnel != null && (
        <mesh position={[row.x, ROPE_Y, mid]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[row.tunnel * mag, row.tunnel * mag, length, 24, 1, true]} />
          <meshStandardMaterial color="#d7ecff" transparent opacity={0.22} depthWrite={false} side={DoubleSide} roughness={0.04} />
        </mesh>
      )}
      {row.guides.map((guide) => (
        <group key={guide.label}>
          <mesh position={[row.x, baseY + guide.offset * mag, mid]}>
            <boxGeometry args={[0.025, 0.012, length]} />
            <meshStandardMaterial color="#f0d78c" emissive="#f0d78c" emissiveIntensity={0.35} />
          </mesh>
          <Note position={[row.x, baseY + guide.offset * mag + 0.12, z0]} width={1.2}>
            {guide.label}
          </Note>
        </group>
      ))}
      {gate && (
        <group position={[row.x, 0, gate.z]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[0.35, 2.2, 0.03]} />
            <meshStandardMaterial color="#f0d78c" emissive="#e2b657" emissiveIntensity={0.35} transparent opacity={0.35} depthWrite={false} />
          </mesh>
          <WorldLabel position={[0, 2.35, 0]} fontSize={0.08}>
            {row.gateLabel ?? `brama ${gate.n}`}
          </WorldLabel>
        </group>
      )}
      {row.posts.map((post) =>
        post.label ? (
          <WorldLabel key={post.n} position={[row.x + 0.14, baseY + post.offset * mag, post.z]} fontSize={0.06}>
            {post.label}
          </WorldLabel>
        ) : null,
      )}
      {row.plaque && (
        <Note position={[row.x, 0.45, z1 + 0.7]} width={1.5}>
          {row.plaque}
        </Note>
      )}
      <WorldLabel position={[row.x, row.baseline === 'rope' ? ROPE_Y + 0.28 : 0.22, z0]} fontSize={0.06}>
        {row.title}
      </WorldLabel>
    </group>
  )
}

function Helix({ arm }: { arm: HelixArm }) {
  const points = arm.beads.map((bead) => [arm.originX + bead.x, ROPE_Y + bead.y, bead.z] as [number, number, number])
  const z0 = arm.beads[0]?.z ?? 0
  const z1 = arm.beads[arm.beads.length - 1]?.z ?? 0
  const length = Math.max(z1 - z0 + POST_SPACING, POST_SPACING)
  const mid = (z0 + z1) / 2
  const gate = arm.beads.find((bead) => bead.n === arm.gateN)
  return (
    <group>
      <Line points={points} color="#b7c0ca" lineWidth={1} />
      <mesh position={[arm.originX, ROPE_Y, mid]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, length, 8]} />
        <meshStandardMaterial color="#f0c14a" emissive="#f0c14a" emissiveIntensity={0.85} />
      </mesh>
      {arm.cylinder != null && (
        <mesh position={[arm.originX, ROPE_Y, mid]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[arm.cylinder, arm.cylinder, length, 28, 1, true]} />
          <meshStandardMaterial color="#d7ecff" transparent opacity={0.2} depthWrite={false} side={DoubleSide} />
        </mesh>
      )}
      {arm.beads.map((bead) => (
        <mesh key={bead.n} position={[arm.originX + bead.x, ROPE_Y + bead.y, bead.z]}>
          <sphereGeometry args={[0.05, 14, 14]} />
          <meshStandardMaterial
            color={bead.tone === 'inside' ? TONE.inside : bead.tone === 'unit' ? TONE.gold : TONE.outside}
            emissive={bead.tone === 'inside' ? '#1d7a40' : bead.tone === 'unit' ? '#8a5a10' : '#8a2020'}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
      {gate && (
        <WorldLabel position={[arm.originX, ROPE_Y + 1.05, gate.z]} fontSize={0.08}>
          {`brama ${gate.n}`}
        </WorldLabel>
      )}
      <WorldLabel position={[arm.originX, ROPE_Y + 0.35, z0]} fontSize={0.06}>
        {arm.title}
      </WorldLabel>
    </group>
  )
}

function Dial({ dial }: { dial: DialSketch }) {
  const radius = 0.42
  const point = (tooth: number): [number, number, number] => {
    const angle = -tooth * ((Math.PI * 2) / dial.teeth)
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, 0]
  }
  return (
    <group position={[-1.15, 1.55, 2.6]}>
      {Array.from({ length: dial.teeth }, (_, tooth) => {
        const [x, y] = point(tooth)
        return (
          <mesh key={tooth} position={[x, y, 0]}>
            <sphereGeometry args={[tooth === 0 ? 0.075 : 0.05, 12, 12]} />
            <meshStandardMaterial color={tooth === 0 ? '#f0c14a' : '#d7d0c4'} emissive={tooth === 0 ? '#8a5a10' : '#000'} emissiveIntensity={0.3} />
          </mesh>
        )
      })}
      <Line points={dial.visit.map(point)} color="#e2b657" />
      <WorldLabel position={[0, -0.72, 0]} fontSize={0.07}>
        8 ząbków, krok o 3
      </WorldLabel>
    </group>
  )
}

function Inset({ inset }: { inset: RadiusInset }) {
  return (
    <group position={[1.7, 1.05, -1.7]}>
      <mesh>
        <ringGeometry args={[inset.glass - 0.012, inset.glass + 0.012, 64]} />
        <meshBasicMaterial color="#d7ecff" side={DoubleSide} />
      </mesh>
      {inset.beads.map((bead, index) => (
        <mesh key={bead.n} position={[bead.radius, 0, 0.04 + index * 0.05]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={bead.inside ? TONE.inside : TONE.outside} />
        </mesh>
      ))}
      <Note position={[0, -0.55, 0]} width={1.6}>
        {`${inset.title}. ${inset.note}`}
      </Note>
    </group>
  )
}

function Plate({
  label,
  position,
  onPress,
  width = 1.55,
  height = 0.16,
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
        <boxGeometry args={[width, height, 0.05]} />
        <meshStandardMaterial color="#243044" emissive="#e2b657" emissiveIntensity={0.2} />
      </mesh>
      <Text position={[0, 0, 0.04]} font={FONT} fontSize={0.055} color="#f6edd8" anchorX="center" anchorY="middle" maxWidth={width - 0.08} raycast={() => null}>
        {label}
      </Text>
    </group>
  )
}

export function ChamberMenu({ onAct }: { onAct: (id: string) => void }) {
  const entries: { key: string; label: string; y: number; press: string; heading: boolean }[] = []
  let y = 1.2
  for (const group of CHAMBER_MENU) {
    entries.push({ key: `h-${group.chapter}`, label: `Rozdział ${group.chapter}`, y, press: '', heading: true })
    y -= 0.16
    for (const id of group.ids) {
      entries.push({ key: `c-${id}`, label: chamberInfo(id).name, y, press: `chamber-${id}`, heading: false })
      y -= 0.2
    }
  }
  return (
    <group>
      {entries.map((entry) =>
        entry.heading ? (
          <Text key={entry.key} position={[0, entry.y, 0]} font={FONT} fontSize={0.05} color="#e2b657" anchorX="center" anchorY="middle">
            {entry.label}
          </Text>
        ) : (
          <Plate key={entry.key} label={entry.label} position={[0, entry.y, 0]} onPress={() => onAct(entry.press)} />
        ),
      )}
    </group>
  )
}

export function ChamberRoom({ chamber }: { chamber: ChamberState }) {
  const chamberAct = useTerra((state) => state.chamberAct)
  if (chamber.id == null) return null
  const sketch = chamberSketch(chamber.id)
  const shift = -chamber.along * POST_SPACING
  const span = chamberSteps(chamber.id) * POST_SPACING + 3
  return (
    <group>
      <color attach="background" args={['#101820']} />
      <hemisphereLight args={['#f7f1e4', '#1b2430', 0.9]} />
      <directionalLight position={[5, 12, 3]} intensity={1.2} color="#fff6e4" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -1]}>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color="#141c28" />
      </mesh>
      <group position={[-2.35, 1.35, 0.4]} rotation={[0, Math.PI, 0]}>
        {sketch.info.tasks.map((task, index) => (
          <group key={task.role} position={[0, 0.95 - index * 0.78, 0]}>
            <mesh>
              <boxGeometry args={[2.4, 0.72, 0.04]} />
              <meshStandardMaterial color="#f4efe4" />
            </mesh>
            <Text
              position={[0, 0, 0.03]}
              font={FONT}
              fontSize={0.045}
              maxWidth={2.25}
              color="#1c140c"
              anchorX="center"
              anchorY="middle"
              raycast={() => null}
            >
              {`${task.role} · ${task.level}\n${task.text}`}
            </Text>
          </group>
        ))}
      </group>
      <group position={[0, 0, shift]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, span / 2]}>
          <planeGeometry args={[12, span + 2]} />
          <meshStandardMaterial color="#1a2432" />
        </mesh>
        {sketch.rows.map((item) => (
          <PostRow key={item.id} row={item} magnifier={chamber.magnifier} />
        ))}
        {sketch.helices.map((arm) => (
          <Helix key={arm.id} arm={arm} />
        ))}
      </group>
      {sketch.dial && <Dial dial={sketch.dial} />}
      {sketch.inset && <Inset inset={sketch.inset} />}
      <group position={[1.45, 0.35, 1.15]}>
        <CodeDrums
          variant="console"
          drums={chamber.drums}
          focus={chamber.focus}
          open={chamber.open}
          onAct={chamberAct}
          status={chamber.feedback}
        />
      </group>
      <group position={[-3.15, 1.15, -1.2]}>
        <Plate label="−10 słupków" position={[0, 0.42, 0]} onPress={() => chamberAct('along-m10')} width={1.15} />
        <Plate label="−1" position={[0, 0.2, 0]} onPress={() => chamberAct('along-m1')} width={1.15} />
        <Plate label="+1" position={[0, -0.02, 0]} onPress={() => chamberAct('along-p1')} width={1.15} />
        <Plate label="+10 słupków" position={[0, -0.24, 0]} onPress={() => chamberAct('along-p10')} width={1.15} />
        <Plate label="lupa ×1" position={[0, -0.5, 0]} onPress={() => chamberAct('lupa-1')} width={1.15} />
        <Plate label="lupa ×10" position={[0, -0.72, 0]} onPress={() => chamberAct('lupa-10')} width={1.15} />
        <Plate label="lupa ×100" position={[0, -0.94, 0]} onPress={() => chamberAct('lupa-100')} width={1.15} />
        <Plate label="Otwórz" position={[0, -1.2, 0]} onPress={() => chamberAct('open-chamber')} width={1.15} />
        <Plate label="Ogród" position={[0, -1.42, 0]} onPress={() => chamberAct('leave-chamber')} width={1.15} />
      </group>
      <group position={[4.35, 1.35, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <ChamberMenu onAct={chamberAct} />
      </group>
      <WorldLabel position={[-3.15, 2.05, -1.2]} fontSize={0.07}>
        {`lupa ×${chamber.magnifier}`}
      </WorldLabel>
    </group>
  )
}
