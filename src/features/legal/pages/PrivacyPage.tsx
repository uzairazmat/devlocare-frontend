import { LegalPageShell } from '../components/LegalPageShell';
import { env } from '@/config/env';

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" updatedOn="2026-05-01">
      <p>
        This Privacy Policy describes how <strong>{env.APP_NAME}</strong> handles the
        information you share with the assistant. By using the service you confirm
        you have read and understood this notice.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Symptom text</strong> you submit through the consultation composer.
          We strip personally identifying patterns (email, phone, CNIC, card-like
          numbers) before sending — both client- and server-side.
        </li>
        <li>
          <strong>Optional metadata</strong>: age, sex, duration, severity,
          pregnancy flag, chronic conditions — only if you choose to provide them.
        </li>
        <li>
          <strong>Account information</strong> (registered users only): username,
          email, language preference. Passwords are stored as one-way hashes.
        </li>
        <li>
          <strong>Helpfulness feedback</strong> — your rating and optional comment.
        </li>
      </ul>

      <h2>What we never store</h2>
      <ul>
        <li>
          Raw audio recordings. Voice transcription is performed in-memory and the
          audio is discarded immediately.
        </li>
        <li>
          Personal information that matches our PII patterns. The submission is
          rejected before it reaches our servers.
        </li>
        <li>
          Third-party tracking pixels or advertising identifiers.
        </li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Your saved consultations remain in your account until you delete them.
        Deleting a consultation is permanent — exported PDFs you have already saved
        locally are unaffected. You may delete every consultation at any time from
        Settings.
      </p>

      <h2>Who can see it</h2>
      <ul>
        <li>
          <strong>You</strong>, when logged in — through the History page and PDF
          export.
        </li>
        <li>
          <strong>Authorized administrators</strong>, in pseudonymous form, for
          model-quality monitoring and aggregated analytics. Admins do not see your
          email or password.
        </li>
        <li>
          Nobody else. We do not sell or share your data.
        </li>
      </ul>

      <h2>Your rights</h2>
      <ul>
        <li>Export every saved consultation as a single PDF.</li>
        <li>Delete any individual consultation, or all of them.</li>
        <li>Update your demographic and language preferences from Settings.</li>
        <li>Contact us to request a full account deletion.</li>
      </ul>

      <h2>Security</h2>
      <p>
        Authentication uses JWT bearer tokens. Tokens are short-lived (8 hours) and
        an additional 30-minute idle timeout signs you out automatically. Database
        connections use TLS where supported by the deployment.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to the project supervisor at{' '}
        <a href="mailto:shakeel@vu.edu.pk">shakeel@vu.edu.pk</a>.
      </p>

      <p className="!mt-10 rounded-xl border border-border bg-soft p-4 text-xs text-text-muted">
        <strong>Reminder:</strong> {env.APP_NAME} is an academic project providing
        general health information. It is not a substitute for professional medical
        advice, diagnosis, or treatment.
      </p>
    </LegalPageShell>
  );
}
