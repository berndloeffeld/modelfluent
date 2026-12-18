import { LegalSection, LegalText, OperatorContact } from './components/LegalText'
import { PageBand } from './components/PageBand'
import { PageLayout } from './components/PageLayout'

export function ImprintPage() {
  return (
    <PageLayout>
      <PageBand label="Legal" title="Imprint" />
      <LegalText>
        <LegalSection title="Information according to § 5 DDG">
          <p>ModelFluent (modelfluent.com) is operated by:</p>
          <OperatorContact />
        </LegalSection>
        <LegalSection title="Responsible for the content according to § 18 (2) MStV">
          <p>Bernd Löffeld, address as above</p>
        </LegalSection>
      </LegalText>
    </PageLayout>
  )
}
