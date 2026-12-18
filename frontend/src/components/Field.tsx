import { type InputHTMLAttributes, useId } from 'react'

import { field, fieldLabel } from './fieldStyles'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

// A text field with its label, and below it what is wrong with the input.
export function Field({ label, error, ...input }: FieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label className={fieldLabel} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={field}
        aria-invalid={Boolean(error)}
        aria-describedby={error && `${id}-error`}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-small text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
