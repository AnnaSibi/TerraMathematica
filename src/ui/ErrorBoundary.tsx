import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TERRA_SERIES } from '../terra/chapters'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="flex h-dvh flex-col gap-3 overflow-auto bg-[#070b14] px-6 py-8 text-slate-100">
        <p className="text-[11px] uppercase tracking-[0.2em] text-rose-300">Błąd aplikacji</p>
        <h1 className="font-serif text-2xl text-white">{TERRA_SERIES} nie wstała</h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-300">
          Odśwież stronę w Meta Browser (przytrzymaj i Reload). Jeśli wraca, skopiuj komunikat poniżej.
        </p>
        <pre className="max-w-3xl overflow-auto rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-100">
          {error.message}
          {error.stack ? `\n\n${error.stack}` : ''}
        </pre>
        <button
          type="button"
          className="w-fit rounded-xl bg-cyan-300 px-4 py-2 text-sm font-medium text-slate-950"
          onClick={() => {
            this.setState({ error: null })
            window.location.reload()
          }}
        >
          Odśwież
        </button>
      </div>
    )
  }
}
