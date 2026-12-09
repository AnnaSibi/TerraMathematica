// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { XR, useXR } from '@react-three/xr'
import { useEffect } from 'react'
import { useTerra } from '../store'
import { autoView, VIEWS, type ViewId } from '../views'
import { terraXr } from '../xr'
import { Garden } from './Garden'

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
      minDistance={2.2}
      maxDistance={24}
      target={[0.15, 1.05, 4.3]}
    />
  )
}

export function TerraCanvas() {
  const game = useTerra((s) => s.game)
  const viewLock = useTerra((s) => s.viewLock)
  const act = useTerra((s) => s.act)
  const view = viewLock ?? autoView(game)
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: VIEWS.ogrod.pos, fov: 48, near: 0.08, far: 80 }}
      onCreated={({ gl }) => {
        gl.setClearColor('#b7d4ef')
        gl.domElement.style.touchAction = 'none'
      }}
    >
      <XR store={terraXr}>
        <Garden game={game} onAct={act} />
        <DeskOrbit />
        <CameraRig view={view} />
      </XR>
    </Canvas>
  )
}
