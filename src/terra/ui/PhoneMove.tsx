// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useRef, useState } from 'react'
import { Button } from '../../ui/Button'
import { useTerra } from '../store'
import { blocksCharacterKeys } from './panelFrame'

const STEP_GAP = 300
const LINEAR_PEAK = 2.4
const GRAVITY_PEAK = 3.4

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<PermissionState>
}
type OrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>
}

function headingOf(event: DeviceOrientationEvent): number | null {
  const webkit = event as DeviceOrientationEvent & { webkitCompassHeading?: number }
  if (typeof webkit.webkitCompassHeading === 'number') return webkit.webkitCompassHeading
  if (typeof event.alpha !== 'number') return null
  return (360 - event.alpha) % 360
}

export function PhoneMove({ active }: { active: boolean }) {
  const storyAct = useTerra((state) => state.storyAct)
  const places = useTerra((state) => state.table?.story.places)
  const self = useTerra((state) => state.table?.self)
  const [motion, setMotion] = useState<'off' | 'on' | 'denied'>('off')
  const [note, setNote] = useState('')
  const heading0 = useRef<number | null>(null)
  const heading = useRef(0)
  const lastStep = useRef(0)

  useEffect(() => {
    if (!active || motion !== 'on') return
    const onOrientation = (event: DeviceOrientationEvent) => {
      const next = headingOf(event)
      if (next != null) heading.current = next
    }
    const onMotion = (event: DeviceMotionEvent) => {
      const linear = event.acceleration
      const gravity = event.accelerationIncludingGravity
      const linearMag =
        linear && linear.x != null && linear.y != null && linear.z != null
          ? Math.hypot(linear.x, linear.y, linear.z)
          : null
      const gravityDev =
        gravity && gravity.x != null && gravity.y != null && gravity.z != null
          ? Math.abs(Math.hypot(gravity.x, gravity.y, gravity.z) - 9.81)
          : null
      const peak = linearMag ?? gravityDev
      const threshold = linearMag != null ? LINEAR_PEAK : GRAVITY_PEAK
      const now = performance.now()
      if (peak == null || peak < threshold || now - lastStep.current < STEP_GAP) return
      if (heading0.current == null) return
      lastStep.current = now
      const yaw = ((heading.current - heading0.current) * Math.PI) / 180
      storyAct({ type: 'move', yaw, forward: 1 })
    }
    window.addEventListener('deviceorientation', onOrientation)
    window.addEventListener('devicemotion', onMotion)
    return () => {
      window.removeEventListener('deviceorientation', onOrientation)
      window.removeEventListener('devicemotion', onMotion)
    }
  }, [active, motion, storyAct])

  useEffect(() => {
    if (!active || !self || !places) return
      const onKey = (event: KeyboardEvent) => {
      if (blocksCharacterKeys(event.target, event.altKey, event.ctrlKey, event.metaKey)) return
      const pose = places[self]
      if (!pose) return
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        storyAct({ type: 'move', yaw: pose.yaw + 0.45, forward: 0 })
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        storyAct({ type: 'move', yaw: pose.yaw - 0.45, forward: 0 })
      } else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
        storyAct({ type: 'move', yaw: pose.yaw, forward: 1 })
      } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
        storyAct({ type: 'move', yaw: pose.yaw, forward: -1 })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, places, self, storyAct])

  if (!active || !self) return null
  const pose = places?.[self]

  async function enableMotion() {
    try {
      const orientation = DeviceOrientationEvent as OrientationEventWithPermission
      const motionEvent = DeviceMotionEvent as MotionEventWithPermission
      if (orientation.requestPermission) {
        const allowed = await orientation.requestPermission()
        if (allowed !== 'granted') {
          setMotion('denied')
          setNote('Przeglądarka nie dała dostępu do orientacji.')
          return
        }
      }
      if (motionEvent.requestPermission) {
        const allowed = await motionEvent.requestPermission()
        if (allowed !== 'granted') {
          setMotion('denied')
          setNote('Przeglądarka nie dała dostępu do ruchu.')
          return
        }
      }
      setMotion('on')
      setNote('Ruch włączony. Ustaw telefon i naciśnij „Tu jest przód”.')
    } catch {
      setMotion('denied')
      setNote('To urządzenie nie udostępnia ruchu.')
    }
  }

  return (
    <div className="pointer-events-auto mt-2 flex flex-wrap gap-2" data-testid="terra-move">
      <Button size="sm" variant="outline" data-testid="terra-motion" onClick={() => void enableMotion()}>
        Włącz ruch telefonem
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="terra-calibrate"
        onClick={() => {
          heading0.current = heading.current
          setNote('Przód ustawiony. Krok idzie w tę stronę.')
        }}
      >
        Tu jest przód
      </Button>
      <Button size="sm" variant="outline" onClick={() => pose && storyAct({ type: 'move', yaw: pose.yaw + 0.45, forward: 0 })}>
        Lewo
      </Button>
      <Button size="sm" data-testid="terra-step" onClick={() => pose && storyAct({ type: 'move', yaw: pose.yaw, forward: 1 })}>
        Krok
      </Button>
      <Button size="sm" variant="outline" onClick={() => pose && storyAct({ type: 'move', yaw: pose.yaw - 0.45, forward: 0 })}>
        Prawo
      </Button>
      {note && <p className="w-full text-xs text-amber-100/80">{note}</p>}
    </div>
  )
}
