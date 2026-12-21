import type { ReactNode } from 'react'

interface AnswerPanelProps {
  label: string
  source: 'model' | 'ai' | 'own'
  children: ReactNode
}

// Holds a model answer, an AI suggestion or the learner's own answer. Only the model answer's label carries the accent, so
// that the suggestion does not look like the authority.
export function AnswerPanel({ label, source, children }: AnswerPanelProps) {
  const color = source === 'model' ? 'text-accent' : 'text-ink'
  return (
    <section
      aria-label={label}
      className="flex flex-col gap-2 rounded-control border border-control bg-panel px-4 py-3"
    >
      <p className={`text-caption font-semibold tracking-widest uppercase ${color}`}>{label}</p>
      {children}
    </section>
  )
}
