import { type FormEvent, useEffect, useRef, useState } from 'react'

import { type Account, requestCode, signIn } from './api'
import { buttonClass } from './components/buttonStyles'
import { Field } from './components/Field'
import { PageBand } from './components/PageBand'

const FAILED = 'That did not work. Please try again in a moment.'

// Two steps: the address, then the code that was sent to it.
export function SignIn({ onSignedIn }: { onSignedIn: (account: Account) => void }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [codeRequested, setCodeRequested] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  // The button that had the focus is gone after the first step.
  useEffect(() => {
    if (codeRequested) form.current?.querySelector('input')?.focus()
  }, [codeRequested])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (!codeRequested) {
        if (await requestCode(email)) setCodeRequested(true)
        else setError('Please enter a valid email address.')
      } else {
        const account = await signIn(email, code.replace(/\s/g, ''))
        if (account) return onSignedIn(account)
        setError('This code is wrong or has expired.')
      }
    } catch {
      setError(FAILED)
    }
    setBusy(false)
  }

  function startOver() {
    setCodeRequested(false)
    setCode('')
    setError('')
  }

  return (
    <>
      <PageBand label="Closed beta" title="Sign in" intro="No password needed: you get a code by email." />
      <form ref={form} onSubmit={submit} noValidate className="mx-auto flex max-w-sm flex-col gap-5 px-6 py-12">
        {codeRequested ? (
          <>
            <p className="text-muted" role="status">
              If <span className="break-words text-ink">{email.trim()}</span> takes part in the closed beta, a six-digit
              code is on its way. It works for 10 minutes.
            </p>
            <Field
              key="code"
              label="Code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              error={error}
              onChange={(event) => setCode(event.target.value)}
            />
          </>
        ) : (
          <Field
            key="email"
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            error={error}
            onChange={(event) => setEmail(event.target.value)}
          />
        )}
        <button type="submit" className={buttonClass('primary')} disabled={busy}>
          {codeRequested ? 'Sign in' : 'Send me a code'}
        </button>
        {codeRequested && (
          <>
            <button type="button" className={buttonClass('quiet')} onClick={startOver}>
              Change the address or get a new code
            </button>
            <p className="text-small text-muted">
              Nothing arrived? Look in your spam folder. A new code can be sent after one minute, and up to five per
              hour.
            </p>
          </>
        )}
      </form>
    </>
  )
}
