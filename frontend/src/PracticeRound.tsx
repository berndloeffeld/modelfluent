import { type KeyboardEvent, useId, useLayoutEffect, useRef, useState } from 'react'

import { type Grade, type Question, saveGrade } from './api'
import { AnswerPanel } from './components/AnswerPanel'
import { buttonClass } from './components/buttonStyles'
import { field, fieldLabel } from './components/fieldStyles'
import { useHasKeyboard } from './useHasKeyboard'

const DEPTHS = { explain: 'Explain', connect: 'Connect', decide: 'Decide' }

const GRADES: [Grade, string][] = [
  ['correct', 'Correct'],
  ['partly', 'Partly correct'],
  ['incorrect', 'Incorrect'],
]

interface PracticeRoundProps {
  questions: Question[]
  onEnd: () => void
  onSignedOut: () => void
}

// One question after the other. Every grade is saved at once, so leaving early loses nothing.
// The view is compact on purpose: question, answers and grades should fit on a screen without scrolling.
export function PracticeRound({ questions, onEnd, onSignedOut }: PracticeRoundProps) {
  const [index, setIndex] = useState(0)
  const top = useRef<HTMLDivElement>(null)
  const question = questions[index]

  useLayoutEffect(() => {
    top.current?.scrollIntoView({ block: 'nearest' })
  }, [index])

  function next() {
    if (index + 1 < questions.length) setIndex(index + 1)
    else onEnd()
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-4">
      <div ref={top} className="flex items-center justify-between gap-4 border-b border-line">
        <p className="text-caption font-semibold tracking-widest text-accent uppercase">
          Question {index + 1} of {questions.length} · {DEPTHS[question.depth]}
        </p>
        <button type="button" className={buttonClass('quiet')} onClick={onEnd}>
          End this round
        </button>
      </div>
      <QuestionCard key={question.id} question={question} onGraded={next} onSignedOut={onSignedOut} />
    </div>
  )
}

interface QuestionCardProps {
  question: Question
  onGraded: () => void
  onSignedOut: () => void
}

function QuestionCard({ question, onGraded, onSignedOut }: QuestionCardProps) {
  const [answer, setAnswer] = useState('')
  const [revealed, setRevealed] = useState(false)
  const answerId = useId()

  return (
    <>
      <h1 className="text-item text-pretty">{question.question}</h1>
      {revealed ? (
        <>
          {answer.trim() && (
            <AnswerPanel label="Your answer" source="own">
              <p className="break-words whitespace-pre-line text-muted">{answer.trim()}</p>
            </AnswerPanel>
          )}
          <div id={answerId}>
            <ModelAnswer question={question} />
          </div>
          <Grades question={question} describedBy={answerId} onGraded={onGraded} onSignedOut={onSignedOut} />
        </>
      ) : (
        <AnswerField value={answer} onChange={setAnswer} onReveal={() => setRevealed(true)} />
      )}
    </>
  )
}

interface AnswerFieldProps {
  value: string
  onChange: (value: string) => void
  onReveal: () => void
}

function AnswerField({ value, onChange, onReveal }: AnswerFieldProps) {
  const hasKeyboard = useHasKeyboard()
  const input = useRef<HTMLTextAreaElement>(null)
  const reveal = useRef<HTMLButtonElement>(null)
  const id = useId()

  useLayoutEffect(() => {
    input.current?.focus({ preventScroll: true })
  }, [])

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab' && !event.shiftKey) {
      // Safari's Tab skips buttons.
      event.preventDefault()
      reveal.current?.focus()
    }
    // While composing, for example in Japanese, Enter only confirms the word.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    if (!hasKeyboard && !event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    // A key still held down from grading the last question must not reveal this one.
    if (!event.repeat) onReveal()
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label className={fieldLabel} htmlFor={id}>
          Your answer
        </label>
        <textarea
          ref={input}
          id={id}
          className={field}
          rows={3}
          value={value}
          aria-describedby={`${id}-note`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <p id={`${id}-note`} className="text-small text-muted">
          Not sent or saved.{hasKeyboard && ' Enter: show the model answer · Shift+Enter: new line'}
        </p>
      </div>
      <button ref={reveal} type="button" className={`self-center ${buttonClass('primary')}`} onClick={onReveal}>
        Show the model answer
      </button>
    </>
  )
}

interface GradesProps extends QuestionCardProps {
  describedBy: string
}

// The focus starts on the group, not on a grade, so that a second Enter does not grade by accident.
function Grades({ question, describedBy, onGraded, onSignedOut }: GradesProps) {
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const hasKeyboard = useHasKeyboard()
  const group = useRef<HTMLDivElement>(null)
  const id = useId()

  useLayoutEffect(() => {
    group.current?.focus({ preventScroll: true })
    group.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  async function grade(value: Grade) {
    if (saving) return
    setSaving(true)
    setFailed(false)
    try {
      return (await saveGrade(question.id, value)) ? onGraded() : onSignedOut()
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  // Arrow keys go round. Tab leaves the group at its ends, so that the rest of the page stays in reach.
  function onKeyDown(event: KeyboardEvent) {
    const buttons = [...group.current!.querySelectorAll('button')]
    const at = buttons.indexOf(event.target as HTMLButtonElement)
    let target: HTMLButtonElement | undefined
    if (event.key === 'Tab') target = buttons[event.shiftKey ? at - 1 : at + 1]
    else if (event.key === 'ArrowRight') target = buttons[(at + 1) % buttons.length]
    else if (event.key === 'ArrowLeft') target = buttons.at(Math.max(at, 0) - 1)
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return (
    // The handler only moves the focus between the buttons inside.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={group}
      role="group"
      tabIndex={-1}
      aria-labelledby={id}
      aria-describedby={describedBy}
      className="flex flex-col items-center gap-2 text-center outline-none"
      onKeyDown={onKeyDown}
    >
      <p id={id}>How good was your answer?</p>
      <div className="flex flex-wrap justify-center gap-3">
        {GRADES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={buttonClass('secondary')}
            aria-disabled={saving}
            onClick={() => grade(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {hasKeyboard && <p className="text-small text-muted">Tab or arrow keys: choose · Enter: save</p>}
      {failed && (
        <p role="alert" className="text-small text-danger">
          Your grade was not saved. Please try again in a moment.
        </p>
      )}
    </div>
  )
}

function ModelAnswer({ question }: { question: Question }) {
  return (
    <AnswerPanel label="Model answer" source="model">
      <ul className="flex list-disc flex-col gap-1 pl-5">
        {question.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {question.background && (
        <details>
          <summary className="w-fit cursor-pointer text-small text-muted hover:text-ink">Background</summary>
          <p className="mt-1 text-muted">{question.background}</p>
        </details>
      )}
      <p className="text-small text-muted">
        Source:{' '}
        <a
          className="underline underline-offset-3 hover:text-ink"
          href={question.source.url}
          target="_blank"
          rel="noreferrer"
        >
          {question.source.title}
        </a>
      </p>
    </AnswerPanel>
  )
}
