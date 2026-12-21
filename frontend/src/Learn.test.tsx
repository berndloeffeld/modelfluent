import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'

import type { Practice, Question } from './api'
import { Learn } from './Learn'

const server = vi.fn<typeof fetch>()
const onSignedOut = vi.fn()

beforeEach(() => {
  server.mockReset()
  onSignedOut.mockReset()
  vi.stubGlobal('fetch', server)
})

const question = (number: number, background: string | null = null): Question => ({
  id: `q00${number}`,
  depth: 'explain',
  question: `Question text ${number}?`,
  points: ['First point', 'Second point'],
  background,
  source: { title: 'A good source', url: 'https://example.com/source' },
})

const practice = (changes: Partial<Practice> = {}): Practice => ({
  total: 6,
  learned: 1,
  due: 1,
  new: 1,
  next_due_at: null,
  round: [question(1, 'Some background'), question(2)],
  ...changes,
})

// The answers of the server, in the order of the requests.
function answers(...responses: [status: number, body?: object][]) {
  for (const [status, body] of responses) {
    server.mockResolvedValueOnce(new Response(body ? JSON.stringify(body) : null, { status }))
  }
}

const show = () => render(<Learn account={{ email: 'me@example.com' }} onSignedOut={onSignedOut} />)
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

async function startRound() {
  show()
  fireEvent.click(await screen.findByRole('button', { name: 'Start practising' }))
}

test('shows the progress and what is waiting', async () => {
  answers([200, practice()])
  show()
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(await screen.findByText('1 of 6 questions learned')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Questions learned' })).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getByText('1 to repeat, 1 new. This round: 2')).toBeInTheDocument()
})

test('goes through a round: answer, compare, grade, next question', async () => {
  answers([200, practice()], [204], [204], [200, practice({ learned: 2, round: [] })])
  await startRound()

  expect(screen.getByRole('heading', { level: 1, name: 'Question 1 of 2' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Question text 1?' })).toHaveFocus()
  expect(screen.queryByText('First point')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Correct' })).not.toBeInTheDocument()

  fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'My words' } })
  press('Show the model answer')
  const answer = screen.getByRole('region', { name: 'Model answer' })
  expect(answer.parentElement).toHaveFocus()
  expect(within(answer).getAllByRole('listitem')).toHaveLength(2)
  expect(answer).toHaveTextContent('Some background')
  expect(within(answer).getByRole('link')).toHaveAttribute('href', 'https://example.com/source')
  expect(screen.getByLabelText('Your answer')).toHaveValue('My words')

  press('Partly correct')
  expect(await screen.findByRole('heading', { name: 'Question text 2?' })).toHaveFocus()
  expect(server).toHaveBeenLastCalledWith(
    '/api/gradings',
    expect.objectContaining({ method: 'POST', body: '{"question_id":"q001","grade":"partly"}' }),
  )
  expect(screen.getByLabelText('Your answer')).toHaveValue('')

  press('Show the model answer')
  expect(screen.queryByText('Background')).not.toBeInTheDocument()
  press('Correct')
  expect(await screen.findByText('2 of 6 questions learned')).toBeInTheDocument()
})

test('a round can end early', async () => {
  answers([200, practice()], [200, practice()])
  await startRound()
  press('End this round')
  expect(await screen.findByRole('button', { name: 'Start practising' })).toBeInTheDocument()
})

test('says when the next question comes back', async () => {
  answers([200, practice({ round: [], next_due_at: '2026-12-22T12:00:00Z' })])
  show()
  expect(await screen.findByText(/Nothing to practise right now. The next .* Tuesday/)).toHaveTextContent('22 December')
})

test('keeps the question when a grade cannot be saved', async () => {
  answers([200, practice()], [500], [204])
  await startRound()
  press('Show the model answer')
  press('Correct')
  expect(await screen.findByRole('alert')).toHaveTextContent('not saved')
  press('Correct')
  expect(await screen.findByRole('heading', { name: 'Question text 2?' })).toBeInTheDocument()
})

test('says when the progress cannot be loaded', async () => {
  answers([500])
  show()
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded')
})

test('returns to the sign-in when the session has ended', async () => {
  answers([401])
  show()
  await vi.waitFor(() => expect(onSignedOut).toHaveBeenCalledOnce())
})

test('returns to the sign-in when the session ends during a round', async () => {
  answers([200, practice()], [401])
  await startRound()
  press('Show the model answer')
  press('Correct')
  await vi.waitFor(() => expect(onSignedOut).toHaveBeenCalledOnce())
})
