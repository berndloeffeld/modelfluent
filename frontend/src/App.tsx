import { Logo } from './components/Logo'
import { PageBand } from './components/PageBand'

export function App() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-15 max-w-5xl items-center px-6">
          <Logo />
        </div>
      </header>
      <main>
        <PageBand
          label="In development"
          title="Know enough about LLMs to lead the team that builds with them"
          intro="Answer in your own words, compare with the model answer, and repeat until it sticks."
        />
      </main>
    </>
  )
}
