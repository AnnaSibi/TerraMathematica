// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Fragment OCR z książeczki i dokładny zapis pokazywany uczniom.
 * Ułamek i potęga są sprawdzone z układem PDF oraz z bloku FAKTY, nie z domysłu.
 * `plain` jest tym, co zostaje po zdjęciu znaczników {{ }} z pola display.
 */
export type FormulaFix = {
  ocr: string
  plain: string
}

export const FORMULA_FIXES: readonly FormulaFix[] = [
  { ocr: '𝑛1', plain: '1/n' },
  { ocr: '2110', plain: '1/2^10' },
  { ocr: '𝑎𝑛+1 − 𝑎𝑛 > 0', plain: 'a_{n+1} − a_n > 0' },
  { ocr: '𝑞 𝑛', plain: 'q^n' },
  { ocr: '(1 + 𝑛1 )', plain: '(1 + 1/n)^n' },
  { ocr: '3𝑛+1', plain: '(3n + 1)/(n + 2)' },
  { ocr: '∞ ∞ = 1', plain: '∞/∞ = 1' },
  { ocr: '𝑛2 + 𝑛 − 𝑛', plain: '√(n^2 + n) − n' },
  { ocr: '1∞', plain: '1^∞' },
  { ocr: '∞ ∞', plain: '∞/∞' },
  { ocr: 'i1 ∞', plain: '1^∞' },
  { ocr: 'sin𝑥 𝑥', plain: '(sin x)/x' },
  { ocr: '𝑒 𝑥−1', plain: '(e^x − 1)/x' },
  { ocr: '𝑥𝑥−2 −4', plain: '(x^2 − 4)/(x − 2)' },
  { ocr: 'typu 00', plain: '0/0' },
  { ocr: '𝑥+sin 𝑥 𝑥', plain: '(x + sin x)/x' },
]

/** Tekst widoczny dla ucznia: bez znaczników wzoru. */
export function shownLine(display: string): string {
  return display.replaceAll('{{', '').replaceAll('}}', '')
}
