import { PageBand } from './components/PageBand'
import { PageLayout } from './components/PageLayout'
import { TextColumn, TextSection } from './components/TextColumn'

// Explains the learning model (ADR-0009) without its numbers: they are assumptions and may change.
export function LearningMethodPage() {
  return (
    <PageLayout>
      <PageBand
        label="Learning method"
        title="How ModelFluent helps you remember"
        intro="Answer in your own words, grade yourself, and repeat each question when you are about to forget it."
      />
      <TextColumn>
        <TextSection title="Why reading once is not enough">
          <p>
            An explanation of how a language model works can be clear today and gone next week. Without repetition, most
            of what we read fades, quickly at first and then more slowly. This is known as the forgetting curve.
          </p>
          <p>
            Two habits help against it. The first is to recall an answer from memory instead of reading it again. The
            second is to spread the repetitions over days instead of doing them all at once. This is called spaced
            repetition.
          </p>
        </TextSection>
        <TextSection title="One question, three steps">
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>
              <strong className="text-ink">Answer.</strong> Write the answer in your own words. That shows you what you
              can really explain, and what only felt familiar.
            </li>
            <li>
              <strong className="text-ink">Compare.</strong> Reveal the model answer, with the background and a source
              to read on.
            </li>
            <li>
              <strong className="text-ink">Grade yourself.</strong> Correct, partly correct or incorrect: you decide.
            </li>
          </ol>
        </TextSection>
        <TextSection title="When a question comes back">
          <p>
            For every question, ModelFluent estimates how long you will remember the answer. Each grade changes the
            estimate:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>
              A correct answer makes it longer. The more time has passed, the more it counts: answering again after a
              few minutes proves little, after a few days a lot.
            </li>
            <li>A partly correct answer makes it shorter.</li>
            <li>An incorrect answer makes it much shorter.</li>
          </ul>
          <p>
            When you are likely to start forgetting an answer, the question comes back. What you know well returns
            rarely, what you find hard returns soon. Repetitions come before new questions.
          </p>
        </TextSection>
        <TextSection title="When a question counts as learned">
          <p>
            One correct answer is not enough, and neither are several on the same day. A question counts as learned once
            correct answers, spread over days, show that you will probably remember it for a while.
          </p>
          <p>
            That is not forever. If a repetition is due, or if you get the question wrong, it no longer counts as
            learned until you answer it correctly again. So your progress shows what you know now, not what you once
            clicked through.
          </p>
        </TextSection>
        <TextSection title="How to get the most out of it">
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Write your answer before you look, even if you are unsure.</li>
            <li>Grade honestly. A generous grade only means that the question comes back too late.</li>
            <li>Practise a little on several days rather than a lot on one.</li>
          </ul>
        </TextSection>
        <TextSection title="What the estimate cannot do">
          <p>
            It is an estimate from your own grades, not a measurement of your memory. It works with the same assumptions
            for everyone, and it is only as good as your grades are honest.
          </p>
        </TextSection>
      </TextColumn>
    </PageLayout>
  )
}
