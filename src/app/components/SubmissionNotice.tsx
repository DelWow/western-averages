import Link from 'next/link';

export default function SubmissionNotice() {
  return (
    <aside className="mb-6 border-l-4 border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">
      <p>Students contribute these averages. Some courses are missing, and reported averages may contain errors.</p>
      <details className="mt-2">
        <summary className="cursor-pointer font-semibold underline underline-offset-2">
          How to share a class average from your transcript
        </summary>
        <p className="mt-2 max-w-3xl">
          Enter the course code in the field labelled “EXA”, then enter the class average, year and term.
          Leave out your personal grade, name and student number. Keep your transcript private.
        </p>
        <p className="mt-2">
          Google Forms stores your answers for the project operator.{' '}
          <Link href="/privacy#google-forms" className="underline">Read the privacy policy</Link>
        </p>
        <a
          className="mt-3 inline-block font-semibold text-[#4F2683] underline"
          href="https://docs.google.com/forms/d/e/1FAIpQLSc899eAANEN86_cyUbraw4Afl87euBG98rMiLrNBXyrGiwuCw/viewform"
        >
          Share a class average on Google Forms
        </a>
      </details>
    </aside>
  );
}
