import type { ReactNode } from 'react'

import { CONTACT, operatorLines } from '../site'

// The body of a legal page: a narrow column of sections.
export function LegalText({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex max-w-2xl flex-col gap-10 px-6 py-12">{children}</div>
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-muted">
      <h2 className="text-item text-ink">{title}</h2>
      {children}
    </section>
  )
}

export function OperatorContact() {
  return (
    <>
      <address className="not-italic">
        {operatorLines().map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
      <p>
        Email:{' '}
        <a className="underline underline-offset-3 hover:text-ink" href={`mailto:${CONTACT}`}>
          {CONTACT}
        </a>
      </p>
    </>
  )
}
