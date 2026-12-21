export interface Account {
  email: string
}

export type Grade = 'correct' | 'partly' | 'incorrect'

export interface Question {
  id: string
  depth: 'explain' | 'connect' | 'decide'
  question: string
  points: string[]
  background: string | null
  source: { title: string; url: string }
}

export interface Practice {
  total: number
  learned: number
  /** Answered before, and to be repeated now. */
  due: number
  /** Never answered. */
  new: number
  /** When the next repetition falls due, if none is due now. */
  next_due_at: string | null
  round: Question[]
}

async function call(path: string, body?: object) {
  return fetch(`/api/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
}

function failed(response: Response): never {
  throw new Error(`The server answered ${response.status}`)
}

/** The signed-in account, or null. Like every call here, it throws if the server cannot be reached or fails. */
export async function getAccount(): Promise<Account | null> {
  const response = await call('auth/me')
  if (response.status === 401) return null
  return response.ok ? response.json() : failed(response)
}

/** False if this is not an email address. Whether it may sign in is not told. */
export async function requestCode(email: string): Promise<boolean> {
  const response = await call('auth/code', { email })
  if (response.status === 422) return false
  return response.ok || failed(response)
}

/** Null if the code is wrong or expired. */
export async function signIn(email: string, code: string): Promise<Account | null> {
  const response = await call('auth/sign-in', { email, code })
  if (response.status === 400 || response.status === 422) return null
  return response.ok ? response.json() : failed(response)
}

export async function signOut(): Promise<void> {
  const response = await call('auth/sign-out', {})
  // 401: the session had already ended.
  if (!response.ok && response.status !== 401) failed(response)
}

/** What to practise next. Null if the session has ended. */
export async function getPractice(): Promise<Practice | null> {
  const response = await call('practice')
  if (response.status === 401) return null
  return response.ok ? response.json() : failed(response)
}

/** False if the session has ended. */
export async function saveGrade(questionId: string, grade: Grade): Promise<boolean> {
  const response = await call('gradings', { question_id: questionId, grade })
  if (response.status === 401) return false
  return response.ok || failed(response)
}
