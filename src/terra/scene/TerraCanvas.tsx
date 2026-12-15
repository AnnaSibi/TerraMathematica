// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { XR, useXR } from '@react-three/xr'
import { useEffect } from 'react'
import { useTerra } from '../store'
import { autoView, VIEWS, type ViewId } from '../views'
import { terraXr } from '../xr'
import { ChamberRoom } from './ChamberRoom'
import { ReturnPad } from './Teleporters'
import { Garden } from './Garden'
import { FollowCam } from './Follow'
import { StoryStage } from './StoryStage'

type OrbitHandle = {
  target: { set: (x: number, y: number, z: number) => void }
  update: () => void
}

function CameraRig({ view }: { view: ViewId }) {
  const camera = useThree((state) => state.camera)
  const get = useThree((state) => state.get)
  useEffect(() => {
    const spec = VIEWS[view]
    let alive = true
    let frame = 0
    const apply = () => {
      if (!alive) return
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2])
      const orbit = get().controls as OrbitHandle | null
      if (!orbit) {
        frame = requestAnimationFrame(apply)
        return
      }
      orbit.target.set(spec.target[0], spec.target[1], spec.target[2])
      orbit.update()
    }
    apply()
    return () => {
      alive = false
      cancelAnimationFrame(frame)
    }
  }, [view, camera, get])
  return null
}

function DeskOrbit() {
  const inXR = useXR((state) => state.session != null)
  return (
    <OrbitControls
      enabled={!inXR}
      enableDamping
      makeDefault
      dampingFactor={0.08}
      minDistance={1.1}
      maxDistance={30}
      target={[0.15, 1.05, 4.3]}
    />
  )
}

function ChamberWheel() {
  const gl = useThree((state) => state.gl)
  const chamberId = useTerra((state) => state.chamber.id)
  const chamberAct = useTerra((state) => state.chamberAct)
  useEffect(() => {
    if (chamberId == null) return
    const element = gl.domElement
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      event.stopPropagation()
      chamberAct(event.deltaY > 0 ? 'along-p1' : 'along-m1')
    }
    element.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => element.removeEventListener('wheel', onWheel, { capture: true })
  }, [chamberId, gl, chamberAct])
  return null
}

export function TerraCanvas() {
  const game = useTerra((s) => s.game)
  const chamber = useTerra((s) => s.chamber)
  const drumFocus = useTerra((s) => s.drumFocus)
  const viewLock = useTerra((s) => s.viewLock)
  const act = useTerra((s) => s.act)
  const storyAct = useTerra((s) => s.storyAct)
  const table = useTerra((s) => s.table)
  const eyes = useTerra((s) => s.eyes)
  const follow = table?.self && chamber.id == null ? table.story.places[table.self] : null
  const view = chamber.id != null ? 'komnata' : (viewLock ?? autoView(game))
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: VIEWS.ogrod.pos, fov: 48, near: 0.05, far: 240 }}
      onCreated={({ gl }) => {
        gl.setClearColor('#b7d4ef')
        gl.domElement.style.touchAction = 'none'
      }}
    >
      <XR store={terraXr}>
        {chamber.id != null ? null : table ? (
          <StoryStage
            story={table.story}
            game={game}
            self={table.self}
            onInteract={(id, value) => storyAct({ type: 'set-interact', id, value })}
          />
        ) : (
          <Garden game={game} onAct={act} drumFocus={drumFocus} />
        )}
        {chamber.id != null ? (
          <>
            <color attach="background" args={['#101820']} />
            <ChamberRoom chamber={chamber} />
            {table?.self && table.story.visits[table.self] != null && table.story.phase !== 'chamber' ? <ReturnPad /> : null}
          </>
        ) : null}
        {follow ? null : <DeskOrbit />}
        <ChamberWheel />
        {follow ? <FollowCam pose={follow} eyes={eyes} /> : <CameraRig view={view} />}
      </XR>
    </Canvas>
  )
}
