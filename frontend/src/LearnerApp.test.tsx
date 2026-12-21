import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'

import { LearnerApp } from './LearnerApp'

const ME = { email: 'me@example.com' }
const NOTHING_TO_DO = { total: 6, learned: 0, due: 0, new: 0, next_due_at: null, round: [] }
const server = vi.fn<typeof fetch>()

beforeEach(() => {
  server.mockReset()
  vi.stubGlobal('fetch', server)
})

// The answers of the server, in the order of the requests.
function answers(...responses: [status: number, body?: object][]) {
  for (const [status, body] of responses) {
    server.mockResolvedValueOnce(new Response(body ? JSON.stringify(body) : null, { status }))
  }
}

const lastRequest = () => {
  const [path, init] = server.mock.lastCall!
  return { path, method: init?.method, body: JSON.parse(String(init?.body)) }
}

async function enterEmail() {
  fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: ME.email } })
  fireEvent.click(screen.getByRole('button', { name: 'Send me a code' }))
}

async function enterCode(code: string) {
  fireEvent.change(await screen.findByLabelText('Code'), { target: { value: code } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

test('signs in with a code and out again', async () => {
  answers([401], [202], [200, ME], [200, NOTHING_TO_DO], [204])
  render(<LearnerApp />)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')

  await enterEmail()
  expect(await screen.findByLabelText('Code')).toHaveFocus()
  expect(screen.getByRole('status')).toHaveTextContent(`If ${ME.email} takes part`)
  expect(lastRequest()).toEqual({ path: '/api/auth/code', method: 'POST', body: ME })

  await enterCode(' 012 345 ')
  expect(await screen.findByRole('heading', { name: 'Practice' })).toBeInTheDocument()
  expect(screen.getByText(ME.email)).toBeInTheDocument()
  expect(server).toHaveBeenCalledWith(
    '/api/auth/sign-in',
    expect.objectContaining({ method: 'POST', body: JSON.stringify({ ...ME, code: '012345' }) }),
  )
  await screen.findByText(/Nothing to practise/)

  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await screen.findByLabelText('Email address')).toBeInTheDocument()
  expect(lastRequest()).toMatchObject({ path: '/api/auth/sign-out', method: 'POST' })
})

test('keeps a signed-in learner signed in', async () => {
  answers([200, ME], [200, NOTHING_TO_DO])
  render(<LearnerApp />)
  expect(await screen.findByText(ME.email)).toBeInTheDocument()
})

test.each([400, 422])('says when the code is wrong (%i) and accepts another try', async (status) => {
  answers([401], [202], [status], [200, ME], [200, NOTHING_TO_DO])
  render(<LearnerApp />)
  await enterEmail()
  await enterCode('000000')
  expect(await screen.findByRole('alert')).toHaveTextContent('wrong or has expired')
  expect(screen.getByLabelText('Code')).toBeInvalid()
  await enterCode('123456')
  expect(await screen.findByRole('heading', { name: 'Practice' })).toBeInTheDocument()
})

test('says when the address is not valid', async () => {
  answers([401], [422])
  render(<LearnerApp />)
  await enterEmail()
  expect(await screen.findByRole('alert')).toHaveTextContent('valid email address')
})

test('goes back to the address', async () => {
  answers([401], [202])
  render(<LearnerApp />)
  await enterEmail()
  fireEvent.click(await screen.findByRole('button', { name: /new code/ }))
  expect(screen.getByLabelText('Email address')).toHaveValue(ME.email)
})

test('says when the server fails during the sign-in', async () => {
  answers([401], [500], [202], [500])
  render(<LearnerApp />)
  await enterEmail()
  expect(await screen.findByRole('alert')).toHaveTextContent('try again')
  await enterEmail()
  await enterCode('123456')
  expect(await screen.findByRole('alert')).toHaveTextContent('try again')
})

test('says when the server cannot be reached at all', async () => {
  server.mockRejectedValueOnce(new TypeError('offline'))
  render(<LearnerApp />)
  expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
  expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/app/')
})

test('shows a failed server as a failure, not as signed out', async () => {
  answers([500])
  render(<LearnerApp />)
  expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
})

test('stays signed in when signing out fails', async () => {
  answers([200, ME], [200, NOTHING_TO_DO], [500], [401])
  render(<LearnerApp />)
  await screen.findByText(/Nothing to practise/)
  fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('did not work')
  // The session has ended in the meantime: that is as good as signed out.
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await screen.findByLabelText('Email address')).toBeInTheDocument()
})
