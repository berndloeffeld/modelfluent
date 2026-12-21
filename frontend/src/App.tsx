import { PageLayout } from './components/PageLayout'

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
  { title: 'Organising the work', text: 'Ownership, measuring impact, rollout' },
]

// The landing page. It is static: the build renders it to HTML and ships no JavaScript (ADR-0004).
export function App() {
  return (
    <PageLayout>
      <div className="border-b border-line bg-band px-6 py-16 text-center sm:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6">
          <p className="text-caption font-semibold tracking-widest text-accent uppercase">In development</p>
          <h1 className="text-display text-balance">Become fluent in large language models</h1>
          <p className="max-w-2xl text-pretty text-muted">
            Understand how LLMs and AI agents work, what they can do and where they fail. For engineering managers,
            product managers and other professionals and leaders who work with AI. No code, no formulas.
          </p>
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
          <p className="mt-6">
            <a className="underline underline-offset-3 hover:text-muted" href="/learning-method/">
              When questions come back, and when they count as learned
            </a>
          </p>
        </section>
        <section aria-labelledby="curriculum">
          <h2 id="curriculum" className="text-section">
            What you will learn
          </h2>
          <p className="mt-2 text-muted">
            More than 300 questions are planned, in nine modules that build on each other.
          </p>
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
    </PageLayout>
  )
}
