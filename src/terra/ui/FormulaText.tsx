// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { ReactNode } from 'react'

function fraction(num: ReactNode, den: ReactNode) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.85em] leading-none">
      <span className="border-b border-current px-0.5 pb-px">{num}</span>
      <span className="px-0.5 pt-px">{den}</span>
    </span>
  )
}

function sup(base: ReactNode, exp: ReactNode) {
  return (
    <>
      {base}
      <sup className="text-[0.7em]">{exp}</sup>
    </>
  )
}

function sub(base: ReactNode, index: ReactNode) {
  return (
    <>
      {base}
      <sub className="text-[0.7em]">{index}</sub>
    </>
  )
}

/** Wzór z {{ }} jako ułamek albo potęga. Nieznany zapis zostaje czytelny liniowo. */
function Formula({ src }: { src: string }) {
  switch (src) {
    case '1/n':
      return fraction('1', 'n')
    case '1/2^10':
      return fraction('1', sup('2', '10'))
    case 'a_{n+1} − a_n > 0':
      return (
        <>
          {sub('a', 'n+1')} − {sub('a', 'n')} &gt; 0
        </>
      )
    case 'q^n':
      return sup('q', 'n')
    case 'q^n → 0':
      return <>{sup('q', 'n')} → 0</>
    case '(1 + 1/n)^n':
      return sup(<>(1 + {fraction('1', 'n')})</>, 'n')
    case '(3n + 1)/(n + 2)':
      return fraction('3n + 1', 'n + 2')
    case '∞/∞':
      return fraction('∞', '∞')
    case '∞/∞ = 1':
      return <>{fraction('∞', '∞')} = 1</>
    case '√(n^2 + n) − n':
      return <>√({sup('n', '2')} + n) − n</>
    case '1^∞':
      return sup('1', '∞')
    case '(sin x)/x':
      return fraction('sin x', 'x')
    case '(e^x − 1)/x':
      return fraction(<>{sup('e', 'x')} − 1</>, 'x')
    case '(x^2 − 4)/(x − 2)':
      return fraction(<>{sup('x', '2')} − 4</>, 'x − 2')
    case '0/0':
      return fraction('0', '0')
    case '(x + sin x)/x':
      return fraction('x + sin x', 'x')
    default:
      return <>{src}</>
  }
}

export function FormulaText({
  display,
  className,
  as = 'p',
}: {
  display: string
  className?: string
  as?: 'p' | 'span'
}) {
  const parts = display.split(/(\{\{[\s\S]*?\}\})/g)
  const Tag = as
  return (
    <Tag className={className}>
      {parts.map((part, index) =>
        part.startsWith('{{') && part.endsWith('}}') ? (
          <Formula key={index} src={part.slice(2, -2)} />
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </Tag>
  )
}
