import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { AnswerPanel } from './AnswerPanel'
import { buttonClass } from './buttonStyles'
import { field, fieldLabel } from './fieldStyles'
import { PageBand } from './PageBand'
import { ProgressBar } from './ProgressBar'

test('only the primary button is filled with the accent', () => {
  expect(buttonClass('primary')).toContain('bg-accent')
  for (const variant of ['secondary', 'danger', 'quiet'] as const) {
    expect(buttonClass(variant)).not.toContain('bg-accent')
  }
})

test('fields keep 16 px text, so that iOS does not zoom in', () => {
  render(
    <label className={fieldLabel}>
      Your answer
      <textarea className={field} />
    </label>,
  )
  expect(screen.getByLabelText('Your answer')).toHaveClass('text-base')
})

test('the page band shows the intro only when there is one', () => {
  const { rerender } = render(<PageBand label="Unit 2.2" title="Post-training" />)
  expect(screen.getByRole('heading', { level: 1, name: 'Post-training' })).toBeInTheDocument()
  expect(screen.queryByText('12 questions')).not.toBeInTheDocument()

  rerender(<PageBand label="Unit 2.2" title="Post-training" intro="12 questions" />)
  expect(screen.getByText('12 questions')).toBeInTheDocument()
})

test.each([
  { value: 6, max: 30, width: '20%' },
  { value: 40, max: 30, width: '100%' },
  { value: 0, max: 0, width: '0%' },
])('the progress bar fills $width for $value of $max', ({ value, max, width }) => {
  render(<ProgressBar label="Module 2" value={value} max={max} />)
  expect(screen.getByRole('progressbar', { name: 'Module 2' }).firstElementChild).toHaveStyle({ width })
})

test('the accent marks the model answer, not the AI suggestion', () => {
  render(
    <>
      <AnswerPanel label="Model answer" source="model">
        <p>It agrees too easily.</p>
      </AnswerPanel>
      <AnswerPanel label="AI suggestion" source="ai">
        <p>Partly correct.</p>
      </AnswerPanel>
    </>,
  )
  expect(screen.getByRole('region', { name: 'Model answer' })).toHaveTextContent('It agrees too easily.')
  expect(screen.getByText('Model answer')).toHaveClass('text-accent')
  expect(screen.getByText('AI suggestion')).not.toHaveClass('text-accent')
})
