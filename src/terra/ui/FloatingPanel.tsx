// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { clampFrame, nudgeFrame, type Frame } from './panelFrame'

type Saved = Frame & { collapsed: boolean }

function storageKey(id: string): string {
  return `terra-panel:${id}`
}

function readSaved(id: string, fallback: Frame): Saved {
  try {
    const raw = localStorage.getItem(storageKey(id))
    if (!raw) return { ...fallback, collapsed: false }
    const parsed = JSON.parse(raw) as Partial<Saved>
    if (typeof parsed.x !== 'number' || typeof parsed.w !== 'number') return { ...fallback, collapsed: false }
    const frame = clampFrame(
      { x: parsed.x, y: parsed.y ?? fallback.y, w: parsed.w, h: parsed.h ?? fallback.h },
      window.innerWidth,
      window.innerHeight,
    )
    return { ...frame, collapsed: parsed.collapsed === true }
  } catch {
    return { ...fallback, collapsed: false }
  }
}

export function FloatingPanel({
  id,
  title,
  children,
  testId,
}: {
  id: string
  title: string
  children: ReactNode
  testId?: string
}) {
  const [box, setBox] = useState<Saved>(() => readSaved(id, defaultFrame(id)))

  useEffect(() => {
    localStorage.setItem(storageKey(id), JSON.stringify(box))
  }, [box, id])

  useEffect(() => {
    const onResize = () => {
      setBox((current) => ({ ...clampFrame(current, window.innerWidth, window.innerHeight), collapsed: current.collapsed }))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  function onTitlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button')) return
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    const originX = event.clientX
    const originY = event.clientY
    const start = { ...box }
    const move = (next: PointerEvent) => {
      setBox({
        ...clampFrame(
          { ...start, x: start.x + next.clientX - originX, y: start.y + next.clientY - originY },
          window.innerWidth,
          window.innerHeight,
        ),
        collapsed: start.collapsed,
      })
    }
    const up = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
  }

  function onResizePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    event.stopPropagation()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    const originX = event.clientX
    const originY = event.clientY
    const start = { ...box }
    const move = (next: PointerEvent) => {
      setBox({
        ...clampFrame(
          { ...start, w: start.w + next.clientX - originX, h: start.h + next.clientY - originY },
          window.innerWidth,
          window.innerHeight,
        ),
        collapsed: false,
      })
    }
    const up = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
  }

  return (
    <section
      tabIndex={0}
      data-testid={testId ?? `terra-window-${id}`}
      aria-label={title}
      className="pointer-events-auto fixed flex flex-col overflow-hidden rounded-3xl border border-amber-200/30 bg-[#120e08]/92 text-amber-50 shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70"
      style={{ left: box.x, top: box.y, width: box.w, height: box.collapsed ? undefined : box.h, zIndex: 30 }}
      onKeyDown={(event) => {
        const next = nudgeFrame(box, event.key, event.altKey, event.shiftKey, event.ctrlKey || event.metaKey, window.innerWidth, window.innerHeight)
        if (!next) return
        event.preventDefault()
        event.stopPropagation()
        setBox({ ...next, collapsed: box.collapsed })
      }}
    >
      <div
        className="flex cursor-grab touch-none items-center gap-2 border-b border-white/10 px-3 py-2 active:cursor-grabbing"
        onPointerDown={onTitlePointerDown}
      >
        <h2 className="min-w-0 flex-1 truncate font-serif text-xl text-white">{title}</h2>
        <button type="button" className="rounded-lg border border-white/20 px-2 py-1 text-xs" onClick={() => setBox((current) => ({ ...current, collapsed: !current.collapsed }))}>
          {box.collapsed ? 'Rozwiń' : 'Zwiń'}
        </button>
        <button
          type="button"
          className="rounded-lg border border-white/20 px-2 py-1 text-xs"
          onClick={() => setBox({ ...defaultFrame(id), collapsed: false })}
        >
          Domyślne
        </button>
      </div>
      {box.collapsed ? null : <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>}
      {box.collapsed ? null : (
        <button
          type="button"
          aria-label="Zmień rozmiar"
          data-testid={`terra-resize-${id}`}
          className="absolute bottom-1 right-1 h-7 w-7 touch-none cursor-nwse-resize rounded-md border border-amber-200/40 bg-black/40"
          onPointerDown={onResizePointerDown}
        />
      )}
    </section>
  )
}

function defaultFrame(id: string): Frame {
  const vw = typeof window === 'undefined' ? 1024 : window.innerWidth
  const vh = typeof window === 'undefined' ? 768 : window.innerHeight
  const w = Math.min(560, vw - 24)
  const h = Math.min(id === 'opowiesc' ? 460 : 360, Math.round(vh * 0.58))
  const x = id === 'wejscie' ? Math.round((vw - w) / 2) : 16
  const y = Math.max(PANEL_TOP, vh - h - 16)
  return clampFrame({ x, y, w, h }, vw, vh)
}

const PANEL_TOP = 88
