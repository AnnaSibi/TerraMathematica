import { lazy, Suspense, useEffect } from 'react'
import { primeVoices } from './lib/speech'
import { useSession } from './store/session'
import { ErrorBoundary } from './ui/ErrorBoundary'
import { Home } from './ui/Home'

const LabApp = lazy(() => import('./ui/LabApp'))
const TerraApp = lazy(() => import('./terra/TerraApp'))
const ExamReport = lazy(() => import('./ui/ExamReport').then((m) => ({ default: m.ExamReport })))

function BootFallback() {
  return <div className="h-dvh w-full bg-[#070b14]" />
}

export default function App() {
  const screen = useSession((s) => s.screen)
  useEffect(() => {
    primeVoices()
  }, [])

  return (
    <ErrorBoundary>
      {screen === 'home' ? (
        <Home />
      ) : (
        <Suspense fallback={<BootFallback />}>
          {screen === 'report' ? <ExamReport /> : screen === 'terra' ? <TerraApp /> : <LabApp />}
        </Suspense>
      )}
    </ErrorBoundary>
  )
}
