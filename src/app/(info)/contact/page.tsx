import { operatorProfile } from '@/lib/site';

export const metadata = {
  title: 'Contact and security | Western Averages',
  description: 'Contact Annas Amar about course corrections, privacy questions or security vulnerabilities in Western Averages.',
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <>
      <h1>Contact and security</h1>
      <p>
        For corrections or privacy questions, message the project operator,
        {' '}<a href={operatorProfile}>Annas Amar on LinkedIn</a>.
        LinkedIn may require an account or a connection request.
      </p>
      <p>
        For a course correction, include the course code, term and year. Leave out names,
        student numbers and transcript images.
      </p>
      <h2 id="security">Report a security vulnerability</h2>
      <p>
        <a href={operatorProfile}>Message Annas privately on LinkedIn</a> with the subject
        “Western Averages security”. Include the affected page, what you observed and
        the steps that led to it. Remove tokens, passwords and personal data from any examples.
      </p>
      <p>
        If you encounter someone else’s data, stop testing and report where you found it.
        Please avoid copying the data or posting details publicly.
      </p>
    </>
  );
}
