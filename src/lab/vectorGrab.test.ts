import { describe, expect, it } from 'vitest'
import {
  SHAFT_HIT_RADIUS,
  TIP_HIT_RADIUS,
  TIP_Z_BIAS,
  ZERO_HANDLE_RADIUS,
  ZERO_LEN,
  grabHandlePoint,
  isTipGrab,
  showFatHitCylinder,
  showZeroTipHandle,
  vectorMeshRaycast,
} from './vectorGrab'

describe('chwyt wektora', () => {
  const from: [number, number, number] = [0, 0, 0]
  const to: [number, number, number] = [1.5, 1, 0]
  const mid: [number, number, number] = [0.6, 0.4, 0]
  const center: [number, number, number] = [0.75, 0.5, 0]

  it('uchwyt scale, tip, orbit i grabAnchor tip siedzi na grocie, lekko przed tłem', () => {
    for (const spec of [
      { constraint: 'scale' as const, grabAnchor: 'tip' as const },
      { constraint: 'tip' as const },
      { constraint: 'orbit' as const },
      { constraint: 'free' as const, grabAnchor: 'tip' as const },
    ]) {
      expect(isTipGrab(spec)).toBe(true)
      expect(grabHandlePoint(spec, from, to, center, false, mid)).toEqual([1.5, 1, TIP_Z_BIAS])
    }
    expect(TIP_HIT_RADIUS).toBeGreaterThanOrEqual(0.26)
    expect(TIP_HIT_RADIUS).toBeLessThanOrEqual(0.3)
  })

  it('obrót i ogon zostają przy środku albo początku', () => {
    expect(grabHandlePoint({ constraint: 'spin' }, from, to, center, false, mid)).toEqual(center)
    expect(grabHandlePoint({ constraint: 'free' }, from, to, center, true, mid)).toEqual(from)
    expect(grabHandlePoint({ constraint: 'free' }, from, to, center, false, mid)).toEqual(mid)
  })

  it('wektor tła nie ma grubego walca; pick false gasi promień', () => {
    expect(showFatHitCylinder({})).toBe(true)
    expect(showFatHitCylinder({ pick: true })).toBe(true)
    expect(showFatHitCylinder({ pick: false })).toBe(false)
    expect(vectorMeshRaycast({ pick: false })).toBe(false)
    expect(vectorMeshRaycast({})).toBe(true)
    expect(SHAFT_HIT_RADIUS).toBeCloseTo(0.34)
  })

  it('przy długości poniżej progu scale zostawia kulkę na końcu', () => {
    const spec = { constraint: 'scale' as const, grabAnchor: 'tip' as const }
    expect(showZeroTipHandle(spec, ZERO_LEN - 0.01)).toBe(true)
    expect(showZeroTipHandle(spec, ZERO_LEN)).toBe(false)
    expect(showZeroTipHandle({ constraint: 'free' }, 0)).toBe(false)
    expect(ZERO_HANDLE_RADIUS).toBeCloseTo(0.24)
  })
})
