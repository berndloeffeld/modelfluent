// The button looks of the app, for <button> and <a> alike:
// - primary: the one action a screen leads to; at most one per view;
// - secondary: everything beside it, and the three grades, so that none of them stands out;
// - danger: confirms a deletion;
// - quiet: an underlined text button.
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'quiet'

const BASE = 'min-h-11 cursor-pointer text-small disabled:cursor-not-allowed disabled:opacity-55'

const BOX = 'inline-flex items-center justify-center rounded-control border px-4.5 py-2.5 text-center font-semibold'

const LOOKS: Record<ButtonVariant, string> = {
  primary: `${BOX} border-accent bg-accent text-accent-ink hover:opacity-90`,
  secondary: `${BOX} border-control bg-ground text-ink hover:border-ink`,
  danger: `${BOX} border-danger bg-danger text-danger-ink hover:opacity-90`,
  quiet: 'text-muted underline underline-offset-3 hover:text-ink',
}

export function buttonClass(variant: ButtonVariant) {
  return `${BASE} ${LOOKS[variant]}`
}
