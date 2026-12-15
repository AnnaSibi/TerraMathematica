// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

export type Frame = { x: number; y: number; w: number; h: number }

export const PANEL_MARGIN = 8
export const PANEL_MIN_W = 280
export const PANEL_MIN_H = 148

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampFrame(frame: Frame, vw: number, vh: number): Frame {
  const maxW = Math.max(PANEL_MIN_W, vw - PANEL_MARGIN * 2)
  const maxH = Math.max(PANEL_MIN_H, vh - PANEL_MARGIN * 2)
  const w = clamp(frame.w, PANEL_MIN_W, maxW)
  const h = clamp(frame.h, PANEL_MIN_H, maxH)
  return {
    x: clamp(frame.x, PANEL_MARGIN, Math.max(PANEL_MARGIN, vw - w - PANEL_MARGIN)),
    y: clamp(frame.y, PANEL_MARGIN, Math.max(PANEL_MARGIN, vh - h - PANEL_MARGIN)),
    w,
    h,
  }
}

export function panelStep(ctrl: boolean): number {
  return ctrl ? 4 : 20
}

/** Alt+strzałki przesuwa, Alt+Shift+strzałki zmienia rozmiar. */
export function nudgeFrame(
  frame: Frame,
  key: string,
  alt: boolean,
  shift: boolean,
  ctrl: boolean,
  vw: number,
  vh: number,
): Frame | null {
  if (!alt) return null
  const step = panelStep(ctrl)
  const next = { ...frame }
  if (shift) {
    if (key === 'ArrowRight') next.w += step
    else if (key === 'ArrowLeft') next.w -= step
    else if (key === 'ArrowDown') next.h += step
    else if (key === 'ArrowUp') next.h -= step
    else return null
  } else if (key === 'ArrowRight') next.x += step
  else if (key === 'ArrowLeft') next.x -= step
  else if (key === 'ArrowDown') next.y += step
  else if (key === 'ArrowUp') next.y -= step
  else return null
  return clampFrame(next, vw, vh)
}

export function blocksCharacterKeys(target: EventTarget | null, alt: boolean, ctrl: boolean, meta: boolean): boolean {
  if (alt || ctrl || meta) return true
  if (!target || !('tagName' in target)) return false
  const tag = (target as { tagName?: string }).tagName
  return tag === 'INPUT' || tag === 'TEXTAREA'
}
