// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { blocksCharacterKeys, clampFrame, nudgeFrame, panelStep } from './panelFrame'

describe('ramka panelu', () => {
  const view = { w: 800, h: 600 }

  it('nie wychodzi poza ekran i trzyma minimalny rozmiar', () => {
    const clamped = clampFrame({ x: -40, y: 900, w: 20, h: 2000 }, view.w, view.h)
    expect(clamped.x).toBeGreaterThanOrEqual(8)
    expect(clamped.y).toBeGreaterThanOrEqual(8)
    expect(clamped.x + clamped.w).toBeLessThanOrEqual(view.w - 8)
    expect(clamped.y + clamped.h).toBeLessThanOrEqual(view.h - 8)
    expect(clamped.w).toBeGreaterThanOrEqual(280)
    expect(clamped.h).toBeGreaterThanOrEqual(148)
  })

  it('Alt+strzałki przesuwa o 20 px, z Ctrl o 4, Alt+Shift zmienia rozmiar', () => {
    const start = { x: 40, y: 40, w: 320, h: 200 }
    expect(panelStep(false)).toBe(20)
    expect(panelStep(true)).toBe(4)
    expect(nudgeFrame(start, 'ArrowRight', true, false, false, view.w, view.h)?.x).toBe(60)
    expect(nudgeFrame(start, 'ArrowRight', true, false, true, view.w, view.h)?.x).toBe(44)
    expect(nudgeFrame(start, 'ArrowDown', true, true, false, view.w, view.h)?.h).toBe(220)
    expect(nudgeFrame(start, 'ArrowRight', false, false, false, view.w, view.h)).toBeNull()
  })

  it('strzałki postaci milkną w polu tekstowym i przy Alcie', () => {
    expect(blocksCharacterKeys(null, false, false, false)).toBe(false)
    expect(blocksCharacterKeys(null, true, false, false)).toBe(true)
    expect(blocksCharacterKeys({ tagName: 'INPUT' } as unknown as EventTarget, false, false, false)).toBe(true)
    expect(blocksCharacterKeys({ tagName: 'BUTTON' } as unknown as EventTarget, false, false, false)).toBe(false)
  })
})
