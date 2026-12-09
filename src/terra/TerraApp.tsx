// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect } from 'react'
import { TerraCanvas } from './scene/TerraCanvas'
import { useTerra } from './store'
import { TerraHud } from './ui/TerraHud'
import { exitTerraVR, useTerraImmersed } from './xr'

export default function TerraApp() {
  const immersed = useTerraImmersed()
  useEffect(() => {
    return () => {
      useTerra.getState().leave()
      exitTerraVR()
    }
  }, [])
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#9ec5e8]">
      <TerraCanvas />
      {!immersed && <TerraHud />}
    </div>
  )
}
