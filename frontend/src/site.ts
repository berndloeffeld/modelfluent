export const CONTACT = 'contact@modelfluent.com'

// The postal address is personal data, so it is not in this public repository: the build takes it from
// VITE_OPERATOR_ADDRESS, one line per "|". The Dockerfile refuses to build without it.
export function operatorLines() {
  const address: string = import.meta.env.VITE_OPERATOR_ADDRESS || 'Address not set (VITE_OPERATOR_ADDRESS)'
  return ['Bernd Löffeld', ...address.split('|').map((line) => line.trim())]
}
