import { TextSection, TextColumn, OperatorContact } from './components/TextColumn'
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
        intro="We count visits without cookies and without following anyone across days. Only signing in sets a cookie."
      />
      <TextColumn>
        <TextSection title="Who is responsible">
          <OperatorContact />
        </TextSection>
        <TextSection title="Visiting the website">
          <p>
            When you open a page, your browser sends technical data, such as your IP address, the time, the page you
            open, and your browser type. It is needed to deliver the page and to keep the website secure and available.
          </p>
          <p>
            The website is hosted by Render Services, Inc. (USA), which processes this data on our behalf. The server is
            in Frankfurt, Germany. Render delivers the pages through a worldwide network, so your data can also be
            processed outside the EU.
          </p>
          <p>
            We forward server and access logs, which can contain your IP address, to Better Stack, Inc. (USA), which
            stores them for a limited time on our behalf and checks whether the website is available. This helps us find
            and fix faults.
          </p>
          <p>
            The legal basis is Art. 6 (1) (f) GDPR: our legitimate interest in running the website reliably and
            securely.
          </p>
        </TextSection>
        <TextSection title="Visitor statistics">
          <p>
            To see how often our public pages are read and where visitors come from, we use Umami Cloud by Umami
            Software, Inc. (USA), which processes the data on our behalf. The part behind the sign-in, including the
            sign-in page, does not use it.
          </p>
          <p>
            When you open a public page, your browser loads a script from Umami and sends it the address and title of
            the page, the page you came from, your browser type, language and screen size, and your IP address. Umami
            derives your approximate location from the IP address and does not store the address in the statistics.
            Umami and its service providers may also record it in their operating and security logs.
          </p>
          <p>
            Umami sets no cookie. To tell visits apart, it calculates an identifier from the IP address, the browser
            type and a value that changes every day, so the statistics do not recognise you on another day. The
            statistics are deleted under the retention period of our Umami plan, currently after 6 months.
          </p>
          <p>
            The legal basis is Art. 6 (1) (f) GDPR: our legitimate interest in learning which pages are useful. If your
            browser sends the “Do Not Track” signal, your visit is not counted.
          </p>
        </TextSection>
        <TextSection title="Writing to us">
          <p>
            If you write to us, we process your email address and what you write, to answer you. Our mailbox is hosted
            by IONOS SE (Germany), which processes the messages on our behalf.
          </p>
          <p>
            The legal basis is Art. 6 (1) (f) GDPR: our legitimate interest in answering you. You do not have to give us
            this data, but without it we cannot answer.
          </p>
          <p>
            We delete your message once your request is settled. You can ask us to delete it earlier at any time. Legal
            duties to keep records stay unaffected.
          </p>
        </TextSection>
        <TextSection title="Signing in">
          <p>
            ModelFluent is in a closed beta. If you take part, we store your email address and when your account was
            created. If you enter another address on the sign-in page, we do not store it.
          </p>
          <p>
            To sign you in, we email you a code. Resend (USA) sends this email on our behalf and processes your address
            and the message. We store a code only in encoded form. It expires after 10 minutes; the next time someone in
            the beta asks for a code, we delete those that are older than a day.
          </p>
          <p>
            When you have signed in, we set one cookie. It keeps you signed in for up to 30 days and is deleted when you
            sign out. It is strictly necessary for this, so it needs no consent (Section 25 (2) TDDDG), and it is not
            used for anything else.
          </p>
          <p>
            The legal basis is Art. 6 (1) (b) GDPR: we need this data to give you your account. We keep it until you ask
            us to delete the account.
          </p>
        </TextSection>
        <TextSection title="Practising">
          <p>
            When you grade your answer to a question, we store the question, your grade and the time with your account.
            From this we work out which questions you have learned and when to ask you again. What you write as an
            answer stays in your browser: we do not receive it.
          </p>
          <p>
            The legal basis is Art. 6 (1) (b) GDPR: this is what the account is for. We keep your grades until you ask
            us to delete the account.
          </p>
        </TextSection>
        <TextSection title="Transfers outside the EU">
          <p>
            Where Render, Better Stack, Resend or Umami process data in the USA, the transfer is based on an adequacy
            decision of the European Commission (EU-US Data Privacy Framework) or on the EU standard contractual clauses
            (Art. 44 ff. GDPR).
          </p>
        </TextSection>
        <TextSection title="Your rights">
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
        </TextSection>
        <p className="text-small text-muted">As of 21 December 2026</p>
      </TextColumn>
    </PageLayout>
  )
}
