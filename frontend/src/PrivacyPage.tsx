import { LegalSection, LegalText, OperatorContact } from './components/LegalText'
import { PageBand } from './components/PageBand'
import { PageLayout } from './components/PageLayout'

// Describes what the site does today. A pull request that adds an account, a service or a cookie
// changes this text as well.
export function PrivacyPage() {
  return (
    <PageLayout>
      <PageBand
        label="Legal"
        title="Privacy"
        intro="This website sets no cookies, has no analytics and loads nothing from third parties."
      />
      <LegalText>
        <LegalSection title="Who is responsible">
          <OperatorContact />
        </LegalSection>
        <LegalSection title="Visiting the website">
          <p>
            When you open a page, your browser sends technical data, such as your IP address, the time, the page you
            open, and your browser type. It is needed to deliver the page and to keep the website secure and available.
          </p>
          <p>
            The website is hosted by Render Services, Inc. (USA), which processes this data on our behalf. The server is
            in Frankfurt, Germany. Render delivers the pages through a worldwide network, so your data can also be
            processed outside the EU. Logs are deleted after the retention period of the hosting plan.
          </p>
          <p>
            The legal basis is Art. 6 (1) (f) GDPR: our legitimate interest in running the website reliably and
            securely.
          </p>
        </LegalSection>
        <LegalSection title="Writing to us">
          <p>
            If you write to us, for example to ask for a beta invite, we process your email address and what you write,
            to answer you and, if you asked for it, to invite you to the beta. Our mailbox is hosted by IONOS SE
            (Germany), which processes the messages on our behalf.
          </p>
          <p>
            The legal basis is Art. 6 (1) (b) GDPR for steps you ask us to take before using ModelFluent, and otherwise
            Art. 6 (1) (f) GDPR: our legitimate interest in answering you. You do not have to give us this data, but
            without it we cannot answer or invite you.
          </p>
          <p>
            We delete your message once your request is settled; a request for an invite, at the latest, when the beta
            has ended. You can ask us to delete it earlier at any time. Legal duties to keep records stay unaffected.
          </p>
        </LegalSection>
        <LegalSection title="Transfers outside the EU">
          <p>
            Where Render processes data in the USA, the transfer is based on an adequacy decision of the European
            Commission (EU-US Data Privacy Framework) or on the EU standard contractual clauses (Art. 44 ff. GDPR).
          </p>
        </LegalSection>
        <LegalSection title="Your rights">
          <p>
            You have the right to access your data (Art. 15 GDPR), to have it corrected (Art. 16) or deleted (Art. 17),
            to restrict its processing (Art. 18), and to receive it in a portable format (Art. 20). Write to the email
            address above.
          </p>
          <p className="text-ink">
            You can object at any time, on grounds relating to your particular situation, to processing that is based on
            our legitimate interest (Art. 21 GDPR).
          </p>
          <p>
            There is no automated decision-making and no profiling (Art. 22 GDPR). You can also complain to a data
            protection authority. The one responsible for us is the Berlin Commissioner for Data Protection and Freedom
            of Information, Alt-Moabit 59–61, 10555 Berlin, Germany.
          </p>
        </LegalSection>
        <p className="text-small text-muted">As of 18 December 2026</p>
      </LegalText>
    </PageLayout>
  )
}
