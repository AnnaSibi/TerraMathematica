// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_HUD_POS } from '../lab/vrEnv'
import { useSession } from './session'

describe('wejście do Terra Mathematica', () => {
  beforeEach(() => {
    useSession.setState({ screen: 'home', hudPos: [0, 0, 0] })
  })

  it('otwiera ogród i wraca do spisu rozdziałów', () => {
    useSession.getState().enterTerra()
    expect(useSession.getState().screen).toBe('terra')
    useSession.getState().exitTerra()
    expect(useSession.getState().screen).toBe('home')
  })

  it('reset panelu VR wraca do pozycji silnika', () => {
    useSession.getState().resetHudPos()
    expect(useSession.getState().hudPos).toEqual(DEFAULT_HUD_POS)
  })
})
