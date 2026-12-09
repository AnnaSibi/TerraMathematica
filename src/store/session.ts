// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { create } from 'zustand'
import type { Vec3 } from '../lib/vec'
import { DEFAULT_HUD_POS, type VrEnv } from '../lab/vrEnv'

export type Pose = { from: Vec3; to: Vec3 }
export type ScreenId = 'home' | 'terra'

type SessionState = {
  screen: ScreenId
  muted: boolean
  vrEnv: VrEnv
  hudPos: Vec3
  dragging: boolean
  grabHover: boolean
  enterTerra: () => void
  exitTerra: () => void
  setMuted: (muted: boolean) => void
  setDragging: (dragging: boolean) => void
  setGrabHover: (grabHover: boolean) => void
  setVrEnv: (env: VrEnv) => void
  setHudPos: (pos: Vec3) => void
  resetHudPos: () => void
}

export const useSession = create<SessionState>((set) => ({
  screen: 'home',
  muted: false,
  vrEnv: 'story',
  hudPos: DEFAULT_HUD_POS,
  dragging: false,
  grabHover: false,
  enterTerra: () => set({ screen: 'terra' }),
  exitTerra: () => set({ screen: 'home' }),
  setMuted: (muted) => set({ muted }),
  setDragging: (dragging) => set({ dragging }),
  setGrabHover: (grabHover) => set({ grabHover }),
  setVrEnv: (vrEnv) => set({ vrEnv }),
  setHudPos: (hudPos) => set({ hudPos }),
  resetHudPos: () => set({ hudPos: DEFAULT_HUD_POS }),
}))
