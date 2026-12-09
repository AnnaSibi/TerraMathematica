// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { mul, sub, type Rat } from './rational'

export type Rect = { x0: Rat; x1: Rat; y0: Rat; y1: Rat }

export function rectArea(r: Rect): Rat {
  return mul(sub(r.x1, r.x0), sub(r.y1, r.y0))
}
