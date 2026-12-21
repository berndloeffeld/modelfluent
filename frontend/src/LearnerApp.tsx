import { useEffect, useState } from 'react'

import { type Account, getAccount, signOut } from './api'
import { buttonClass } from './components/buttonStyles'
import { PageBand } from './components/PageBand'
import { PageLayout } from './components/PageLayout'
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
        <Home account={state.account} onSignedOut={() => setState({ view: 'signed-out' })} />
      )}
    </PageLayout>
  )
}

function Home({ account, onSignedOut }: { account: Account; onSignedOut: () => void }) {
  const [failed, setFailed] = useState(false)

  return (
    <>
      <PageBand label="Closed beta" title="You are signed in" intro="There is nothing to practise yet." />
      <div className="mx-auto flex max-w-sm flex-col items-center gap-4 px-6 py-12 text-center">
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
      </div>
    </>
  )
}
