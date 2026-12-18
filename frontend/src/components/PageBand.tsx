interface PageBandProps {
  label: string
  title: string
  intro?: string
}

// The band at the top of every page: a small label, the page's only h1, and one sentence at most.
export function PageBand({ label, title, intro }: PageBandProps) {
  return (
    <div className="border-b border-line bg-band px-6 py-10 text-center">
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        <p className="text-caption font-semibold tracking-widest text-accent uppercase">{label}</p>
        <h1 className="text-page text-balance">{title}</h1>
        {intro && <p className="text-pretty text-muted">{intro}</p>}
      </div>
    </div>
  )
}
