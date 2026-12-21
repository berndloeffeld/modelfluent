import { useEffect, useState } from 'react'

import { type Account, getPractice, type Practice, signOut } from './api'
import { buttonClass } from './components/buttonStyles'
import { PageBand } from './components/PageBand'
import { ProgressBar } from './components/ProgressBar'
import { PracticeRound } from './PracticeRound'

interface LearnProps {
  account: Account
  onSignedOut: () => void
}

// The learner's start page, and the round of questions that begins there.
export function Learn({ account, onSignedOut }: LearnProps) {
  const [practice, setPractice] = useState<Practice>()
  const [practising, setPractising] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // Progress changes during a round, so it is loaded again after each one.
    if (practising) return
    let outdated = false
    getPractice().then(
      (loaded) => {
        if (outdated) return
        if (loaded) setPractice(loaded)
        else onSignedOut()
      },
      () => !outdated && setFailed(true),
    )
    return () => {
      outdated = true
    }
  }, [practising, onSignedOut])

  function endRound() {
    setPractice(undefined)
    setPractising(false)
  }

  if (practising && practice) {
    return <PracticeRound questions={practice.round} onEnd={endRound} onSignedOut={onSignedOut} />
  }
  return (
    <>
      <PageBand
        label="Closed beta"
        title="Practice"
        intro="Answer in your own words, then compare and grade yourself."
      />
      <div className="mx-auto flex max-w-lg flex-col gap-10 px-6 py-12">
        {failed && (
          <div role="alert" className="flex flex-col items-center gap-5 text-center">
            <p>Your progress could not be loaded.</p>
            <a className={buttonClass('secondary')} href="/app/">
              Try again
            </a>
          </div>
        )}
        {!failed && !practice && (
          <p role="status" className="text-center text-muted">
            Loading …
          </p>
        )}
        {practice && <Overview practice={practice} onStart={() => setPractising(true)} />}
        <AccountPanel account={account} onSignedOut={onSignedOut} />
      </div>
    </>
  )
}

function Overview({ practice, onStart }: { practice: Practice; onStart: () => void }) {
  const { total, learned, due, next_due_at, round } = practice
  return (
    <section aria-label="Your progress" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p>
          {learned} of {total} questions learned
        </p>
        <ProgressBar label="Questions learned" value={learned} max={total} />
        <p className="text-small text-muted">
          A question counts as learned once you have answered it correctly several times, spread over days. When it is
          likely to fade, it comes back.{' '}
          <a className="underline underline-offset-3 hover:text-ink" href="/learning-method/">
            How this works
          </a>
        </p>
      </div>
      {round.length > 0 ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <button type="button" className={buttonClass('primary')} onClick={onStart}>
            Start practising
          </button>
          <p className="text-small text-muted">
            {due} to repeat, {practice.new} new. This round: {round.length}
          </p>
        </div>
      ) : (
        <p className="text-center">
          Nothing to practise right now.
          {next_due_at && ` The next question comes back on ${formatTime(next_due_at)}.`}
        </p>
      )}
    </section>
  )
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function AccountPanel({ account, onSignedOut }: LearnProps) {
  const [failed, setFailed] = useState(false)
  return (
    <section
      aria-label="Your account"
      className="flex flex-col items-center gap-4 border-t border-line pt-10 text-center"
    >
      <p className="max-w-full break-words">{account.email}</p>
      <button
        type="button"
        className={buttonClass('secondary')}
        onClick={() => signOut().then(onSignedOut, () => setFailed(true))}
      >
        Sign out
      </button>
      <p className="text-small text-muted">This signs you out on all your devices.</p>
      {failed && (
        <p role="alert" className="text-small text-danger">
          Signing out did not work. Please try again in a moment.
        </p>
      )}
    </section>
  )
}
