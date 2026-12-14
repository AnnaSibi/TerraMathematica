/**
 * Krótki spis dokumentacji Terra Mathematica.
 * Uruchomienie: npx --yes tsx scripts/export-docs.ts
 * Wynik ma być stabilny: CI porównuje drzewo po tym skrypcie.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'docs')

const text = `<!--
SPDX-FileCopyrightText: 2026 Politechnika Warszawska
SPDX-License-Identifier: CC-BY-SA-4.0
-->

# Dokumentacja Terra Mathematica

Lekcje tego programu to rozdziały matematyki. Grywalne są wszystkie pięć rozdziałów opowieści oraz dziewięć komnat Korytarza Granic. Spis tytułów jest w [\`src/terra/chapters.ts\`](../src/terra/chapters.ts).

Opis rozdziału 1: [../src/terra/README.md](../src/terra/README.md).

Silnik ładowania modułów z YAML zostaje: [\`src/curriculum/loadBundled.ts\`](../src/curriculum/loadBundled.ts) i [\`scripts/loadKursFs.ts\`](../scripts/loadKursFs.ts). Katalog \`docs/lekcje\` jest pusty, dopóki nie dojdzie kolejna lekcja matematyki w YAML. Lekcji mechaniki z MechanicsVR i ich nagrań w tym repozytorium nie ma.
`

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'README.md'), text)
console.log('Dokumentacja: docs/README.md')
