// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { ChamberId } from '../math/chambers'
import type { SolverId } from './cast'
import type { RoundId } from './relayBook'

export type Choice = 'A' | 'B' | 'C'

export type QuizItem = {
  cast: SolverId
  prompt: string
  options: readonly [string, string, string]
  answer: Choice
  why: string
}

export type ChapterBook = {
  id: RoundId
  title: string
  scenes: readonly string[]
  quiz: readonly QuizItem[]
  relay: readonly [string, string, string]
  relayWhy: readonly [string, string, string]
  chambers: readonly ChamberId[]
}

/**
 * Sześć pytań quizu z książeczki. Iwo dostaje 1 i 3, Maria 2 i 4, Jan 5 i 6 —
 * te same pytania, podzielone według poziomu, bez nowych treści.
 */
function quiz(
  rows: readonly [
    [string, string, string, string, Choice, string],
    [string, string, string, string, Choice, string],
    [string, string, string, string, Choice, string],
    [string, string, string, string, Choice, string],
    [string, string, string, string, Choice, string],
    [string, string, string, string, Choice, string],
  ],
): QuizItem[] {
  const casts: SolverId[] = ['iwo', 'maria', 'iwo', 'maria', 'jan', 'jan']
  return rows.map((row, index) => ({
    cast: casts[index],
    prompt: row[0],
    options: [row[1], row[2], row[3]],
    answer: row[4],
    why: row[5],
  }))
}

export const STORY_CHAPTERS: readonly ChapterBook[] = [
  {
    id: 1,
    title: 'Schody, które dzielą drogę na pół',
    scenes: [
      'Poranek w ogrodzie Euklidesa pachniał wilgotną trawą i miętą. Na wzgórzu stała złota brama, a pod nią napis: „Podaj mi odległość, a wskażę ci stopień, od którego zawsze będziesz bliżej”. Euklides powiedział, że cała droga ma długość jednego odcinka. Pierwszy stopień zabiera połowę, drugi połowę reszty, i tak bez końca.',
      'Iwo położył kwadratowy kafel i zamalował połowę, potem ćwierć, ósmą, szesnastą i trzydziestą drugą. Po pięciu krokach zostaje 1/32, a zamalowane jest 31/32. Maria zapisała: po n krokach zostaje 1/2^n, a zamalowane jest 1 − 1/2^n. Euklides dodał, że dziesięć kroków zostawia mniej niż jedną tysięczną, bo 2^10 = 1024.',
      'Maria nazwała to ciągiem: lista liczb, w której każda ma swój numer. Odległość do bramy to a_n = 1/2^n. Drugi ciąg Iwa to b_n = 1/n. Oba zmierzają do zera, ale połówkowy robi to szybciej: dla n = 10 jest około 0,00098 wobec 0,1.',
      'Jan odczytał definicję: ciąg ma granicę g, jeśli dla każdego ε > 0 istnieje N takie, że dla każdego n ≥ N zachodzi |a_n − g| < ε. Dla b_n = 1/n i ε = 1/100 wystarczy N = 101, bo przy n = 100 jest równość, a nierówność jest ostra. Iwo podsumował: granica to miejsce, do którego droga zmierza, nawet jeśli nigdy go nie dotknie.',
    ],
    quiz: quiz([
      ['Po dwóch krokach zamalowane jest:', '1/2', '3/4', '1', 'B', 'Po dwóch krokach zamalowane jest 1/2 + 1/4 = 3/4.'],
      ['Po n krokach zostaje niezamalowana część równa:', '1/n', '1 − 1/2^n', '1/2^n', 'C', 'Zamalowane jest 1 − 1/2^n, więc zostaje 1/2^n.'],
      ['Ciąg to:', 'lista liczb, w której każda ma swój numer', 'pojedyncza liczba', 'funkcja określona tylko dla x = 0', 'A', 'Ciąg to lista liczb, w której każda ma swój numer.'],
      ['Które zdanie jest prawdziwe?', 'Ciąg 1/n zmierza do 0, ale nigdy nie jest równy 0', 'Ciąg 1/n ma granicę 1', 'Ciąg 1/n rośnie', 'A', 'Wyrazy 1/n zbliżają się do 0, ale żaden nie jest równy 0.'],
      ['Dla b_n = 1/n i ε = 1/100 wystarczy wziąć:', 'N = 99', 'N = 101', 'N = 10', 'B', '1/n < 1/100 dla n > 100, więc N = 101. Przy n = 100 jest równość.'],
      ['Definicja granicy ciągu wymaga, aby:', 'od pewnego miejsca wyrazy leżały bliżej niż ε od g, dla każdego ε > 0', 'wyraz a_100 był równy g', 'ciąg był rosnący', 'A', 'Od pewnego miejsca wyrazy leżą bliżej niż ε od g, dla każdego ε > 0.'],
    ]),
    relay: [
      'Iwo składa kartkę, aż ma 16 równych części. Po ilu złożeniach? To K1.',
      'Maria: ε = 1/(250·K1). Najmniejsze n takie, że 1/2^n < ε. To K2. Sprawdź też, że 1/2^n maleje do zera szybciej niż 1/n.',
      'Jan: ε = 1/(10·K2). Najmniejsze N takie, że dla każdego n ≥ N jest 1/n < ε. Nierówność jest ostra. To K3.',
    ],
    relayWhy: [
      'Po złożeniach kartka ma 2, 4, 8, 16 części. Szesnaście części jest po 4 złożeniach.',
      'ε = 1/(250·4) = 1/1000. 2^9 = 512 < 1000, a 2^10 = 1024 > 1000, więc n = 10.',
      'ε = 1/100. 1/n < 1/100 dla n > 100. Przy n = 100 jest równość, więc N = 101.',
    ],
    chambers: [3],
  },
  {
    id: 2,
    title: 'Dwa rodzaje schodów – ciąg arytmetyczny i geometryczny',
    scenes: [
      'Schody rozdzieliły się. Po lewej leżały kamyki 3, 7, 11, 15, 19: za każdym razem o cztery więcej. Maria zapisała ciąg arytmetyczny a_n = 3 + 4(n − 1) = 4n − 1. Dwudziesty stopień ma 79 kamyków, a suma pierwszych pięciu to 55.',
      'Po prawej kamyki 3, 6, 12, 24, 48 podwajały się. To ciąg geometryczny b_n = 3·2^(n−1). Suma pięciu wyrazów wynosi 93. Dalej stał ciąg 81, 27, 9, 3, 1 o ilorazie 1/3.',
      'Maria odróżniła ciąg rosnący, malejący i niemonotoniczny. Ciąg 8, −4, 2, −1, 1/2, … skacze, a mimo to zbliża się do zera. Jan pokazał, że q^n → 0, gdy |q| < 1, i że suma szeregu geometrycznego kafla, b1 = 1/2 i q = 1/2, wynosi 1. Na koniec: ciąg rosnący i ograniczony z góry ma granicę.',
    ],
    quiz: quiz([
      ['W ciągu 3, 7, 11, 15, 19, … różnica wynosi:', '3', '4', '7', 'B', '7 − 3 = 4 i 11 − 7 = 4, więc r = 4.'],
      ['Dwudziesty wyraz ciągu a_n = 4n − 1 to:', '79', '80', '83', 'A', 'a_20 = 4·20 − 1 = 79.'],
      ['Suma pierwszych pięciu wyrazów 3, 6, 12, 24, 48 wynosi:', '93', '48', '96', 'A', '3 + 6 + 12 + 24 + 48 = 93.'],
      ['Ciąg geometryczny b1 = 81, q = 1/3 jest:', 'rosnący', 'malejący', 'niemonotoniczny', 'B', 'Iloraz 1/3 jest mniejszy od 1, a b1 > 0, więc wyrazy maleją.'],
      ['Suma szeregu 1/2 + 1/4 + 1/8 + … jest równa:', '1/2', '1', '2', 'B', 'Szereg z b1 = 1/2 i q = 1/2 ma sumę 1.'],
      ['Który ciąg nie jest monotoniczny, ale ma granicę?', '8, −4, 2, −1, 1/2, …', '1, 2, 3, 4, …', '1, 1/2, 1/3, …', 'A', 'Ciąg zmienia znak i zmierza do 0.'],
    ]),
    relay: [
      'Iwo liczy kamyki 5, 8, 11, 14, 17. Za każdym razem przybywają 3. Wynik K1 to ostatnia z tych liczb.',
      'Maria: K1 = 5 + 4r. Wyznacz różnicę r. To K2. Potem a_n = 5 + K2(n − 1).',
      'Jan: b_n = K2·2^(n−1), suma S_n = K2(2^n − 1). Najmniejsze n, dla którego S_n > 1000. To K3.',
    ],
    relayWhy: [
      'Kamyki 5, 8, 11, 14, 17. Piąty wyraz to 17, a przyrost wynosi 3.',
      '17 = 5 + 4r daje r = 3. Wtedy a_n = 3n + 2.',
      'S_n = 3(2^n − 1). S_8 = 765 ≤ 1000, a S_9 = 1533 > 1000, więc n = 9.',
    ],
    chambers: [1, 2, 4, 8],
  },
  {
    id: 3,
    title: 'Liczba e i twierdzenia o granicach',
    scenes: [
      'Na tarasie Maria rozłożyła tabelę: 2; 2,25; 2,37; … To początki ciągu (1 + 1/n)^n. Iwo widział, że liczby rosną. Maria dodała, że wyglądają, jakby nie przekraczały trzech. Jan nazwał granicę liczbą e.',
      'Jan wypisał twierdzenia o granicy sumy, iloczynu i ilorazu oraz twierdzenie o trzech ciągach. Symbol ∞/∞ i 1^∞ są nieoznaczone: sam kształt nie mówi, jaka jest granica.',
      'Pierwiastek √(n² + n) − n wygląda jak ∞ − ∞, a po pomnożeniu przez sprzężenie zbliża się do 1/2, nie do zera. Euklides poprosił, żeby najpierw uprościć, a dopiero potem zgadywać.',
    ],
    quiz: quiz([
      ['Ile wynosi (1 + 1/n)^n dla n = 2?', '2', '2,25', '3', 'B', '(1 + 1/2)^2 = 9/4 = 2,25.'],
      ['Liczba e jest w przybliżeniu równa:', '2,718', '3,141', '1,618', 'A', 'e ≈ 2,718.'],
      ['Granica (3n + 1)/(n + 2) przy n → ∞ to:', '1', '3', '+∞', 'B', 'Po dzieleniu przez n: (3 + 1/n)/(1 + 2/n) → 3.'],
      ['Dla ε = 1/100 w ciągu (3n + 1)/(n + 2) i granicy 3 wystarczy:', 'N = 499', 'N = 50', 'N = 5', 'A', '| (3n+1)/(n+2) − 3 | = 5/(n+2) < 1/100 daje n > 498, więc N = 499.'],
      ['Granica √(n² + n) − n wynosi:', '0', '1/2', '+∞', 'B', 'Po sprzężeniu granica wynosi 1/2.'],
      ['Wyrażenie 1^∞ jest symbolem nieoznaczonym, ponieważ:', 'różne ciągi tego kształtu mają różne granice, na przykład (1 + 1/n)^n → e, a 1^n = 1', 'jedynka do dowolnej potęgi jest zerem', 'nieskończoność jest liczbą ujemną', 'A', 'Ciągi kształtu 1^∞ mają różne granice.'],
    ]),
    relay: [
      'Iwo dokłada do wieży po kolei 4, 3, 2 i 1 klocek. Ile klocków ma wieża na końcu? To K1.',
      'Maria: d_n = (K1·n + 1)/(2n + 3). Po podzieleniu licznika i mianownika przez n podaj granicę. To K2.',
      'Jan: c_n = (K2·n² + 2n + 1)/(n² + 5), ε = 1/100. Najmniejsze N takie, że dla każdego n ≥ N jest |c_n − g| < ε. To K3.',
    ],
    relayWhy: [
      'Po dołożeniach wieża ma 4, 7, 9, 10 klocków. K1 = 10.',
      'd_n = (10 + 1/n)/(2 + 3/n) → 10/2 = 5.',
      'c_n − 5 = (2n − 24)/(n² + 5). Warunek ostry dla wszystkich dalszych n zaczyna się przy N = 188.',
    ],
    chambers: [5, 6],
  },
  {
    id: 4,
    title: 'Mgła nad zerem – granica funkcji i pochodna',
    scenes: [
      'Most przed bramą ginął we mgle. Deski miały wysokości, a jednej w środku brakowało. Iwo szedł z lewej i z prawej. Obie strony zbliżały się do tej samej wysokości, choć deski we mgle nie było.',
      'Maria uprościła (x² − 4)/(x − 2) = x + 2 dla x ≠ 2. Granica przy x → 2 wynosi 4, choć wzór w samym punkcie nie działa. Granica nie pyta o wartość w dziurze.',
      'Jan narysował sieczne wykresu x². Iloraz (f(a + h) − f(a))/h przy h → 0 to pochodna, granica typu 0/0. Dla f(x) = x² w punkcie 3 wychodzi 6 + h, więc pochodna jest 6. Ze ściskania cos x < (sin x)/x < 1 wynika, że (sin x)/x → 1.',
    ],
    quiz: quiz([
      ['Dla x ≠ 2 wyrażenie (x² − 4)/(x − 2) jest równe:', 'x + 2', 'x − 2', 'x²', 'A', 'Dla x ≠ 2 jest (x − 2)(x + 2)/(x − 2) = x + 2.'],
      ['Granica (x² − 4)/(x − 2) przy x → 2 wynosi:', '0', '4', 'nie istnieje, bo wzór nie działa w x = 2', 'B', 'Granica to 4. Wartość w samym punkcie nie ma znaczenia.'],
      ['Granica (sin x)/x przy x → 0 jest równa:', '0', '1', 'π/2', 'B', 'lim (sin x)/x = 1.'],
      ['Pochodna funkcji f w punkcie a jest granicą:', '(f(a + h) − f(a))/h przy h → 0', 'f(a)·h przy h → 0', 'f(a + h) przy h → ∞', 'A', 'Pochodna to granica ilorazu różnicowego.'],
      ['Dla f(x) = x² pochodna w punkcie 3 to:', '3', '6', '9', 'B', 'Iloraz różnicowy wynosi 6 + h, więc pochodna jest 6.'],
      ['Z nierówności cos x < (sin x)/x < 1 dla małych x > 0 wynika, że:', '(sin x)/x → 1 przy x → 0+', '(sin x)/x → 0', '(sin x)/x rośnie nieograniczenie', 'A', 'Ze ściskania i z cos x → 1 wynika (sin x)/x → 1.'],
    ]),
    relay: [
      'Iwo: wysokości desek 13, 14, 15, mgła, 17, 18, 19. Jaką wysokość powinna mieć deska we mgle? To K1.',
      'Maria: (x² − 64)/(x − 8) dla x ≠ 8 oraz h(x) = 4·sin(4x)/(4x). Podaj granicę h(x) przy x → 0. To K2.',
      'Jan: f(x) = x². Oblicz f′(K2), czyli granicę ilorazu ((K2 + h)² − K2²)/h. To K3.',
    ],
    relayWhy: [
      'Z lewej wysokości rosną 13, 14, 15, z prawej maleją 19, 18, 17. Obie strony zmierzają do 16.',
      '(x² − 64)/(x − 8) = x + 8 → 16. h(x) = 4·sin(4x)/(4x) → 4.',
      '((4 + h)² − 16)/h = 8 + h → 8, zgodnie z pochodną 2x w punkcie 4.',
    ],
    chambers: [7],
  },
  {
    id: 5,
    title: 'Klucz de l’Hospitala',
    scenes: [
      'Na postumencie stały dwie świece: wysoka 6 cm i niska 2 cm. Gasły razem. Po minucie miały 3 cm i 1 cm. Stosunek wysokości zostawał równy 3, aż do chwili zgaśnięcia.',
      'Maria zapisała  (6 − 3t)/(2 − t) = 3 dla t ≠ 2. Przy t → 2 licznik i mianownik dążą do zera. Iloraz pochodnych też daje 3. Reguła de l’Hospitala dotyczy typów 0/0 i ∞/∞ i mówi o granicy ilorazu pochodnych, nie o pochodnej ilorazu.',
      'Jan policzył granicę (e^{6x} − 1 − 6x)/x² przy x → 0, dwa razy stosując regułę, i dostał 18. Potem pokazał kontrprzykład (x + sin x)/x przy x → ∞: iloraz pochodnych 1 + cos x nie ma granicy, więc reguła milczy, a granica wyjściowa i tak wynosi 1. Brama uchyliła się do ogrodu. Euklides powiedział, że brama była progiem: chodzi o to, dokąd droga prowadzi.',
    ],
    quiz: quiz([
      ['Dwie świece 6 i 2 gasną razem. Stosunek wysokości w dowolnej chwili wynosi:', '3', '1', '6', 'A', '(6 − 3t)/(2 − t) = 3 dla t ≠ 2.'],
      ['Reguła de l’Hospitala dotyczy ilorazów typu:', '0/0 i ∞/∞', 'tylko takich, w których mianownik jest stały', 'dowolnych', 'A', 'Reguła dotyczy typów 0/0 i ∞/∞.'],
      ['Reguła mówi, że granica ilorazu f/g jest równa granicy:', 'pochodnej ilorazu', 'ilorazu pochodnych f′/g′', 'iloczynu f′·g′', 'B', 'Chodzi o iloraz pochodnych, nie o pochodną ilorazu.'],
      ['Granica (ln x)/x przy x → ∞ wynosi:', '1', '0', '+∞', 'B', 'Typ ∞/∞, iloraz pochodnych 1/x → 0.'],
      ['Granica x ln x przy x → 0+ wynosi:', '−∞', '1', '0', 'C', 'x ln x = (ln x)/(1/x), iloraz pochodnych dąży do 0.'],
      ['Dla (x + sin x)/x przy x → ∞ iloraz pochodnych 1 + cos x nie ma granicy, więc:', 'granica wyjściowa nie istnieje', 'reguła nie daje odpowiedzi, a granica wyjściowa jest równa 1', 'granica wynosi 0', 'B', 'Reguła milczy, a (x + sin x)/x = 1 + (sin x)/x → 1.'],
    ]),
    relay: [
      'Iwo: wysoka świeca ma 6 cm, niska 2 cm. Ile razy niska mieści się w wysokiej? To K1. Po minucie 3 cm i 1 cm dają ten sam stosunek.',
      'Maria: uprość (6 − 3t)/(2 − t) i sprawdź, że wychodzi K1. Potem granica (x² − K1²)/(x − K1) przy x → K1. To K2.',
      'Jan: F(x) = (e^{K2·x} − 1 − K2·x)/x² przy x → 0. Dwa razy reguła de l’Hospitala. Wartość granicy to K3.',
    ],
    relayWhy: [
      '6 = 3·2, więc niska świeca mieści się w wysokiej 3 razy. Po minucie znowu 3.',
      '(6 − 3t)/(2 − t) = 3. (x² − 9)/(x − 3) = x + 3 → 6.',
      'Drugi iloraz pochodnych to 18 e^{6x} → 18. Granica istnieje, więc lim F = 18.',
    ],
    chambers: [9],
  },
]

export const FINALE =
  'Brama była tylko progiem. Za nią jest ten sam ogród, oświetlony złotym światłem. Granica mówi, dokąd droga prowadzi, nawet gdy nie staje się ostatnim krokiem.'

export function chapterBook(id: RoundId): ChapterBook {
  const found = STORY_CHAPTERS.find((chapter) => chapter.id === id)
  if (!found) throw new Error('rozdział')
  return found
}

export function quizFor(chapter: RoundId, cast: SolverId): readonly QuizItem[] {
  return chapterBook(chapter).quiz.filter((item) => item.cast === cast)
}

export function quizKey(chapter: RoundId): Choice[] {
  return chapterBook(chapter).quiz.map((item) => item.answer)
}
