// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useFrame } from '@react-three/fiber'
import { useXR } from '@react-three/xr'
import { useRef } from 'react'
import { useTerra } from '../store'
import type { Pose } from '../story/stations'

const STEP_GAP = 300

export function FollowCam({ pose, eyes }: { pose: Pose; eyes: boolean }) {
  const last = useRef(0)
  const session = useXR((state) => state.session)
  useFrame(({ camera }) => {
    const lookY = eyes ? 1.45 : 1.25
    if (eyes) {
      camera.position.set(pose.x, 1.55, pose.z)
    } else {
      camera.position.set(pose.x - Math.sin(pose.yaw) * 2.4, 1.7, pose.z - Math.cos(pose.yaw) * 2.4)
    }
    camera.lookAt(pose.x, lookY, pose.z)
    if (!session) return
    const now = performance.now()
    if (now - last.current < STEP_GAP) return
    for (const source of session.inputSources) {
      const axes = source.gamepad?.axes
      if (!axes || axes.length < 2) continue
      const x = axes.length >= 4 ? (axes[2] ?? 0) : (axes[0] ?? 0)
      const y = axes.length >= 4 ? (axes[3] ?? 0) : (axes[1] ?? 0)
      if (Math.hypot(x, y) < 0.65) continue
      last.current = now
      const yaw = pose.yaw + Math.atan2(x, -y)
      useTerra.getState().storyAct({ type: 'move', yaw, forward: 1 })
      break
    }
  })
  return null
}
