// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { createXRStore } from '@react-three/xr'
import { useEffect, useState } from 'react'

const laser = {
  rayModel: { color: '#f0d78c', maxLength: 18, opacity: 0.8, size: 0.012 },
  cursorModel: { color: '#f0d78c', size: 0.09 },
} as const

export const terraXr = createXRStore({
  offerSession: false,
  emulate: false,
  handTracking: true,
  layers: false,
  meshDetection: false,
  planeDetection: false,
  anchors: false,
  hitTest: false,
  bodyTracking: false,
  depthSensing: false,
  domOverlay: false,
  controller: {
    rayPointer: laser,
    grabPointer: false,
    teleportPointer: false,
  },
  hand: {
    rayPointer: laser,
    grabPointer: false,
    touchPointer: true,
    teleportPointer: false,
  },
})

export function exitTerraVR() {
  const session = terraXr.getState().session
  if (session) void session.end()
}

export function enterTerraVR() {
  return terraXr.enterVR()
}

export function useTerraImmersed() {
  const [immersed, setImmersed] = useState(() => terraXr.getState().session != null)
  useEffect(() => terraXr.subscribe((state) => setImmersed(state.session != null)), [])
  return immersed
}
