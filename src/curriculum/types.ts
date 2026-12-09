import type { Vec3 } from '../lib/vec'

export type PathId = 'A' | 'B' | 'C'
/** Numer modułu w YAML. Nie jest związany z listą lekcji mechaniki. */
export type ModuleId = number

export type Narration = {
  A: string
  B: string
  C: string
}

export type PointSpec = {
  id: string
  position: Vec3
  label?: string
  color?: string
  ghost?: boolean
  /** `none`: punkt zostaje w danych (chwyt, cel), bez kuli na scenie. */
  marker?: 'none'
  /** Ślizg po prostej (np. kopia podstawy wzdłuż c). */
  axis?: Vec3
  axisOrigin?: Vec3
  /** Pionowa kreska do siatki podłogi, żeby widać było całkowite (x, z). */
  drop?: boolean
}

export type VectorConstraint =
  | 'none'
  | 'line'
  | 'free'
  | 'scale'
  | 'full'
  | 'orbit'
  | 'place'
  | 'tip'
  /** Tylko koniec: przesunięcie równoległe. */
  | 'carry'
  /** Tylko środek: obrót wokół początku, długość stała. */
  | 'spin'
  /** Koniec przesuwa równolegle, środek obraca. */
  | 'pivot'

export type VectorSpec = {
  id: string
  from: Vec3
  to: Vec3
  color: string
  label?: string
  constraint?: VectorConstraint
  grabAnchor?: 'body' | 'tip' | 'tail'
  lineOfAction?: boolean
  bivector?: boolean
  /** 'center': środek kartki w połowie strzałki. Domyślnie kartka siedzi na początku. */
  bivectorAnchor?: 'tail' | 'center'
  opacity?: number
  dashed?: boolean
  hiddenShaft?: boolean
  /** Odcinek bez grotu (belka, pręt). */
  segment?: boolean
  /** Fałsz: rysunek tła, bez kliknięcia. */
  pick?: boolean
}

export type SnapSpec = {
  id: string
  position: Vec3
  forObject: string
  anchor?: 'tail' | 'tip'
  radius?: number
  /** Id celu, jeśli strefa ma dokończyć krok pod inną nazwą niż własne id. */
  countsAs?: string
  /** false: strefa łapie obiekt, ale nie rysuje pierścienia. */
  marker?: boolean
}

export type MatrixSpec = {
  visible: boolean
  aId: string
  bId: string
  normalized?: boolean
  highlight?: 'diag' | 'aybz' | 'axbx' | 'ayby' | 'azbz' | 'axby' | 'off' | 'yz' | 'xz' | 'xy' | 'antisym'
  mode?: 'tensor' | 'antisym' | 'compare'
}

export type PairRef = { aId: string; bId: string; color?: string }

export type TripleRef = { aId: string; bId: string; cId: string }

export type SarrusKind = 'cross-frame' | 'cross-copy' | 'cross-plus' | 'cross-minus' | 'cross-result' | 'triple'

export type SolidKind = '1' | '1/2' | '1/6'

/** Animacja podziału równoległościanu: cięcie, połówki, ostrosłup, trzy ostrosłupy, ułamki. */
export type DivisionMode = 'cut' | 'halves' | 'pyramid' | 'three' | 'fractions'

export type BrickSpec = {
  i: number
  j: number
  k: number
  merge?: boolean
}

/** Animacja dokładania wersorów a i b (suma) albo odejmowania ich oś po osi. */
export type VersorMovieSpec = {
  mode: 'sum' | 'diff'
  a: { i: number; j: number; k: number }
  b: { i: number; j: number; k: number }
}

export type SceneSpec = {
  dim: 2 | 3
  axisRange: number
  showX: boolean
  showY: boolean
  showZ: boolean
  ticksX: boolean
  ticksY: boolean
  ticksZ: boolean
  origin: boolean
  originId?: string
  originLabel?: string
  xyPlane?: boolean
  points: PointSpec[]
  vectors: VectorSpec[]
  snaps: SnapSpec[]
  matrix?: MatrixSpec
  formula?: string
  formulaTitle?: string
  lambdaControl?: boolean
  angleControl?: boolean
  bricks?: BrickSpec
  versorMovie?: VersorMovieSpec
  rightHand?: boolean
  /** `cross`: kciuk wzdłuż a×b, palce wzdłuż a. Domyślnie dłoń pokazuje osie. */
  rightHandAlign?: 'axes' | 'cross'
  parallelogram?: PairRef
  /** Kwadrat biwektora a×b schodzi na równoległobok podstawy, który potem się podnosi. */
  bivectorToBase?: boolean
  parallelepiped?: TripleRef
  /** Czworościan o krawędziach od wspólnego początku trzech wektorów. */
  tetrahedron?: TripleRef
  crossProduct?: boolean
  faceShadows?: boolean
  /** Minory 2×2 na ścianach, obok cieni równoległoboku. Wyznacznik = zorientowane pole cienia. */
  wallMinors?: boolean
  chainComponents?: boolean
  sarrus?: SarrusKind
  heightLine?: boolean
  solids?: SolidKind[]
  /** Animowany podział równoległościanu na graniastosłup i ostrosłupy. */
  division?: DivisionMode
  permutationBoard?: boolean
  antisymToggle?: boolean
  swapCrossToggle?: boolean
  demoOrbit?: boolean
  sumGhost?: boolean
  integerSnap?: boolean
  hideReadouts?: boolean
  /** Pokaż w panelu żywą wartość a·b. Bez tej flagi liczba pojawia się tylko przy celu dot-zero / dot-value. */
  showScalar?: boolean
  /** Zaokrąglenie grotu do kratki całkowitej dopiero po puszczeniu. */
  releaseIntegerSnap?: boolean
  /** Łuk kąta między c a a×b. */
  angleMark?: boolean
  /** Żywa niebieska ramka iloczynu mieszanego. */
  tripleReadout?: 'components' | 'angle' | 'vectors' | 'perm' | 'half' | 'sixth' | 'summary' | 'crossVolume'
  /** Docelowe współrzędne a, b, c pokazywane z lewej podczas ustawiania wektorów. */
  vectorTargets?: { a: Vec3; b: Vec3; c: Vec3 }
  /** Id wektora, którego składowe zmieniają przyciski + i −. */
  componentPad?: string
  /** Przełącznik dzielenia tablicy przez normę Frobeniusa. Przed lekcją o tej normie zostaje wyłączony. */
  normalizeToggle?: boolean
  /** Kreski składowych a i b na osiach, żeby komórka kratki była iloczynem dwóch kresek. */
  axisComponents?: boolean
  guideRadius?: number
  /** Środek okręgu `guideRadius` (domyślnie O). */
  guideCenter?: Vec3
  board?: { id: string; title: string; text: string }
  /** Zacieniowany sześcian. Klik zalicza `id`, gdy `pick` nie jest fałszem. */
  cube?: { origin: Vec3; size: number; color?: string; id?: string; pick?: boolean; opacity?: number }
  /** Przyciski Start / Reset laboratorium ruchu. Trajektorii Freneta sala jeszcze nie liczy. */
  motionLab?: { kind: 'frenet'; playId?: string; resetId?: string }
  plane?: { u: Vec3; w: Vec3; color?: string }
  chips?: { id: string; label: string }[]
}

export type Goal =
  | { type: 'none' }
  | { type: 'continue' }
  | { type: 'touch'; id: string }
  | { type: 'touch-any'; ids: string[] }
  | { type: 'touch-all'; ids: string[]; ordered?: boolean }
  | { type: 'snap'; objectId: string; zoneId: string }
  | { type: 'lambda'; value: number; tolerance: number }
  | { type: 'place'; objectId: string; position: Vec3; tolerance: number }
  | { type: 'quiz'; options: string[]; correct: number; locked?: boolean }
  | { type: 'dot-zero'; aId: string; bId: string; tolerance: number }
  | { type: 'angle'; value: number; tolerance: number }
  | { type: 'product-xx'; value: number; row?: 0 | 1 | 2; col?: 0 | 1 | 2 }
  | { type: 'orientation'; mode: 'parallel' | 'perpendicular'; aId: string; bId: string }
  | { type: 'toggle-antisym' }
  | { type: 'moved-both'; ids: string[] }
  | { type: 'moved-any'; ids: string[] }
  | { type: 'area-extrema' }
  | { type: 'swap-cross' }
  | { type: 'triple-volume'; mode: 'max' | 'half' | 'zero' | 'negative' | 'abs' | 'band'; value?: number; min?: number; max?: number; closed?: boolean }
  | { type: 'permutation'; count: number }
  | { type: 'length'; objectId: string; value: number; tolerance: number }
  | { type: 'components'; objectId: string; to: Vec3; from?: Vec3; tolerance: number }
  | { type: 'dot-value'; aId: string; bId: string; value: number; tolerance: number }
  | { type: 'area-value'; aId: string; bId: string; value: number; tolerance: number }
  | { type: 'menu'; actions: { label: string; action: 'retry' | 'next' | 'sala' }[] }
  /** Start laboratorium. Sala zalicza dotknięcie przycisku; śladu spirali nie rysuje. */
  | { type: 'play-motion'; minArc?: number }

export type Step = {
  id: string
  section: string
  title: string
  mode: 'auto' | 'explore' | 'goal'
  narration: Narration
  hint?: string
  /** Zastępuje automatyczny podpis „Cel:” na karcie. */
  goalLabel?: string
  scene: SceneSpec
  goal: Goal
  wrongText?: string
  expectedText?: string
  celebrate?: boolean
  exerciseIndex?: number
  /** Krok jest tylko na tych ścieżkach. */
  paths?: PathId[]
  /** Zastępuje `goal` na wybranej ścieżce. */
  goalByPath?: Partial<Record<PathId, Goal>>
}

/** Osoba w slocie konsultacji studenckich. `notatka` jest komentarzem, nie częścią imienia. */
export type StudentConsultation = {
  imie: string
  notatka?: string
}

export type ModuleDef = {
  id: ModuleId
  title: string
  subtitle: string
  color: string
  dzial?: string
  blurb?: string
  /** Pusta lista: kafelek nie pokazuje linii konsultacji. */
  konsultacjeStudenckie: StudentConsultation[]
  /** Fałsz: karta na sali nie ma losowanych ćwiczeń. */
  hasPractice?: boolean
  steps: Step[]
}

/** A — młodzież; B — student (TTS v4.0); C — student+ (tom). Jeden argument = te same słowa na trzech poziomach. */
export function say(A: string, B?: string, C?: string): Narration {
  const student = B ?? A
  const plus = C === undefined || C === '__' ? student : C
  return { A, B: student, C: plus }
}

export function emptyScene(dim: 2 | 3, range = dim === 2 ? 3 : 4): SceneSpec {
  return {
    dim,
    axisRange: range,
    showX: false,
    showY: false,
    showZ: false,
    ticksX: false,
    ticksY: false,
    ticksZ: false,
    origin: false,
    points: [],
    vectors: [],
    snaps: [],
  }
}

export function scene2d(partial: Partial<SceneSpec> = {}): SceneSpec {
  return {
    dim: 2,
    axisRange: 4,
    showX: true,
    showY: true,
    showZ: false,
    ticksX: true,
    ticksY: true,
    ticksZ: false,
    origin: true,
    originId: 'origin',
    originLabel: 'O',
    xyPlane: true,
    points: [],
    vectors: [],
    snaps: [],
    ...partial,
  }
}

export function scene3d(partial: Partial<SceneSpec> = {}): SceneSpec {
  return {
    dim: 3,
    axisRange: 4,
    showX: true,
    showY: true,
    showZ: true,
    ticksX: true,
    ticksY: true,
    ticksZ: true,
    origin: true,
    originId: 'origin',
    originLabel: 'O',
    xyPlane: false,
    points: [],
    vectors: [],
    snaps: [],
    ...partial,
  }
}
