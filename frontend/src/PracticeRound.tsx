import { useEffect, useId, useRef, useState } from 'react'

import { type Grade, type Question, saveGrade } from './api'
import { AnswerPanel } from './components/AnswerPanel'
import { buttonClass } from './components/buttonStyles'
import { field, fieldLabel } from './components/fieldStyles'
import { PageBand } from './components/PageBand'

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
export function PracticeRound({ questions, onEnd, onSignedOut }: PracticeRoundProps) {
  const [index, setIndex] = useState(0)
  const question = questions[index]

  function next() {
    if (index + 1 < questions.length) setIndex(index + 1)
    else onEnd()
  }

  return (
    <>
      <PageBand label={DEPTHS[question.depth]} title={`Question ${index + 1} of ${questions.length}`} />
      <div className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-10">
        <QuestionCard key={question.id} question={question} onGraded={next} onSignedOut={onSignedOut} />
        <button type="button" className={`self-center ${buttonClass('quiet')}`} onClick={onEnd}>
          End this round
        </button>
      </div>
    </>
  )
}

interface QuestionCardProps {
  question: Question
  onGraded: () => void
  onSignedOut: () => void
}

function QuestionCard({ question, onGraded, onSignedOut }: QuestionCardProps) {
  const [revealed, setRevealed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const id = useId()

  // The button that had the focus is gone after each step: go on where the reading goes on.
  useEffect(() => {
    if (revealed) answer.current?.focus()
    else heading.current?.focus()
  }, [revealed])

  async function grade(value: Grade) {
    setSaving(true)
    setFailed(false)
    try {
      return (await saveGrade(question.id, value)) ? onGraded() : onSignedOut()
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="text-item text-pretty outline-none">
        {question.question}
      </h2>
      <div className="flex flex-col gap-1.5">
        <label className={fieldLabel} htmlFor={id}>
          Your answer
        </label>
        <textarea id={id} className={field} rows={6} readOnly={revealed} aria-describedby={`${id}-note`} />
        <p id={`${id}-note`} className="text-small text-muted">
          Only for you to compare: it is not sent or saved.
        </p>
      </div>
      {!revealed && (
        <button type="button" className={`self-center ${buttonClass('primary')}`} onClick={() => setRevealed(true)}>
          Show the model answer
        </button>
      )}
      {revealed && (
        <>
          <div ref={answer} tabIndex={-1} className="outline-none">
            <ModelAnswer question={question} />
          </div>
          <div role="group" aria-labelledby={`${id}-grade`} className="flex flex-col items-center gap-3 text-center">
            <p id={`${id}-grade`}>How good was your answer?</p>
            <div className="flex flex-wrap justify-center gap-3">
              {GRADES.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={buttonClass('secondary')}
                  disabled={saving}
                  onClick={() => grade(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            {failed && (
              <p role="alert" className="text-small text-danger">
                Your grade was not saved. Please try again in a moment.
              </p>
            )}
          </div>
        </>
      )}
    </>
  )
}

function ModelAnswer({ question }: { question: Question }) {
  return (
    <AnswerPanel label="Model answer" source="model">
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {question.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {question.background && (
        <>
          <h3 className="mt-4 text-base">Background</h3>
          <p className="text-muted">{question.background}</p>
        </>
      )}
      <p className="mt-4 text-small text-muted">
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
