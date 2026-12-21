import { TextSection, TextColumn, OperatorContact } from './components/TextColumn'
import { PageBand } from './components/PageBand'
import { PageLayout } from './components/PageLayout'

export function ImprintPage() {
  return (
    <PageLayout>
      <PageBand label="Legal" title="Imprint" />
      <TextColumn>
        <TextSection title="Information according to § 5 DDG">
          <p>ModelFluent (modelfluent.com) is operated by:</p>
          <OperatorContact />
        </TextSection>
        <TextSection title="Responsible for the content according to § 18 (2) MStV">
          <p>Bernd Löffeld, address as above</p>
        </TextSection>
      </TextColumn>
    </PageLayout>
  )
}
