import type { ModuleDef } from './types'

/**
 * Działy biorą się z pola `dzial` w YAML lekcji.
 * Terra Mathematica nie wnosi działów mechaniki z MechanicsVR.
 * Rozdziały bajki są w `src/terra/chapters.ts`.
 */
export function modulesByChapter(modules: ModuleDef[]): { id: string; short: string; modules: ModuleDef[] }[] {
  const ids: string[] = []
  for (const mod of modules) {
    const id = mod.dzial?.trim() || 'Lekcje'
    if (!ids.includes(id)) ids.push(id)
  }
  return ids.map((id) => ({
    id,
    short: id,
    modules: modules.filter((mod) => (mod.dzial?.trim() || 'Lekcje') === id),
  }))
}
