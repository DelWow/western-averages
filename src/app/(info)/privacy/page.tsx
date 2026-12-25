import Link from 'next/link';

export const metadata = {
  title: 'Privacy policy | Western Averages',
  description: 'What Western Averages publishes, how it stores course submissions and how its analytics and security tools use visitor data.',
  alternates: { canonical: '/privacy' },
};

export default function Privacy() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p>
        Annas Amar operates <Link href="/about">Western Averages</Link>. You can browse without
        creating an account. Sharing a course average is optional.
      </p>

      <h2>What appears on course pages</h2>
      <p>
        When you submit an average on a course page, the site stores the course, percentage,
        term, year and submission time in Supabase. Anyone can see recent entries with their
        percentage, term, year and submission date. The site also uses submissions to calculate
        course statistics and analyze reporting trends.
      </p>
      <p>
        The form does not ask for your name. In a small class, someone could still recognize
        an entry. Submissions have no automatic expiry and you cannot edit or delete them
        through the site.
      </p>

      <h2 id="google-forms">Class averages through Google Forms</h2>
      <p>
        The separate form linked from the homepage collects a course code, class average,
        year and term for the catalog. Enter the course code under “EXA”. Do not send your
        transcript, student number, name or personal grade.
      </p>
      <p>
        Google hosts the form and stores responses for the operator. Google offers sign-in
        to save progress. Its <a href="https://policies.google.com/privacy">privacy policy</a> applies.
        For questions about how long a response is kept, <Link href="/contact">contact Annas</Link>.
      </p>

      <h2>Hosting and security</h2>
      <p>
        Netlify hosts the site. Your browser also requests course data from Supabase.
        These services receive request details such as your IP address and browser information.
        When Redis is enabled, it caches public course listings to speed up browsing.
      </p>
      <p>
        The site loads Cloudflare Turnstile to check for automated activity. When you submit
        on a course page, the server sends your IP address and verification token to Cloudflare.
        The server uses your IP address, browser information and token to generate coded
        identifiers for rate limits and duplicate detection.
      </p>
      <p>
        Supabase keeps these identifiers in private records. Later attempts trigger cleanup
        of attempt counters older than a day. Successful submissions trigger cleanup of
        abuse records older than seven days. Records can remain longer between submissions.
      </p>

      <h2>Analytics and cookies</h2>
      <p>
        When enabled on the live site, Google Analytics records page views and actions such as
        searches, filter changes, sorting and course views. The search event records the
        search type. Page addresses can include the selected subject or course.
      </p>
      <p>
        Microsoft Clarity, when enabled, records interactions such as clicks and scrolling
        for heatmaps and session replay. Both analytics services can use cookies to recognize
        visits and collect browser and device information. You can restrict cookies in your browser.
        See the <a href="https://policies.google.com/privacy">Google</a> and
        {' '}<a href="https://privacy.microsoft.com/privacystatement">Microsoft</a> privacy policies.
      </p>

      <h2>Questions about your data</h2>
      <p>
        <Link href="/contact">Contact the operator</Link> about access, corrections or removal.
        LinkedIn processes your profile and message when you use it to contact Annas.
      </p>
    </>
  );
}
