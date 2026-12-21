import { useEffect, useState } from 'react'

import { type Account, getAccount } from './api'
import { buttonClass } from './components/buttonStyles'
import { PageLayout } from './components/PageLayout'
import { Learn } from './Learn'
import { SignIn } from './SignIn'

type State = { view: 'loading' | 'failed' | 'signed-out' } | { view: 'signed-in'; account: Account }

// The part behind the sign-in. Unlike the other pages it runs in the browser (ADR-0007).
export function LearnerApp() {
  const [state, setState] = useState<State>({ view: 'loading' })

  useEffect(() => {
    getAccount().then(
      (account) => setState(account ? { view: 'signed-in', account } : { view: 'signed-out' }),
      () => setState({ view: 'failed' }),
    )
  }, [])

  return (
    <PageLayout>
      {state.view === 'loading' && (
        <p role="status" className="px-6 py-16 text-center text-muted">
          Loading …
        </p>
      )}
      {state.view === 'failed' && (
        <div role="alert" className="flex flex-col items-center gap-5 px-6 py-16 text-center">
          <p>ModelFluent cannot be reached right now.</p>
          <a className={buttonClass('secondary')} href="/app/">
            Try again
          </a>
        </div>
      )}
      {state.view === 'signed-out' && <SignIn onSignedIn={(account) => setState({ view: 'signed-in', account })} />}
      {state.view === 'signed-in' && (
        <Learn account={state.account} onSignedOut={() => setState({ view: 'signed-out' })} />
      )}
    </PageLayout>
  )
}
