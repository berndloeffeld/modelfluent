import { buttonClass } from './components/buttonStyles'
import { Logo } from './components/Logo'

const CONTACT = 'contact@modelfluent.com'
const INVITE = `mailto:${CONTACT}?subject=ModelFluent%20beta`

const STEPS = [
  { title: 'Answer', text: 'Write the answer in your own words. No multiple choice, no guessing.' },
  { title: 'Compare', text: 'Reveal the model answer and grade yourself honestly.' },
  { title: 'Repeat', text: 'Questions come back over days until you really know them.' },
]

// The modules of docs/curriculum.md, in its order and wording.
const MODULES = [
  { title: 'How an LLM generates text', text: 'Tokens, embeddings, attention, sampling' },
  { title: 'How models are trained', text: 'Pretraining, post-training, reasoning models' },
  { title: 'Limits and failure modes', text: 'Hallucination, bias, reading benchmarks' },
  { title: 'Context and prompting', text: 'Context window, instructions, RAG' },
  { title: 'Agents and tools', text: 'The agent loop, tool calls, MCP, autonomy' },
  { title: 'Agentic coding in practice', text: 'Specifications, task size, tests and review' },
  { title: 'Evaluation, security, cost', text: 'Evals, prompt injection, privacy, cost and latency' },
  { title: 'Building products with LLMs', text: 'Choosing the use case, designing for uncertainty' },
  { title: 'Leading the team', text: 'Ownership, measuring impact, rollout' },
]

// The landing page. It is static: the build renders it to HTML and ships no JavaScript (ADR-0004).
export function App() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-15 max-w-5xl items-center px-6">
          <Logo />
        </div>
      </header>
      <main>
        <div className="border-b border-line bg-band px-6 py-16 text-center sm:py-24">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6">
            <p className="text-caption font-semibold tracking-widest text-accent uppercase">In development</p>
            <h1 className="text-display text-balance">Know enough about LLMs to lead the team that builds with them</h1>
            <p className="max-w-2xl text-pretty text-muted">
              ModelFluent teaches how large language models work, without formulas and without code. For people with an
              IT background who decide, review and answer for what their team builds with AI.
            </p>
            <a className={buttonClass('primary')} href={INVITE}>
              Ask for a beta invite
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-5xl flex-col gap-16 px-6 py-16">
          <section aria-labelledby="how">
            <h2 id="how" className="text-section">
              How it works
            </h2>
            <ol className="mt-6 grid gap-8 sm:grid-cols-3">
              {STEPS.map(({ title, text }) => (
                <li key={title} className="border-t border-line pt-4">
                  <h3 className="text-item">{title}</h3>
                  <p className="mt-1 text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="curriculum">
            <h2 id="curriculum" className="text-section">
              What you will learn
            </h2>
            <p className="mt-2 text-muted">300 questions are planned, in nine modules that build on each other.</p>
            <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map(({ title, text }, index) => (
                <li key={title} className="border-t border-line pt-4">
                  <p className="text-caption text-muted">Module {index + 1}</p>
                  <h3 className="text-item">{title}</h3>
                  <p className="mt-1 text-small text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-6 py-4 text-small text-muted">
          <p>© 2026 ModelFluent</p>
          <a
            className="inline-flex min-h-11 items-center underline underline-offset-3 hover:text-ink"
            href={`mailto:${CONTACT}`}
          >
            {CONTACT}
          </a>
        </div>
      </footer>
    </>
  )
}
