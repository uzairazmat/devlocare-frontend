import { LegalPageShell } from '../components/LegalPageShell';
import { env } from '@/config/env';

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms of Use" updatedOn="2026-05-01">
      <p>
        Welcome to <strong>{env.APP_NAME}</strong>. By accessing or using the
        service you agree to these terms.
      </p>

      <h2>Not medical advice</h2>
      <p>
        {env.APP_NAME} provides general health information based on a machine
        learning model trained on public symptom-condition mappings. The service
        is <strong>not a substitute</strong> for professional medical advice,
        diagnosis, or treatment. Always seek the advice of a qualified healthcare
        provider with any questions you may have regarding a medical condition.
      </p>

      <h2>No emergency triage</h2>
      <p>
        If you think you may have a medical emergency, stop using this service and
        call your local emergency number immediately (1122 in Pakistan, 911 in the
        United States, 112 in the EU). The assistant&apos;s &quot;urgent care&quot;
        triage label is informational only and does not summon emergency services.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>
          You will not submit personal information about anyone else (including
          names, phone numbers, ID numbers, or addresses).
        </li>
        <li>
          You will not attempt to scrape, reverse-engineer, or overwhelm the
          service with automated requests. Reasonable rate limits apply.
        </li>
        <li>
          You will not use the service to diagnose or treat third parties.
        </li>
      </ul>

      <h2>Account responsibility</h2>
      <p>
        You are responsible for maintaining the confidentiality of your password
        and for any activity under your account. Notify the project supervisor
        immediately if you suspect unauthorized access.
      </p>

      <h2>Service availability</h2>
      <p>
        {env.APP_NAME} is an academic Final Year Project. We aim for 99% uptime
        during the demonstration period but offer no guarantees beyond that.
        The service may change, be paused, or be discontinued at the
        supervisor&apos;s discretion.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, {env.APP_NAME}, its authors, and
        the supervisor disclaim all warranties, express or implied. We are not
        liable for any decision you take based on the assistant&apos;s output,
        including but not limited to delays in seeking professional care.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms as the project evolves. Material changes will
        be reflected in the &quot;last updated&quot; date at the top of this page.
      </p>

      <h2>Contact</h2>
      <p>
        For questions, please reach out to the supervisor at{' '}
        <a href="mailto:shakeel@vu.edu.pk">shakeel@vu.edu.pk</a>.
      </p>
    </LegalPageShell>
  );
}
