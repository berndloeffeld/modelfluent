import type { ReactNode } from 'react'

import { CONTACT } from '../site'
import { Logo } from './Logo'

const FOOTER_LINK = 'inline-flex min-h-11 items-center underline underline-offset-3 hover:text-ink'

// Header and footer of every page. The imprint has to be reachable from everywhere.
export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-15 max-w-5xl items-center px-6">
          <a href="/" aria-label="ModelFluent home page">
            <Logo />
          </a>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-6 py-4 text-small text-muted">
          <p className="mr-auto">© 2026 ModelFluent</p>
          <a className={FOOTER_LINK} href={`mailto:${CONTACT}`}>
            Contact
          </a>
          <a className={FOOTER_LINK} href="/imprint/">
            Imprint
          </a>
          <a className={FOOTER_LINK} href="/privacy/">
            Privacy
          </a>
        </div>
      </footer>
    </>
  )
}
